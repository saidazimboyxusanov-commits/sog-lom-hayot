import html
import json
import os
import re
import sqlite3
import time
import uuid
from contextlib import closing
from datetime import datetime, timedelta, timezone
from http.client import HTTPException
from urllib.error import HTTPError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


API_BASE = "https://api.telegram.org/bot{}/{}"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.environ.get(
    "BOT_DATABASE_PATH", os.path.join(BASE_DIR, "wellness-bot.sqlite3")
)
WELCOME_IMAGE_PATH = os.path.join(BASE_DIR, "assets", "welcome.png")
REMINDER_TIME_PATTERN = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
REMINDER_LINK_PATTERN = re.compile(r"^rem_(\d{2})(\d{2})_(-?\d{1,3})_([01])$")
REMINDER_CHOICES = ("07:00", "08:00", "09:00", "12:00", "18:00", "21:00")
DEFAULT_UTC_OFFSET = 300  # Toshkent
REMINDER_GRACE = timedelta(hours=1)

TOPICS = {
    "food": (
        "🥗 Ovqatlanish",
        [
            "Likopchaning yarmini sabzavot va mevaga ajratib ko'ring.",
            "Har ovqatda bitta oqsil manbasi bo'lsin: tuxum, loviya, baliq yoki go'sht.",
            "Shirin ichimlik o'rniga suv yoki shakarsiz choy tanlang.",
            "Shoshilmasdan, telefonsiz ovqatlaning — to'yganingizni sezish osonlashadi.",
        ],
    ),
    "move": (
        "🏃 Faollik",
        [
            "Bugun 10 daqiqa piyoda yuring. Shuning o'zi yaxshi boshlanish.",
            "Har soatda bir marta o'rningizdan turib cho'ziling.",
            "Lift o'rniga zinani tanlab ko'ring.",
            "Yoqtirgan harakatingizni tanlang: raqs, velosiped yoki to'p o'yini.",
        ],
    ),
    "sleep": (
        "🌙 Uyqu",
        [
            "Har kuni taxminan bir vaqtda yotib-turishga harakat qiling.",
            "Yotishdan oldin telefonni boshqa xonada qoldiring.",
            "Kechqurun kofein miqdorini kamaytiring.",
            "Xonani salqin va qorong'i saqlang.",
        ],
    ),
    "water": (
        "💧 Suv ichish",
        [
            "Ertalabni bir stakan suvdan boshlang.",
            "Suv idishini ko'z oldingizga qo'ying — esdan chiqmaydi.",
            "Issiqda va harakatdan keyin ko'proq iching.",
            "Hamma uchun bitta me'yor yo'q: chanqoqqa quloq soling.",
        ],
    ),
}

# Eski klaviatura tugmalari ham ishlashda davom etadi.
TEXT_COMMANDS = {
    "/ovqat": "t:food:0", "ovqatlanish": "t:food:0",
    "/faollik": "t:move:0", "faollik": "t:move:0",
    "/uyqu": "t:sleep:0", "uyqu": "t:sleep:0",
    "/suv": "t:water:0", "suv ichish": "t:water:0",
    "/maslahat": "tip", "kunlik maslahat": "tip",
    "/eslatma": "rem",
    "/help": "help", "yordam": "help",
    "/menu": "home",
}

COMMANDS = [
    ("start", "Botni ochish"),
    ("maslahat", "Kunlik maslahat"),
    ("eslatma", "Kundalik eslatma"),
    ("help", "Yordam"),
]

STATE = {"web_app_url": None, "welcome_file_id": None}


class TelegramError(RuntimeError):
    def __init__(self, method, code, description, retry_after=0):
        super().__init__("{}: {} {}".format(method, code, description))
        self.code = code
        self.description = description
        self.retry_after = retry_after


# ---------- Telegram API ----------

