import html
import json
import os
import random
import re
import secrets
import sqlite3
import threading
import time
import uuid
from contextlib import closing, contextmanager
from datetime import datetime, timedelta, timezone
from http.client import HTTPException
from urllib.error import HTTPError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen

from bot_kontent import LUCK, PROGRAM, QUIZ, parse_log, talk, urgent


API_BASE = "https://api.telegram.org/bot{}/{}"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "wellness-bot.sqlite3")  # main() da aniqlanadi
PICTURES_DIR = os.path.join(BASE_DIR, "assets", "chat")
REMINDER_TIME_PATTERN = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
REMINDER_LINK_PATTERN = re.compile(r"^rem_(\d{2})(\d{2})_(-?\d{1,3})_([01])$")
DEFAULT_UTC_OFFSET = 300  # Toshkent
# Bot o'chiq turgan bo'lsa, o'tib ketgan eslatma shu muddat ichida yuboriladi.
REMINDER_GRACE = timedelta(hours=6)
QUIET_HOUR = 22  # Kechikkan eslatma shu soatdan keyin bezovta qilmaydi.
MAX_WAIT_429 = 30

# multi: bir kunda bir nechta vaqt.
REMINDERS = {
    "main": {
        "title": "📅 21 kunlik dastur", "multi": False,
        "times": ("07:00", "08:00", "09:00", "12:00", "18:00", "21:00"),
        "text": "📅 <b>Bugungi vazifa tayyor</b>\n\n"
                "Bitta kichik ish, bir necha daqiqa.",
    },
    "water": {
        "title": "💧 Suv", "multi": True,
        "times": ("08:00", "10:00", "12:00", "14:00", "16:00", "18:00"),
        "text": "💧 <b>Suv vaqti</b>\n\nChanqagan bo'lsangiz, bir stakan suv iching.",
    },
    "move": {
        "title": "🏃 Harakat", "multi": False,
        "times": ("07:00", "10:00", "13:00", "16:00", "18:00", "20:00"),
        "text": "🏃 <b>Biroz harakat qilamizmi?</b>\n\n"
                "O'rningizdan turib cho'ziling yoki 10 daqiqa yuring.",
    },
    "sleep": {
        "title": "🌙 Uyqu", "multi": False,
        "times": ("21:00", "21:30", "22:00", "22:30", "23:00", "23:30"),
        "text": "🌙 <b>Dam olish vaqti</b>\n\n"
                "Telefonni chetga qo'yib, uyquga tayyorlaning.",
    },
    "week": {
        "title": "📊 Haftalik natija", "multi": False,
        "times": ("10:00", "12:00", "16:00", "18:00", "20:00", "21:00"),
        "text": "📊 <b>Haftangiz qanday o'tdi?</b>\n\n"
                "Batafsil ilovada ko'rasiz.",
    },
}
REMINDER_WORDS = {
    "suv": "water", "harakat": "move", "uyqu": "sleep", "hafta": "week", "haftalik": "week",
}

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
    "/maslahat": "tips", "kunlik maslahat": "tip", "💡 maslahat": "tips",
    "/bugun": "home", "📊 bugun": "home",
    "/dastur": "d", "📅 dastur": "d", "/sayohat": "d", "🗺 sayohat": "d",
    "/hafta": "week",
    "/eslatma": "rem", "⏰ eslatma": "rem",
    "/ochirish": "del",
    "/help": "help", "yordam": "help",
    "/menu": "home",
}

COMMANDS = [
    ("bugun", "Bugungi suv, harakat va uyqu"),
    ("dastur", "21 kunlik dastur, bugungi vazifa"),
    ("hafta", "Haftalik natija"),
    ("viktorina", "Sog'liq bo'yicha savol"),
    ("omad", "Kubik tashlab mashq olish"),
    ("maslahat", "Qisqa maslahatlar"),
    ("eslatma", "Eslatmalarni sozlash"),
    ("help", "Yordam"),
    ("ochirish", "Ma'lumotlarimni o'chirish"),
]

# Chat ostida doim turadigan tugmalar.
CHAT_KEYBOARD = {
    "keyboard": [
        [{"text": "💧 Suv ichdim"}, {"text": "📊 Bugun"}],
        [{"text": "📅 Dastur"}, {"text": "🧠 Viktorina"}],
    ],
    "resize_keyboard": True,
    "is_persistent": True,
    "input_field_placeholder": "Savol yoki «20 daqiqa yurdim»",
}
ABOUT = (
    "Sog'lom hayot yordamchisi. Suv, harakat, uyqu va kayfiyatni bir bosishda belgilang, "
    "21 kunlik dasturdan o'ting, mashq va retseptlarni ilovada oching. Mehr savollaringizga javob beradi."
)
# Oldingi versiyada botning o'zi qo'ygan tavsiflar: faqat shular yangilanadi.
OLD_ABOUT = ("Men Mehr, yo'ldoshingiz.", "21 kunlik sayohat:")
REMINDER_PICTURES = {"main": "dastur", "water": "suv", "move": "harakat", "sleep": "uyqu", "week": "hafta"}
MOODS = ("😣 Yomon", "😕 Horg'in", "😐 O'rtacha", "🙂 Yaxshi", "😄 A'lo")
CLOUD_TIMEOUT = 6
CAPTION_LIMIT = 1000
CLOUD_FRESH = 2
CLOUD_PAUSE = 60  # Server javob bermasa, bot shu soniya davomida faqat o'z bazasi bilan ishlaydi.

STATE = {"web_app_url": None, "pictures": {}, "username": "", "admin_id": None, "cloud_pause": 0, "synced": {}}


class TelegramError(RuntimeError):
    def __init__(self, method, code, description, retry_after=0):
        super().__init__("{}: {} {}".format(method, code, description))
        self.code = code
        self.description = description
        self.retry_after = retry_after


# ---------- Telegram API ----------

def telegram_request(token, method, payload, photo_path=None):
    """So'rov yuboradi; Telegram "sekinroq" (429) desa, kutib qayta urinadi."""
    for attempt in range(3):
        try:
            return telegram_call(token, method, payload, photo_path)
        except TelegramError as error:
            if error.code != 429 or attempt == 2 or error.retry_after > MAX_WAIT_429:
                raise
            time.sleep(max(1, error.retry_after))


def telegram_call(token, method, payload, photo_path=None):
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