def telegram_request(token, method, payload, photo_path=None):
    if photo_path:
        boundary = uuid.uuid4().hex
        body = b""
        for name, value in payload.items():
            if not isinstance(value, str):
                value = json.dumps(value)
            body += (
                '--{}\r\nContent-Disposition: form-data; name="{}"\r\n\r\n{}\r\n'
            ).format(boundary, name, value).encode("utf-8")
        with open(photo_path, "rb") as image:
            body += (
                '--{}\r\nContent-Disposition: form-data; name="photo"; '
                'filename="welcome.png"\r\nContent-Type: image/png\r\n\r\n'
            ).format(boundary).encode("utf-8") + image.read()
        body += "\r\n--{}--\r\n".format(boundary).encode("utf-8")
        content_type = "multipart/form-data; boundary=" + boundary
    else:
        body = json.dumps(payload).encode("utf-8")
        content_type = "application/json"

    request = Request(
        API_BASE.format(token, method),
        data=body,
        headers={"Content-Type": content_type},
        method="POST",
    )
    try:
        with urlopen(request, timeout=40) as response:
            result = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        try:
            result = json.loads(error.read().decode("utf-8"))
        except ValueError:
            result = {"error_code": error.code, "description": "HTTP xatosi"}
    if not result.get("ok"):
        raise TelegramError(
            method,
            result.get("error_code", 0),
            result.get("description", ""),
            result.get("parameters", {}).get("retry_after", 0),
        )
    return result["result"]


def send_message(token, chat_id, text, keyboard=None):
    payload = {"chat_id": chat_id, "text": text, "parse_mode": "HTML"}
    if keyboard:
        payload["reply_markup"] = keyboard
    return telegram_request(token, "sendMessage", payload)


def send_home(token, chat_id):
    text, keyboard = build_screen("home", chat_id)
    payload = {
        "chat_id": chat_id,
        "caption": text,
        "parse_mode": "HTML",
        "reply_markup": keyboard,
    }
    try:
        if STATE["welcome_file_id"]:
            telegram_request(
                token, "sendPhoto", dict(payload, photo=STATE["welcome_file_id"])
            )
        else:
            message = telegram_request(
                token, "sendPhoto", payload, photo_path=WELCOME_IMAGE_PATH
            )
            STATE["welcome_file_id"] = message["photo"][-1]["file_id"]
    except (OSError, TelegramError) as error:
        if isinstance(error, TelegramError) and error.code in (403, 429):
            raise
        print("Rasm yuborilmadi, matn yuboriladi: {}".format(error))
        STATE["welcome_file_id"] = None
        send_message(token, chat_id, text, keyboard)


# ---------- Eslatmalar bazasi ----------