def picture_for(screen, chat_id):
    """Ekranga mos rasm nomi. Bosh ekrandagi gul kun natijasi bilan birga ochiladi."""
    kind = screen.split(":")[0]
    named = {
        "d": "dastur", "week": "hafta", "t": "maslahat", "tips": "maslahat", "tip": "maslahat",
        "rem": "eslatma", "r": "eslatma", "sleep": "uyqu", "mood": "kayfiyat", "help": "yordam",
        "water": "suv", "move": "harakat", "main": "dastur",
    }.get(kind)
    if named:
        return named
    if kind != "home":
        return None
    score = day_score(load_health(chat_id)[1], user_today(chat_id))
    return "bugun-{}".format(min(4, max(1 if score else 0, (score + 12) // 25)))


def remember_picture(name, message):
    if isinstance(message, dict) and message.get("photo"):
        photo = message["photo"][-1]
        STATE["pictures"][name] = (photo["file_id"], photo.get("file_unique_id"))


def send_screen(token, chat_id, text, keyboard=None, picture=None):
    """Rasmli xabar. Rasm bir marta yuklanadi, keyin Telegram bergan raqami bilan yuboriladi."""
    if not picture or len(text) > CAPTION_LIMIT:
        send_message(token, chat_id, text, keyboard)
        return
    payload = {"chat_id": chat_id, "caption": text, "parse_mode": "HTML"}
    if keyboard:
        payload["reply_markup"] = keyboard
    known = STATE["pictures"].get(picture)
    try:
        if known:
            telegram_request(token, "sendPhoto", dict(payload, photo=known[0]))
        else:
            path = os.path.join(PICTURES_DIR, picture + ".png")
            remember_picture(picture, telegram_request(token, "sendPhoto", payload, photo_path=path))
    except (OSError, TelegramError) as error:
        if isinstance(error, TelegramError) and error.code in (403, 429):
            raise
        print("Rasm yuborilmadi, matn yuboriladi: {}".format(error))
        STATE["pictures"].pop(picture, None)
        send_message(token, chat_id, text, keyboard)


def edit_screen(token, message, text, keyboard, picture=None):
    """Tugma bosilganda xabarning o'zini yangilaydi, kerak bo'lsa rasmini ham."""
    target = {"chat_id": message["chat"]["id"], "message_id": message["message_id"], "reply_markup": keyboard}
    if not message.get("photo"):
        telegram_request(token, "editMessageText", dict(target, text=text, parse_mode="HTML"))
        return
    known = STATE["pictures"].get(picture)
    path = os.path.join(PICTURES_DIR, "{}.png".format(picture))
    same = known and known[1] and known[1] == message["photo"][-1].get("file_unique_id")
    if not picture or same or not (known or os.path.exists(path)):
        telegram_request(token, "editMessageCaption", dict(target, caption=text, parse_mode="HTML"))
        return
    media = {"type": "photo", "media": known[0] if known else "attach://photo", "caption": text, "parse_mode": "HTML"}
    remember_picture(picture, telegram_request(
        token, "editMessageMedia", dict(target, media=media), photo_path=None if known else path
    ))


def show(token, chat_id, screen):
    text, keyboard = build_screen(screen, chat_id)
    send_screen(token, chat_id, text, keyboard, picture_for(screen, chat_id))


def send_home(token, chat_id):
    show(token, chat_id, "home")


# ---------- Baza ----------

@contextmanager
def database():
    """Ulanishni ochadi, muvaffaqiyatda saqlaydi va har doim yopadi."""
    with closing(sqlite3.connect(DATABASE_PATH)) as connection:
        with connection:
            yield connection


def local_time(utc_offset=DEFAULT_UTC_OFFSET):
    return datetime.now(timezone.utc) + timedelta(minutes=utc_offset)


def initialize_database():
    with database() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                chat_id INTEGER PRIMARY KEY,
                utc_offset_minutes INTEGER NOT NULL,
                first_seen TEXT NOT NULL,
                last_seen TEXT NOT NULL,
                blocked INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS reminders (
                chat_id INTEGER NOT NULL,
                kind TEXT NOT NULL,
                reminder_time TEXT NOT NULL,
                last_sent_local_date TEXT,
                PRIMARY KEY (chat_id, kind, reminder_time)
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS journey (
                chat_id INTEGER PRIMARY KEY,
                step INTEGER NOT NULL DEFAULT 0,
                last_step_date TEXT,
                coins INTEGER NOT NULL DEFAULT 0,
                trips INTEGER NOT NULL DEFAULT 0,
                quiz_index INTEGER NOT NULL DEFAULT 0,
                quiz_date TEXT,
                quiz_count INTEGER NOT NULL DEFAULT 0,
                luck_date TEXT
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS health (
                chat_id INTEGER PRIMARY KEY,
                key TEXT NOT NULL,
                data TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS polls (
                poll_id TEXT PRIMARY KEY,
                chat_id INTEGER NOT NULL,
                correct INTEGER NOT NULL
            )
            """
        )
        # Eski versiyadagi eslatmalar bir marta yangi jadvalga ko'chiriladi.
        version = connection.execute("PRAGMA user_version").fetchone()[0]
        old_table = connection.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'daily_reminders'"
        ).fetchone()
        if version < 1 and old_table:
            today = local_time().date().isoformat()
            connection.execute(
                "INSERT OR IGNORE INTO users (chat_id, utc_offset_minutes, first_seen, last_seen) "
                "SELECT chat_id, utc_offset_minutes, ?, ? FROM daily_reminders",
                (today, today),
            )
            connection.execute(
                "INSERT OR IGNORE INTO reminders "
                "SELECT chat_id, 'main', reminder_time, last_sent_local_date "
                "FROM daily_reminders WHERE enabled = 1"
            )
        if old_table:
            connection.execute("DROP TABLE daily_reminders")
        connection.execute("PRAGMA user_version = 1")


def touch_user(chat_id):
    today = local_time().date().isoformat()
    with database() as connection:
        connection.execute(
            "INSERT INTO users (chat_id, utc_offset_minutes, first_seen, last_seen) "
            "VALUES (?, ?, ?, ?) ON CONFLICT(chat_id) DO UPDATE SET "
            "last_seen = excluded.last_seen, blocked = 0",
            (chat_id, DEFAULT_UTC_OFFSET, today, today),
        )


def delete_user(chat_id):
    with database() as connection:
        connection.execute("DELETE FROM reminders WHERE chat_id = ?", (chat_id,))
        connection.execute("DELETE FROM journey WHERE chat_id = ?", (chat_id,))
        connection.execute("DELETE FROM polls WHERE chat_id = ?", (chat_id,))
        connection.execute("DELETE FROM health WHERE chat_id = ?", (chat_id,))
        connection.execute("DELETE FROM users WHERE chat_id = ?", (chat_id,))


# ---------- Sog'liq ma'lumoti ----------
#
# Har kishining holati: {"days": {"2026-12-28": {"u": vaqt, "w": suv, "v": harakat, "s": uyqu, ...}}, "profile": {...}}.
# Bot bazasida nusxasi turadi va ilova serveri (bot-ilova/functions) bilan birlashtiriladi, shuning uchun
# chatda belgilangan narsa ilovada ham ko'rinadi. Serverga ism yoki chat raqami emas, tasodifiy kalit yuboriladi.

def user_today(chat_id):
    return local_time(get_offset(chat_id)).date().isoformat()


def load_health(chat_id):
    with database() as connection:
        row = connection.execute("SELECT key, data FROM health WHERE chat_id = ?", (chat_id,)).fetchone()
        if row:
            return row[0], json.loads(row[1])
        key = secrets.token_urlsafe(32)
        health = {"days": {}, "profile": {}, "nol": 0}
        connection.execute("INSERT INTO health VALUES (?, ?, ?)", (chat_id, key, json.dumps(health)))
    return key, health


def store_health(chat_id, health):
    with database() as connection:
        connection.execute("UPDATE health SET data = ? WHERE chat_id = ?", (json.dumps(health), chat_id))


def cloud(key, **payload):
    """Ilova serveriga so'rov. Server yo'q yoki javob bermasa None: bot o'z nusxasi bilan ishlayveradi."""
    if not STATE["web_app_url"] or time.monotonic() < STATE["cloud_pause"]:
        return None
    parts = urlsplit(STATE["web_app_url"])
    url = urlunsplit((parts.scheme, parts.netloc, "/api/holat", "", ""))
    request = Request(
        url, data=json.dumps(dict(payload, k=key)).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "soglom-hayot-bot"},
    )
    try:
        with urlopen(request, timeout=CLOUD_TIMEOUT) as response:
            result = json.load(response)
        if isinstance(result.get("days"), dict) and isinstance(result.get("profile"), dict):
            return result
    except (OSError, HTTPException, ValueError, AttributeError) as error:
        print("Ilova serveri javob bermadi: {}".format(error))
    STATE["cloud_pause"] = time.monotonic() + CLOUD_PAUSE
    return None


def in_background(work):
    threading.Thread(target=work, daemon=True).start()


def recent(health):
    return dict(sorted(health["days"].items())[-40:])


def get_health(chat_id):
    """Ilovadagi yangi belgilar bilan birlashtirilgan holat."""
    key, health = load_health(chat_id)
    if time.monotonic() - STATE["synced"].get(chat_id, -CLOUD_FRESH) < CLOUD_FRESH:
        return health  # Bitta tugma bosilganda server ikki marta so'ralmaydi.
    merged = cloud(key, days=recent(health), profile=health["profile"])
    if merged:
        health = merged
        store_health(chat_id, health)
        STATE["synced"][chat_id] = time.monotonic()
    return health


def change_health(chat_id, change):
    """change(kun, profil) bugungi kunni o'zgartiradi; natija saqlanadi va serverga yuboriladi."""
    health = get_health(chat_id)
    key = load_health(chat_id)[0]
    today = user_today(chat_id)
    day = dict(health["days"].get(today, {}))
    profile = dict(health["profile"])
    change(day, profile)
    now = int(time.time() * 1000)
    floor = health.get("nol", 0)
    if day != health["days"].get(today, {}):
        day["u"] = max(now, day.get("u", 0) + 1, floor + 1)
        health["days"][today] = day
    if profile != health["profile"]:
        profile["u"] = max(now, profile.get("u", 0) + 1, floor + 1)
        health["profile"] = profile
    store_health(chat_id, health)
    # Tugma darrov javob berishi uchun serverga fonda yuboriladi. Yetib bormasa, keyingi so'rovda qayta ketadi.
    in_background(lambda: cloud(key, days={today: day} if day else {}, profile=profile))
    return health


def goals(health):
    return health["profile"].get("gw") or 8, health["profile"].get("gv") or 30


def amount(value):
    return "{:g}".format(value).replace(".", ",")


def log_value(chat_id, field, value):
    """Suv va harakat qo'shiladi, qolgani almashtiriladi. (holat, javob matni) qaytaradi."""
    def change(day, profile):
        if field == "w":
            day["w"] = max(0, min(30, day.get("w", 0) + value))
        elif field == "v":
            day["v"] = max(0, min(600, day.get("v", 0) + value))
        else:
            day[field] = value

    health = change_health(chat_id, change)
    day = health["days"].get(user_today(chat_id), {})
    water, move = goals(health)
    if field == "w":
        done = day.get("w", 0)
        note = "Suv: {}/{} stakan".format(amount(done), water) + (". Maqsad bajarildi!" if done >= water else "")
    elif field == "v":
        done = day.get("v", 0)
        note = "Harakat: {}/{} daqiqa".format(amount(done), move) + (". Maqsad bajarildi!" if done >= move else "")
    elif field == "s":
        note = "Uyqu: {} soat yozildi".format(amount(value))
    else:
        note = "Kayfiyat belgilandi"
    return health, note


def day_score(health, today):
    """Ilovadagi kunBali() bilan bir xil hisob: suv, harakat, uyqu, odat va ovqat."""
    day = health["days"].get(today, {})
    water, move = goals(health)
    sleep = day.get("s", 0)
    sleep_part = 0 if not sleep else 1 if 7 <= sleep <= 9.5 else sleep / 7 if sleep < 7 else 0.8
    return int(
        25 * min(1, day.get("w", 0) / water) + 25 * min(1, day.get("v", 0) / move) + 25 * sleep_part
        + 15 * min(1, len(day.get("h", [])) / 5) + 10 * min(1, sum((day.get("f") or {}).values()) / 8) + 0.5
    )


def bar(value, goal):
    filled = min(8, int(8 * value / goal)) if goal else 0
    return "▰" * filled + "▱" * (8 - filled)


def today_card(chat_id, health):
    day = health["days"].get(user_today(chat_id), {})
    water, move = goals(health)
    sleep = day.get("s", 0)
    mood = day.get("m")
    lines = [
        "💧 Suv  {}  {}/{}".format(bar(day.get("w", 0), water), amount(day.get("w", 0)), water),
        "🏃 Harakat  {}  {}/{} daq".format(bar(day.get("v", 0), move), amount(day.get("v", 0)), move),
        "😴 Uyqu  {}  {}".format(bar(sleep, 8), "{} soat".format(amount(sleep)) if sleep else "yozilmagan"),
        "🙂 Kayfiyat  {}".format(MOODS[int(mood) - 1] if mood in (1, 2, 3, 4, 5) else "belgilanmagan"),
    ]
    return "\n".join(lines)


def week_text(chat_id):
    health = get_health(chat_id)
    today = local_time(get_offset(chat_id)).date()
    days = [health["days"].get((today - timedelta(days=i)).isoformat(), {}) for i in range(7)]
    water, move = goals(health)

    def average(field):
        values = [day[field] for day in days if day.get(field)]
        return round(sum(values) / len(values), 1) if values else 0

    marked = sum(1 for day in days if any(day.get(field) for field in ("w", "v", "s", "m", "h")))
    if not marked:
        return "📊 <b>Oxirgi 7 kun</b>\n\nHali yozuv yo'q. Bugun bir stakan suvdan boshlaymizmi?"
    total = sum(day.get("v", 0) for day in days)
    advice = (
        "Uyqu kam: bu hafta yarim soat ertaroq yoting." if 0 < average("s") < 7
        else "Suvni ko'paytiring: har ovqat bilan bir stakan." if average("w") < water * 0.7
        else "Harakat qo'shing: haftasiga 150 daqiqa yaxshi maqsad." if total < 150
        else "Zo'r hafta! Shu maromda davom eting."
    )
    return (
        "📊 <b>Oxirgi 7 kun</b>\n\n"
        "Belgilangan kunlar: <b>{}/7</b>\n💧 O'rtacha suv: <b>{}</b> stakan\n"
        "🏃 Jami harakat: <b>{}</b> daqiqa\n😴 O'rtacha uyqu: <b>{}</b>\n\n{}"
    ).format(
        marked, amount(average("w")), amount(total),
        "{} soat".format(amount(average("s"))) if average("s") else "yozilmagan", advice,
    )


# ---------- 21 kunlik dastur, viktorina, omad ----------

def finish_task(chat_id, number):
    """Bugungi vazifani belgilaydi. Eski xabardagi tugma ikkinchi marta hisoblanmaydi."""
    today = user_today(chat_id)
    result = []

    def change(day, profile):
        if profile.get("n", 0) == number < len(PROGRAM) and profile.get("d") != today:
            profile.update(n=number + 1, d=today)
            day["p"] = number + 1
            result.append(True)

    change_health(chat_id, change)
    return bool(result)


def restart_program(chat_id):
    def change(day, profile):
        if profile.get("n", 0) >= len(PROGRAM):
            profile["n"] = 0
            profile.pop("d", None)

    change_health(chat_id, change)


def program_screen(chat_id):
    profile = get_health(chat_id)["profile"]
    done = int(profile.get("n", 0))
    total = len(PROGRAM)
    footer = "\n\n{}{}\n<i>{}/{} kun</i>".format("▰" * done, "▱" * (total - done), done, total)
    list_row = [button("Hamma kunlar", "d:list")]
    if done >= total:
        return "🏁 <b>21 kun tugadi!</b>\n\nEng yoqqan uchta odatni saqlab qoling." + footer, {"inline_keyboard": [
            [button("Qaytadan boshlash", "d:new", style="success")], list_row, BACK_ROW,
        ]}
    if profile.get("d") == user_today(chat_id):
        text = "✅ <b>Bugungi vazifa bajarildi</b>\n\nErtaga: <b>{}</b>. {}".format(*PROGRAM[done][:2])
        return text + footer, {"inline_keyboard": [
            [button("🧠 Viktorina", "quiz"), button("🎲 Omad", "luck")], list_row, BACK_ROW,
        ]}
    title, why, task = PROGRAM[done]
    text = "📅 <b>{}-kun: {}</b>\n\n{}\n\n<b>Vazifa:</b> {}".format(done + 1, title, why, task)
    return text + footer, {"inline_keyboard": [
        [button("✅ Bajardim", "d:done:{}".format(done), style="success")], list_row, BACK_ROW,
    ]}


def program_list(chat_id):
    done = int(get_health(chat_id)["profile"].get("n", 0))
    lines = [
        "{} {}. {}".format("✅" if index < done else "👉" if index == done else "▫️", index + 1, item[0])
        for index, item in enumerate(PROGRAM)
    ]
    return "📅 <b>21 kunlik dastur</b>\n\n" + "\n".join(lines), {"inline_keyboard": [[button("‹ Bugungi vazifa", "d")]]}


def get_quiz_index(chat_id):
    with database() as connection:
        row = connection.execute("SELECT quiz_index FROM journey WHERE chat_id = ?", (chat_id,)).fetchone()
    return row[0] if row else 0


def send_quiz(token, chat_id):
    index = get_quiz_index(chat_id)
    # Har kim savollarni o'z tartibida oladi va hammasi tugamaguncha takrorlanmaydi.
    order = random.Random(chat_id + index // len(QUIZ)).sample(range(len(QUIZ)), len(QUIZ))
    question, answer, wrong, note = QUIZ[order[index % len(QUIZ)]]
    options = [answer] + wrong
    random.shuffle(options)
    correct = options.index(answer)
    message = telegram_request(token, "sendPoll", {
        "chat_id": chat_id,
        "question": question,
        "options": [{"text": option} for option in options],
        "type": "quiz",
        "is_anonymous": False,  # Javob botga kelishi uchun kerak; chat baribir shaxsiy.
        "correct_option_ids": [correct],
        "explanation": note,
    })
    with database() as connection:
        connection.execute(
            "INSERT INTO journey (chat_id, quiz_index) VALUES (?, ?) "
            "ON CONFLICT(chat_id) DO UPDATE SET quiz_index = excluded.quiz_index", (chat_id, index + 1)
        )
        connection.execute("DELETE FROM polls WHERE chat_id = ?", (chat_id,))
        connection.execute(
            "INSERT INTO polls VALUES (?, ?, ?)", (message["poll"]["id"], chat_id, correct)
        )


def handle_poll_answer(token, answer):
    with database() as connection:
        row = connection.execute(
            "SELECT chat_id, correct FROM polls WHERE poll_id = ?", (answer["poll_id"],)
        ).fetchone()
        connection.execute("DELETE FROM polls WHERE poll_id = ?", (answer["poll_id"],))
    if not row or not answer.get("option_ids"):
        return
    chat_id, correct = row
    if answer["option_ids"] == [correct]:
        change_health(chat_id, lambda day, profile: day.update(z=min(200, day.get("z", 0) + 1)))
        text = "To'g'ri! Bu ham kunlik natijangizga qo'shildi."
    else:
        text = "Bu safar emas. To'g'ri javob yuqorida, izohi chiroqcha belgisida."
    send_message(token, chat_id, text, {"inline_keyboard": [
        [button("Yana savol", "quiz", style="primary"), button("📊 Bugun", "home")],
    ]})


def send_luck(token, chat_id):
    value = telegram_request(token, "sendDice", {"chat_id": chat_id, "emoji": "🎲"})["dice"]["value"]
    # Javob kubik to'xtashidan oldin ko'rinib qolmasligi uchun yashirin matn bilan yuboriladi.
    send_message(token, chat_id, "🎲 <tg-spoiler>{}</tg-spoiler>".format(LUCK[value]), {"inline_keyboard": [
        [button("Yana tashlash", "luck"), button("📊 Bugun", "home")],
    ]})


PLAY = {"quiz": send_quiz, "luck": send_luck}


def get_offset(chat_id):
    with database() as connection:
        row = connection.execute(
            "SELECT utc_offset_minutes FROM users WHERE chat_id = ?", (chat_id,)
        ).fetchone()
    return row[0] if row else DEFAULT_UTC_OFFSET


def get_reminders(chat_id):
    """{tur: [vaqtlar]} — faqat yoqilgan eslatmalar."""
    result = {kind: [] for kind in REMINDERS}
    with database() as connection:
        rows = connection.execute(
            "SELECT kind, reminder_time FROM reminders WHERE chat_id = ? ORDER BY reminder_time",
            (chat_id,),
        ).fetchall()
    for kind, reminder_time in rows:
        if kind in result:
            result[kind].append(reminder_time)
    return result


def add_reminder(chat_id, kind, reminder_time, utc_offset=None):
    if utc_offset is None:
        utc_offset = get_offset(chat_id)
    # Bugungi vaqt o'tib ketgan bo'lsa, birinchi eslatma ertaga yuboriladi.
    local_now = local_time(utc_offset)
    passed = local_now.strftime("%H:%M") >= reminder_time
    last_sent = local_now.date().isoformat() if passed else None
    today = local_time().date().isoformat()
    with database() as connection:
        connection.execute(
            "INSERT INTO users (chat_id, utc_offset_minutes, first_seen, last_seen) "
            "VALUES (?, ?, ?, ?) ON CONFLICT(chat_id) DO UPDATE SET "
            "utc_offset_minutes = excluded.utc_offset_minutes",
            (chat_id, utc_offset, today, today),
        )
        if not REMINDERS[kind]["multi"]:
            connection.execute(
                "DELETE FROM reminders WHERE chat_id = ? AND kind = ?", (chat_id, kind)
            )
        connection.execute(
            "INSERT OR REPLACE INTO reminders VALUES (?, ?, ?, ?)",
            (chat_id, kind, reminder_time, last_sent),
        )


def remove_reminder(chat_id, kind, reminder_time=None):
    with database() as connection:
        connection.execute(
            "DELETE FROM reminders WHERE chat_id = ? AND kind = ? "
            "AND (? IS NULL OR reminder_time = ?)",
            (chat_id, kind, reminder_time, reminder_time),
        )


def valid_reminder(reminder_time, utc_offset):
    return (
        isinstance(reminder_time, str)
        and REMINDER_TIME_PATTERN.fullmatch(reminder_time) is not None
        and type(utc_offset) is int
        and -720 <= utc_offset <= 840
    )


def reminder_due(kind, reminder_time, last_sent, local_now):
    if last_sent == local_now.date().isoformat():
        return False
    if kind == "week" and local_now.weekday() != 6:
        return False
    hour, minute = map(int, reminder_time.split(":"))
    late = local_now - local_now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if not timedelta(0) <= late < REMINDER_GRACE:
        return False
    return late < timedelta(hours=1) or local_now.hour < QUIET_HOUR


def reminder_message(kind, chat_id):
    """(matn, tugmalar) yoki None: maqsad bajarilgan bo'lsa, bekorga bezovta qilinmaydi."""
    text = REMINDERS[kind]["text"]
    health = get_health(chat_id)
    day = health["days"].get(user_today(chat_id), {})
    water, move = goals(health)
    rows = []
    if kind == "water":
        if day.get("w", 0) >= water:
            return None
        text += "\nBugun: {}/{} stakan.".format(amount(day.get("w", 0)), water)
        rows.append([button("💧 Ichdim", "a:w", style="success")])
    elif kind == "move":
        if day.get("v", 0) >= move:
            return None
        rows += [[button("✅ 10 daqiqa yurdim", "a:v", style="success")]] + app_row(chat_id, "🏃 Mashq tanlash", joy="mashq")
    elif kind == "sleep":
        rows += app_row(chat_id, "🌬 Nafas mashqi", asbob="nafas")
    elif kind == "week":
        text = week_text(chat_id)
        rows += app_row(chat_id, "📊 Batafsil ko'rish", joy="natija")
    elif kind == "main":
        if health["profile"].get("d") == user_today(chat_id):
            return None
        rows.append([button("📅 Vazifani ko'rish", "d", style="primary")])
    rows.append([button("💡 Maslahat", "tip"), button("⏰ Sozlash", "r:" + kind)])
    return text, {"inline_keyboard": rows}


def send_due_reminders(token):
    with database() as connection:
        reminders = connection.execute(
            "SELECT r.chat_id, r.kind, r.reminder_time, r.last_sent_local_date, "
            "u.utc_offset_minutes FROM reminders r JOIN users u ON u.chat_id = r.chat_id "
            "WHERE u.blocked = 0 ORDER BY r.reminder_time"
        ).fetchall()

    due = {}
    for chat_id, kind, reminder_time, last_sent, utc_offset in reminders:
        local_now = local_time(utc_offset)
        if kind in REMINDERS and reminder_due(kind, reminder_time, last_sent, local_now):
            # Bir turdan bir nechtasi to'planib qolsa, bitta xabar yuboriladi.
            due[(chat_id, kind)] = (reminder_time, local_now.date().isoformat())

    unreachable = set()
    for (chat_id, kind), (reminder_time, local_date) in due.items():
        if chat_id in unreachable:
            continue
        try:
            ready = reminder_message(kind, chat_id)
            if ready:
                send_screen(token, chat_id, *ready, picture=REMINDER_PICTURES[kind])
        except TelegramError as error:
            if error.code != 403 and "chat not found" not in error.description:
                print("Eslatma yuborilmadi: {}".format(error))
                continue
            # Bot bloklangan; foydalanuvchi qaytib yozsa, eslatmalar yana ishlaydi.
            unreachable.add(chat_id)
            with database() as connection:
                connection.execute("UPDATE users SET blocked = 1 WHERE chat_id = ?", (chat_id,))
            continue
        except (OSError, HTTPException, ValueError) as error:
            print("Eslatma yuborilmadi: {}".format(error))
            continue
        with database() as connection:
            connection.execute(
                "UPDATE reminders SET last_sent_local_date = ? "
                "WHERE chat_id = ? AND kind = ? AND reminder_time <= ?",
                (local_date, chat_id, kind, reminder_time),
            )


def build_stats():
    today = local_time().date()
    week_ago = (today - timedelta(days=6)).isoformat()
    with database() as connection:
        def count(sql, *values):
            return connection.execute(sql, values).fetchone()[0]

        return (
            "📈 <b>Bot statistikasi</b>\n\n"
            "Jami foydalanuvchi: <b>{}</b>\n"
            "Bugun faol: <b>{}</b>\n"
            "7 kunda faol: <b>{}</b>\n"
            "7 kunda yangi: <b>{}</b>\n"
            "Eslatma yoqqan: <b>{}</b>\n"
            "Botni bloklagan: <b>{}</b>\n\n"
            "<i>Botga yozgan yoki tugma bosganlar hisoblanadi.</i>"
        ).format(
            count("SELECT COUNT(*) FROM users"),
            count("SELECT COUNT(*) FROM users WHERE last_seen = ?", today.isoformat()),
            count("SELECT COUNT(*) FROM users WHERE last_seen >= ?", week_ago),
            count("SELECT COUNT(*) FROM users WHERE first_seen >= ?", week_ago),
            count("SELECT COUNT(DISTINCT chat_id) FROM reminders"),
            count("SELECT COUNT(*) FROM users WHERE blocked = 1"),
        )


# ---------- Ekranlar ----------

def button(text, data, **extra):
    return dict({"text": text, "callback_data": data}, **extra)


def app_url(chat_id, **params):
    """Ilova manzili. Kalit orqali ilova va chat bitta ma'lumot bilan ishlaydi."""
    params.update(k=load_health(chat_id)[0], v=int(time.time()))
    parts = urlsplit(STATE["web_app_url"])
    query = dict(parse_qsl(parts.query), **params)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), ""))


def app_row(chat_id, text="📱 Ilovani ochish", **params):
    if not STATE["web_app_url"]:
        return []
    return [[{"text": text, "web_app": {"url": app_url(chat_id, **params)}, "style": "primary"}]]


def game_row(chat_id):
    """Ilovaning ichki bo'limlariga to'g'ridan-to'g'ri kiradigan tugmalar."""
    if not STATE["web_app_url"]:
        return []
    def link(text, **params):
        return {"text": text, "web_app": {"url": app_url(chat_id, **params)}}
    return [
        [link("🏃 Mashqlar", joy="mashq"), link("🥗 Retseptlar", joy="ovqat")],
        [link("🎡 G'ildirak", asbob="gildirak"), link("🌸 So'zanam", asbob="sozana")],
    ]


def update_menu_button(token, chat_id, linked=True):
    """Chat pastidagi tugma shu odamning o'z ma'lumotini ochadi."""
    if STATE["web_app_url"]:
        try:
            telegram_request(token, "setChatMenuButton", {"chat_id": chat_id, "menu_button": {
                "type": "web_app", "text": "Ilova",
                "web_app": {"url": app_url(chat_id) if linked else STATE["web_app_url"]},
            }})
        except (OSError, HTTPException, TelegramError) as error:
            print("Menyu tugmasi yangilanmadi: {}".format(error))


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
        return text, {"inline_keyboard": rows + [[button("‹ Maslahatlar", "tips")]]}

    if name == "d":
        return program_screen(chat_id)
    if name == "d:list":
        return program_list(chat_id)
    if name == "week":
        return week_text(chat_id), {"inline_keyboard": app_row(chat_id, "📊 Batafsil ko'rish", joy="natija") + [BACK_ROW]}
    if name == "sleep":
        choices = [button(amount(hours), "s:{}".format(int(hours * 10))) for hours in (5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10)]
        rows = [choices[i:i + 3] for i in range(0, 9, 3)]
        return "😴 <b>Kecha necha soat uxladingiz?</b>", {"inline_keyboard": rows + [BACK_ROW]}
    if name == "mood":
        rows = [[button(title, "m:{}".format(index))] for index, title in enumerate(MOODS, 1)]
        return "🙂 <b>Kayfiyatingiz qalay?</b>", {"inline_keyboard": rows + [BACK_ROW]}

    if name == "tips":
        rows = [
            [button("🥗 Ovqatlanish", "t:food:0"), button("🏃 Faollik", "t:move:0")],
            [button("🌙 Uyqu", "t:sleep:0"), button("💧 Suv ichish", "t:water:0")],
            [button("💡 Bugungi maslahat", "tip")],
            BACK_ROW,
        ]
        return "💡 <b>Maslahatlar</b>\n\nQaysi biri kerak?", {"inline_keyboard": rows}

    if name == "tip":
        keys = list(TOPICS)
        number = (datetime.now(timezone.utc) + timedelta(minutes=DEFAULT_UTC_OFFSET)).toordinal()
        key = keys[number % len(keys)]
        title, tips = TOPICS[key]
        index = (number // len(keys)) % len(tips)
        text = "💡 <b>Bugungi maslahat</b>\n\n{}".format(tips[index])
        rows = [[button("{} haqida yana ›".format(title), "t:{}:{}".format(key, (index + 1) % len(tips)))]]
        return text, {"inline_keyboard": rows + [[button("‹ Maslahatlar", "tips")]]}

    if name == "rem":
        active = get_reminders(chat_id)
        rows = [
            [button(
                "{}: {}".format(item["title"], ", ".join(active[kind]) or "o'chiq"), "r:" + kind
            )]
            for kind, item in REMINDERS.items()
        ]
        text = (
            "⏰ <b>Eslatmalar</b>\n\n"
            "Qaysi birini sozlaymiz? Haftalik natija har yakshanba yuboriladi.\n\n"
            "O'zingiz ham yozishingiz mumkin:\n"
            "<code>/eslatma 07:30</code>\n<code>/eslatma suv 11:00</code>"
        )
        return text, {"inline_keyboard": rows + [BACK_ROW]}

    if parts[0] == "r" and len(parts) == 2 and parts[1] in REMINDERS:
        kind = parts[1]
        item = REMINDERS[kind]
        current = get_reminders(chat_id)[kind]
        day = "Har yakshanba" if kind == "week" else "Har kuni"
        status = (
            "{} soat <b>{}</b> da yozaman.".format(day, ", ".join(current))
            if current else "Hozir o'chiq. Qulay vaqtni tanlang."
        )
        if item["multi"]:
            status += "\nBir nechta vaqtni tanlash mumkin."
        times = sorted(set(item["times"]) | set(current))
        choices = [
            button(
                ("✓ " if choice in current else "") + choice,
                "r:{}:{}".format(kind, choice.replace(":", "")),
            )
            for choice in times
        ]
        rows = [choices[i:i + 3] for i in range(0, len(choices), 3)]
        if current:
            rows.append([button("O'chirib qo'yish", "r:{}:off".format(kind), style="danger")])
        rows.append([button("‹ Eslatmalar", "rem")])
        return "<b>{}</b>\n\n{}".format(item["title"], status), {"inline_keyboard": rows}

    if name == "del":
        text = (
            "🗑 <b>Ma'lumotlarni o'chirish</b>\n\n"
            "Suv, uyqu, odat kabi hamma belgilaringiz, dasturingiz va eslatmalaringiz "
            "botdan ham, ilovadan ham o'chadi. Buni qaytarib bo'lmaydi."
        )
        rows = [[button("Ha, o'chirilsin", "del:yes", style="danger")], BACK_ROW]
        return text, {"inline_keyboard": rows}

    if name == "deleted":
        return (
            "✅ Botdagi ma'lumotlaringiz o'chirildi.\n\nQaytmoqchi bo'lsangiz, /start bosing.",
            {"inline_keyboard": []},
        )

    if name == "help":
        text = (
            "<b>Nimalar qila olaman?</b>\n\n"
            "📊 /bugun — suv, harakat, uyqu, kayfiyat\n"
            "📅 /dastur — 21 kun, har kuni bitta kichik vazifa\n"
            "📈 /hafta — haftalik natija va maslahat\n"
            "🧠 /viktorina — sog'liq bo'yicha savollar\n"
            "🎲 /omad — kubik tashlab, kichik mashq oling\n"
            "💡 /maslahat — qisqa maslahatlar\n"
            "⏰ /eslatma — maqsad bajarilgan bo'lsa, bezovta qilmayman\n"
            "🗑 /ochirish — ma'lumotlarimni o'chirish\n\n"
            "Shunchaki yozsangiz ham bo'ladi: «2 stakan suv ichdim», «20 daqiqa yurdim», "
            "«7 soat uxladim» yoki savol.\n\n"
            "Ilovada: mashqlar, retseptlar, o'yinlar, tana xaritasi, so'zana, puls va grafiklar. "
            "Mehr oldindan yozilgan javoblar beradi, shifokor o'rnini bosmaydi."
        )
        return text, {"inline_keyboard": app_row(chat_id) + [BACK_ROW]}

    health = get_health(chat_id)
    text = "<b>Bugungi gulingiz: {}/100</b>\n\n{}".format(day_score(health, user_today(chat_id)), today_card(chat_id, health))
    rows = app_row(chat_id) + [
        [button("💧 +1 suv", "a:w", style="success"), button("🏃 +10 daq", "a:v", style="success")],
        [button("😴 Uyqu", "sleep"), button("🙂 Kayfiyat", "mood")],
        [button("📅 Dastur", "d"), button("📈 Hafta", "week")],
        [button("🧠 Viktorina", "quiz"), button("🎲 Omad", "luck")],
    ] + game_row(chat_id) + [
        [button("💡 Maslahat", "tips"), button("⏰ Eslatma", "rem")],
    ]
    return text, {"inline_keyboard": rows}


def confirm_reminder(token, chat_id, kind, reminder_time, utc_offset, enabled):
    title = REMINDERS[kind]["title"]
    if enabled:
        add_reminder(chat_id, kind, reminder_time, utc_offset)
        text = "✅ Tayyor! {} eslatmasi: {} soat <b>{}</b>.".format(
            title, "har yakshanba" if kind == "week" else "har kuni", reminder_time
        )
    else:
        remove_reminder(chat_id, kind)
        text = "🔕 {} eslatmasi o'chirildi.".format(title)
    send_message(
        token, chat_id, text,
        {"inline_keyboard": [[button("⏰ Eslatmalar", "rem")], BACK_ROW]},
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
    confirm_reminder(
        token, chat_id, "main", data["time"], data["utcOffsetMinutes"], data["enabled"]
    )


def handle_message(token, message):
    chat_id = message["chat"]["id"]
    if message["chat"].get("type") != "private":
        # Guruhda faqat aynan shu botga yozilgan buyruqqa javob beradi.
        command = message.get("text", "").split(" ", 1)[0].lower()
        if (
            command.startswith("/") and STATE["username"]
            and command.endswith("@" + STATE["username"].lower())
        ):
            send_message(token, chat_id, "Men shaxsiy chatda ishlayman. Menga alohida yozing 🙂")
        return
    touch_user(chat_id)
    if "web_app_data" in message:
        handle_web_app_data(token, message)
        return

    text = message.get("text", "").strip()
    if not text:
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
                confirm_reminder(
                    token, chat_id, "main", reminder_time, offset, link.group(4) == "1"
                )
                return
        if argument == "eslatma":
            show(token, chat_id, "rem")
            return
        first_name = html.escape(message.get("from", {}).get("first_name", "").strip())
        greeting = "Assalomu alaykum{}! Men Mehr, sog'lom hayot yordamchingizman."
        send_message(token, chat_id, greeting.format(", " + first_name if first_name else ""), CHAT_KEYBOARD)
        update_menu_button(token, chat_id)
        send_home(token, chat_id)
        return

    if command == "/eslatma" and argument:
        words = argument.lower().split()
        kind = REMINDER_WORDS.get(words[0], "main") if len(words) == 2 else "main"
        known = len(words) == 1 or (len(words) == 2 and words[0] in REMINDER_WORDS)
        reminder_time = words[-1].replace(".", ":").zfill(5)
        if known and valid_reminder(reminder_time, DEFAULT_UTC_OFFSET):
            confirm_reminder(token, chat_id, kind, reminder_time, get_offset(chat_id), True)
        else:
            send_message(
                token, chat_id,
                "Vaqtni shunday yozing: <code>/eslatma 07:30</code> "
                "yoki <code>/eslatma suv 11:00</code>",
            )
        return

    if command == "/stat":
        if STATE["admin_id"] is None:
            send_message(
                token, chat_id,
                "Statistika hali yoqilmagan. Bot egasi bo'lsangiz, .env fayliga "
                "shu qatorni qo'shib, botni qayta yoqing:\n\n"
                "<code>ADMIN_ID={}</code>".format(chat_id),
            )
        elif STATE["admin_id"] == chat_id:
            send_message(token, chat_id, build_stats())
        else:
            send_message(token, chat_id, "Bu buyruq faqat bot egasi uchun.")
        return

    word = command if command.startswith("/") else text.lower()
    game = {"/viktorina": "quiz", "🧠 viktorina": "quiz", "/omad": "luck", "🎲 omad": "luck"}.get(word)
    if game:
        PLAY[game](token, chat_id)
        return
    screen = TEXT_COMMANDS.get(word)
    entry = None if command.startswith("/") or screen or urgent(text) else parse_log(text)
    if entry:
        health, note = log_value(chat_id, *entry)
        send_screen(token, chat_id, "✅ {}\n\n{}".format(note, today_card(chat_id, health)), {"inline_keyboard": [
            [button("📊 Bugun", "home"), button("📅 Dastur", "d")],
        ]}, picture_for("home", chat_id))
        return
    if screen is None and not command.startswith("/"):
        reply, action = talk(text)
        names = {
            "d": "📅 Bugungi vazifa", "luck": "🎲 Kubik tashlash", "tip": "💡 Maslahat",
            "r:water": "⏰ Suv eslatmasi",
        }
        rows = [[button(names.get(action, "Batafsil"), action)]] if action else []
        send_message(token, chat_id, reply, {"inline_keyboard": rows} if rows else None)
        return
    if screen is None or screen == "home":
        send_home(token, chat_id)
    else:
        show(token, chat_id, screen)


def handle_callback(token, callback):
    data = callback.get("data", "")
    message = callback.get("message")
    notice = None
    screen = data
    chat_id = message["chat"]["id"] if message else None
    if message:
        touch_user(chat_id)
    if data.startswith("rem:"):
        data = "r:main:" + data[4:].replace(":", "")  # Eski xabarlardagi tugmalar.
    parts = data.split(":")
    if message and parts[0] == "r" and len(parts) == 3 and parts[1] in REMINDERS:
        kind, choice = parts[1], parts[2]
        reminder_time = "{}:{}".format(choice[:2], choice[2:])
        if choice == "off":
            remove_reminder(chat_id, kind)
            notice = "Eslatma o'chirildi"
        elif valid_reminder(reminder_time, DEFAULT_UTC_OFFSET):
            if REMINDERS[kind]["multi"] and reminder_time in get_reminders(chat_id)[kind]:
                remove_reminder(chat_id, kind, reminder_time)
                notice = "{} olib tashlandi".format(reminder_time)
            else:
                add_reminder(chat_id, kind, reminder_time)
                notice = "Soat {} da eslataman".format(reminder_time)
        screen = "r:" + kind
    elif message and data in ("a:w", "a:v"):
        notice = log_value(chat_id, data[2], 1 if data == "a:w" else 10)[1]
        screen = "home"
    elif message and len(parts) == 2 and parts[0] in ("s", "m") and parts[1].isdigit():
        value = int(parts[1])
        if parts[0] == "s" and value <= 160:
            notice = log_value(chat_id, "s", value / 10)[1]
        elif parts[0] == "m" and 1 <= value <= 5:
            notice = log_value(chat_id, "m", value)[1]
        screen = "home"
    elif message and len(parts) == 3 and parts[:2] == ["d", "done"] and parts[2].isdigit():
        notice = "Barakalla!" if finish_task(chat_id, int(parts[2])) else "Bu vazifa hisoblangan. Keyingisi ertaga."
        screen = "d"
    elif message and data == "d:new":
        restart_program(chat_id)
        screen = "d"
    elif parts[0] in ("j", "ok"):
        screen = "d"  # Oldingi versiya xabarlaridagi tugmalar.
    elif message and data == "del:yes":
        key = load_health(chat_id)[0]
        STATE["cloud_pause"] = 0
        if STATE["web_app_url"] and cloud(key, ochir=True) is None:
            notice = "Server javob bermadi, hech narsa o'chirilmadi. Birozdan keyin qayta bosing."
            screen = "del"
        else:
            delete_user(chat_id)
            STATE["synced"].pop(chat_id, None)
            screen = "deleted"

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
    if data in PLAY:
        PLAY[data](token, chat_id)
        return

    text, keyboard = build_screen(screen, chat_id)
    picture = picture_for(screen, chat_id)
    try:
        edit_screen(token, message, text, keyboard, picture)
    except TelegramError as error:
        if "not modified" in error.description:
            return
        if error.code != 400:
            raise
        STATE["pictures"].pop(picture, None)
        send_screen(token, chat_id, text, keyboard, picture)
    finally:
        if screen == "deleted":
            update_menu_button(token, chat_id, linked=False)


# ---------- Ishga tushirish ----------

def build_web_app_url(url, username):
    if not url.lower().startswith("https://"):
        raise RuntimeError("TELEGRAM_WEB_APP_URL HTTPS manzil bo'lishi kerak.")
    parts = urlsplit(url)
    query = dict(parse_qsl(parts.query), bot=username)
    return urlunsplit((parts.scheme, parts.netloc, parts.path or "/", urlencode(query), ""))


def configure_bot(token):
    username = telegram_request(token, "getMe", {})["username"]
    STATE["username"] = username
    telegram_request(token, "setMyCommands", {
        "commands": [{"command": name, "description": text} for name, text in COMMANDS]
    })
    # BotFather'da o'zingiz yozgan tavsif bo'lsa, unga tegilmaydi.
    for getter, setter, field, text in (
        ("getMyDescription", "setMyDescription", "description", ABOUT),
        ("getMyShortDescription", "setMyShortDescription", "short_description",
         "Suv, uyqu, harakat va ovqat bitta botda. Mehr yordam beradi."),
    ):
        current = telegram_request(token, getter, {}).get(field) or ""
        if not current or current.startswith(OLD_ABOUT):
            telegram_request(token, setter, {field: text})
    web_app_url = os.environ.get("TELEGRAM_WEB_APP_URL")
    if web_app_url:
        STATE["web_app_url"] = build_web_app_url(web_app_url, username)
        telegram_request(token, "setChatMenuButton", {
            "menu_button": {
                "type": "web_app",
                "text": "Ilova",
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
        elif "poll_answer" in update:
            handle_poll_answer(token, update["poll_answer"])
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
    global DATABASE_PATH
    load_env_file()
    DATABASE_PATH = os.environ.get("BOT_DATABASE_PATH") or DATABASE_PATH
    admin_id = os.environ.get("ADMIN_ID", "").strip()
    STATE["admin_id"] = int(admin_id) if admin_id.isdigit() else None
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
            payload = {"timeout": 25, "allowed_updates": ["message", "callback_query", "poll_answer"]}
            if offset is not None:
                payload["offset"] = offset
            for update in telegram_request(token, "getUpdates", payload):
                offset = update["update_id"] + 1
                handle_update(token, update)
            delay = 1
        except TelegramError as error:
            if error.code in (401, 404):
                raise RuntimeError("Token noto'g'ri. @BotFather'dan tekshiring.") from None
            if error.code == 409:
                print("DIQQAT: bot boshqa joyda ham ishlayapti. Birini o'chiring.")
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
    except RuntimeError as error:
        raise SystemExit("XATO: {}".format(error))