def initialize_database():
    with closing(sqlite3.connect(DATABASE_PATH)) as connection:
        with connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS daily_reminders (
                    chat_id INTEGER PRIMARY KEY,
                    reminder_time TEXT NOT NULL,
                    utc_offset_minutes INTEGER NOT NULL,
                    enabled INTEGER NOT NULL CHECK (enabled IN (0, 1)),
                    last_sent_local_date TEXT
                )
                """
            )


def get_reminder(chat_id):
    with closing(sqlite3.connect(DATABASE_PATH)) as connection:
        row = connection.execute(
            "SELECT reminder_time, utc_offset_minutes, enabled "
            "FROM daily_reminders WHERE chat_id = ?",
            (chat_id,),
        ).fetchone()
    return row or ("09:00", DEFAULT_UTC_OFFSET, 0)


def save_reminder(chat_id, reminder_time, utc_offset, enabled):
    # Bugungi vaqt o'tib ketgan bo'lsa, birinchi eslatma ertaga yuboriladi.
    local_now = datetime.now(timezone.utc) + timedelta(minutes=utc_offset)
    passed = local_now.strftime("%H:%M") >= reminder_time
    last_sent = local_now.date().isoformat() if passed else None
    with closing(sqlite3.connect(DATABASE_PATH)) as connection:
        with connection:
            connection.execute(
                """
                INSERT INTO daily_reminders (
                    chat_id, reminder_time, utc_offset_minutes, enabled, last_sent_local_date
                ) VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(chat_id) DO UPDATE SET
                    reminder_time = excluded.reminder_time,
                    utc_offset_minutes = excluded.utc_offset_minutes,
                    enabled = excluded.enabled,
                    last_sent_local_date = excluded.last_sent_local_date
                """,
                (chat_id, reminder_time, utc_offset, int(enabled), last_sent),
            )


def valid_reminder(reminder_time, utc_offset):
    return (
        isinstance(reminder_time, str)
        and REMINDER_TIME_PATTERN.fullmatch(reminder_time) is not None
        and type(utc_offset) is int
        and -720 <= utc_offset <= 840
    )


def send_due_reminders(token):
    with closing(sqlite3.connect(DATABASE_PATH)) as connection:
        reminders = connection.execute(
            "SELECT chat_id, reminder_time, utc_offset_minutes, last_sent_local_date "
            "FROM daily_reminders WHERE enabled = 1"
        ).fetchall()

    now_utc = datetime.now(timezone.utc)
    for chat_id, reminder_time, utc_offset, last_sent in reminders:
        local_now = now_utc + timedelta(minutes=utc_offset)
        local_date = local_now.date().isoformat()
        hour, minute = map(int, reminder_time.split(":"))
        due = local_now.replace(hour=hour, minute=minute, second=0, microsecond=0)
        if last_sent == local_date or not due <= local_now < due + REMINDER_GRACE:
            continue

        rows = app_row() + [
            [button("💡 Maslahat", "tip"), button("⏰ Sozlash", "rem")]
        ]
        enabled = 1
        try:
            send_message(
                token,
                chat_id,
                "<b>Bugungi lagan sizni kutyapti</b> 🎨\n\n"
                "Bitta kichik odatni tanlang va birinchi naqshni bo'yang.",
                {"inline_keyboard": rows},
            )
        except TelegramError as error:
            if error.code != 403:
                print("Eslatma yuborilmadi: {}".format(error))
                continue
            enabled = 0  # Foydalanuvchi botni bloklagan.
        except (OSError, HTTPException) as error:
            print("Eslatma yuborilmadi: {}".format(error))
            continue
        with closing(sqlite3.connect(DATABASE_PATH)) as connection:
            with connection:
                connection.execute(
                    "UPDATE daily_reminders SET last_sent_local_date = ?, enabled = ? "
                    "WHERE chat_id = ?",
                    (local_date, enabled, chat_id),
                )


# ---------- Ekranlar ----------

def button(text, data, **extra):
    return dict({"text": text, "callback_data": data}, **extra)


def app_row():
    if not STATE["web_app_url"]:
        return []
    return [[{
        "text": "✨ Ilovani ochish",
        "web_app": {"url": STATE["web_app_url"]},
        "style": "primary",
    }]]


BACK_ROW = [button("‹ Bosh menyu", "home")]


def build_screen(name, chat_id):
    """Ekran matni va tugmalarini qaytaradi; noma'lum nom uchun bosh menyu."""
    parts = name.split(":")

    if parts[0] == "t" and len(parts) == 3 and parts[1] in TOPICS and parts[2].isdigit():
        title, tips = TOPICS[parts[1]]
        index = int(parts[2]) % len(tips)
        text = "<b>{}</b>\n\n{}\n\n<i>{}-maslahat, jami {}</i>".format(
            title, tips[index], index + 1, len(tips)
        )
        rows = [[button("Yana maslahat ›", "t:{}:{}".format(parts[1], (index + 1) % len(tips)))]]
        return text, {"inline_keyboard": rows + app_row() + [BACK_ROW]}

    if name == "tip":
        keys = list(TOPICS)
        number = (datetime.now(timezone.utc) + timedelta(minutes=DEFAULT_UTC_OFFSET)).toordinal()
        key = keys[number % len(keys)]
        title, tips = TOPICS[key]
        index = (number // len(keys)) % len(tips)
        text = "💡 <b>Bugungi maslahat</b>\n\n{}".format(tips[index])
        rows = [[button("{} haqida yana ›".format(title), "t:{}:{}".format(key, (index + 1) % len(tips)))]]
        return text, {"inline_keyboard": rows + app_row() + [BACK_ROW]}

    if name == "rem":
        current, _, enabled = get_reminder(chat_id)
        status = (
            "Har kuni soat <b>{}</b> da yozaman.".format(current)
            if enabled
            else "Hozir o'chiq. Qulay vaqtni tanlang."
        )
        text = (
            "⏰ <b>Kundalik eslatma</b>\n\n{}\n\n"
            "Boshqa vaqt kerakmi? Shunday yozing: <code>/eslatma 07:30</code>"
        ).format(status)
        choices = [
            button(("✓ " if enabled and current == choice else "") + choice, "rem:" + choice)
            for choice in REMINDER_CHOICES
        ]
        rows = [choices[:3], choices[3:]]
        if enabled:
            rows.append([button("Eslatmani o'chirish", "rem:off", style="danger")])
        return text, {"inline_keyboard": rows + [BACK_ROW]}

    if name == "help":
        text = (
            "<b>Yordam</b>\n\n"
            "✨ Ilovada odatlarni belgilang, suvni hisoblang va mashq qiling.\n"
            "💡 /maslahat — bugungi maslahat\n"
            "⏰ /eslatma — kundalik eslatma\n\n"
            "Maslahatlar umumiy ma'lumot uchun. Shaxsiy sog'liq savollarida "
            "shifokor bilan maslahatlashing."
        )
        return text, {"inline_keyboard": app_row() + [BACK_ROW]}

    text = (
        "<b>Yaxshi odat</b>\n\n"
        "Har kuni — bitta lagan. Har bir foydali odat uning bir naqshini bo'yaydi.\n\n"
        "Nimadan boshlaymiz?"
    )
    rows = app_row() + [
        [button("🥗 Ovqatlanish", "t:food:0"), button("🏃 Faollik", "t:move:0")],
        [button("🌙 Uyqu", "t:sleep:0"), button("💧 Suv ichish", "t:water:0")],
        [button("💡 Maslahat", "tip"), button("⏰ Eslatma", "rem")],
        [button("Yordam", "help")],
    ]
    return text, {"inline_keyboard": rows}


def confirm_reminder(token, chat_id, reminder_time, utc_offset, enabled):
    save_reminder(chat_id, reminder_time, utc_offset, enabled)
    text = (
        "✅ Tayyor! Har kuni soat <b>{}</b> da eslataman.".format(reminder_time)
        if enabled
        else "🔕 Kundalik eslatma o'chirildi."
    )
    send_message(
        token, chat_id, text,
        {"inline_keyboard": app_row() + [[button("⏰ O'zgartirish", "rem")], BACK_ROW]},
    )


# ---------- Xabarlar va tugmalar ----------

def handle_web_app_data(token, message):
    chat_id = message["chat"]["id"]
    try:
        data = json.loads(message["web_app_data"].get("data", ""))
    except ValueError:
        data = None
    if (
        not isinstance(data, dict)
        or data.get("type") != "daily-reminder"
        or not isinstance(data.get("enabled"), bool)
        or not valid_reminder(data.get("time"), data.get("utcOffsetMinutes"))
    ):
        send_message(token, chat_id, "Sozlamani o'qib bo'lmadi. /eslatma orqali urinib ko'ring.")
        return
    confirm_reminder(token, chat_id, data["time"], data["utcOffsetMinutes"], data["enabled"])


def handle_message(token, message):
    chat_id = message["chat"]["id"]
    private = message["chat"].get("type") == "private"
    if "web_app_data" in message:
        handle_web_app_data(token, message)
        return

    text = message.get("text", "").strip()
    if not text or (not private and not text.startswith("/")):
        return
    if not private:
        # web_app tugmalari faqat shaxsiy chatda ishlaydi.
        send_message(token, chat_id, "Men shaxsiy chatda ishlayman. Menga alohida yozing 🙂")
        return

    command, _, argument = text.partition(" ")
    argument = argument.strip()
    if command.startswith("/"):
        command = command.split("@", 1)[0].lower()

    if command == "/start":
        link = REMINDER_LINK_PATTERN.fullmatch(argument)
        if link:
            reminder_time = "{}:{}".format(link.group(1), link.group(2))
            offset = int(link.group(3))
            if valid_reminder(reminder_time, offset):
                confirm_reminder(token, chat_id, reminder_time, offset, link.group(4) == "1")
                return
        first_name = html.escape(message.get("from", {}).get("first_name", "").strip())
        greeting = "Assalomu alaykum, {}! 👋" if first_name else "Assalomu alaykum! 👋"
        # Eski pastki klaviaturani olib tashlaydi.
        send_message(token, chat_id, greeting.format(first_name), {"remove_keyboard": True})
        send_home(token, chat_id)
        return

    if command == "/eslatma" and argument:
        if len(argument) == 4:
            argument = "0" + argument
        if valid_reminder(argument, DEFAULT_UTC_OFFSET):
            confirm_reminder(token, chat_id, argument, get_reminder(chat_id)[1], True)
        else:
            send_message(token, chat_id, "Vaqtni shunday yozing: <code>/eslatma 07:30</code>")
        return

    screen = TEXT_COMMANDS.get(command if command.startswith("/") else text.lower())
    if screen is None or screen == "home":
        send_home(token, chat_id)
    else:
        send_message(token, chat_id, *build_screen(screen, chat_id))


def handle_callback(token, callback):
    data = callback.get("data", "")
    message = callback.get("message")
    notice = None
    screen = data
    if message and data.startswith("rem:"):
        chat_id = message["chat"]["id"]
        choice = data[4:]
        current, offset, _ = get_reminder(chat_id)
        if choice == "off":
            save_reminder(chat_id, current, offset, False)
            notice = "Eslatma o'chirildi"
        elif choice in REMINDER_CHOICES:
            save_reminder(chat_id, choice, offset, True)
            notice = "Har kuni {} da eslataman".format(choice)
        screen = "rem"

    answer = {"callback_query_id": callback["id"]}
    if notice:
        answer["text"] = notice
    try:
        telegram_request(token, "answerCallbackQuery", answer)
    except TelegramError as error:
        # Bot o'chiq paytda bosilgan eski tugma; ekran baribir yangilanadi.
        print("Tugmaga javob kechikdi: {}".format(error))
    if not message:
        return

    chat_id = message["chat"]["id"]
    text, keyboard = build_screen(screen, chat_id)
    payload = {
        "chat_id": chat_id,
        "message_id": message["message_id"],
        "parse_mode": "HTML",
        "reply_markup": keyboard,
    }
    try:
        if message.get("photo"):
            telegram_request(token, "editMessageCaption", dict(payload, caption=text))
        else:
            telegram_request(token, "editMessageText", dict(payload, text=text))
    except TelegramError as error:
        if "not modified" in error.description:
            return
        if error.code != 400:
            raise
        send_message(token, chat_id, text, keyboard)


# ---------- Ishga tushirish ----------

def build_web_app_url(url, username):
    if not url.lower().startswith("https://"):
        raise RuntimeError("TELEGRAM_WEB_APP_URL HTTPS manzil bo'lishi kerak.")
    parts = urlsplit(url)
    query = dict(parse_qsl(parts.query), bot=username)
    return urlunsplit((parts.scheme, parts.netloc, parts.path or "/", urlencode(query), ""))


def configure_bot(token):
    username = telegram_request(token, "getMe", {})["username"]
    telegram_request(token, "setMyCommands", {
        "commands": [{"command": name, "description": text} for name, text in COMMANDS]
    })
    web_app_url = os.environ.get("TELEGRAM_WEB_APP_URL")
    if web_app_url:
        STATE["web_app_url"] = build_web_app_url(web_app_url, username)
        telegram_request(token, "setChatMenuButton", {
            "menu_button": {
                "type": "web_app",
                "text": "Ochish",
                "web_app": {"url": STATE["web_app_url"]},
            }
        })
    else:
        print("TELEGRAM_WEB_APP_URL yo'q: ilova tugmasi ko'rsatilmaydi.")
    return username


def handle_update(token, update):
    try:
        if "callback_query" in update:
            handle_callback(token, update["callback_query"])
        elif "message" in update:
            handle_message(token, update["message"])
    except Exception as error:  # Bitta xato xabar botni to'xtatmasligi kerak.
        print("Xabarni qayta ishlashda xato: {!r}".format(error))


def load_env_file():
    """Yonidagi .env faylini o'qiydi; mavjud muhit o'zgaruvchilari ustun turadi."""
    try:
        with open(os.path.join(BASE_DIR, ".env"), encoding="utf-8-sig") as env_file:
            lines = env_file.read().splitlines()
    except FileNotFoundError:
        return
    for line in lines:
        name, separator, value = line.partition("=")
        value = value.strip().strip("\"'")
        if separator and value and not name.lstrip().startswith("#"):
            os.environ.setdefault(name.strip(), value)


def main():
    load_env_file()
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        raise RuntimeError(
            "TELEGRAM_BOT_TOKEN topilmadi. README.md dagi sozlash "
            "ko'rsatmalariga amal qiling."
        )

    initialize_database()
    delay = 1
    username = None
    offset = None
    while True:
        try:
            if username is None:
                username = configure_bot(token)
                print("@{} ishga tushdi. To'xtatish uchun Ctrl+C bosing.".format(username))
            send_due_reminders(token)
            payload = {"timeout": 25, "allowed_updates": ["message", "callback_query"]}
            if offset is not None:
                payload["offset"] = offset
            for update in telegram_request(token, "getUpdates", payload):
                offset = update["update_id"] + 1
                handle_update(token, update)
            delay = 1
        except TelegramError as error:
            if error.code in (401, 404):
                raise RuntimeError("Token noto'g'ri. @BotFather'dan tekshiring.") from None
            wait = max(delay, error.retry_after)
            print("Telegram xatosi: {}. {} soniyadan keyin qayta urinaman.".format(error, wait))
            time.sleep(wait)
            delay = min(delay * 2, 60)
        except (OSError, HTTPException, ValueError) as error:
            print("Aloqa uzildi: {}. {} soniyadan keyin qayta urinaman.".format(error, delay))
            time.sleep(delay)
            delay = min(delay * 2, 60)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Bot to'xtatildi.")
