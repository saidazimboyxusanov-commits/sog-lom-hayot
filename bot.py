import html
import json
import os
import random
import re
import sqlite3
import time
import uuid
from contextlib import closing, contextmanager
from datetime import datetime, timedelta, timezone
from http.client import HTTPException
from urllib.error import HTTPError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen

from bot_kontent import JOURNEY, LUCK, QUIZ, talk


API_BASE = "https://api.telegram.org/bot{}/{}"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "wellness-bot.sqlite3")  # main() da aniqlanadi
WELCOME_IMAGE_PATH = os.path.join(BASE_DIR, "assets", "welcome.png")
REMINDER_TIME_PATTERN = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
REMINDER_LINK_PATTERN = re.compile(r"^rem_(\d{2})(\d{2})_(-?\d{1,3})_([01])$")
DEFAULT_UTC_OFFSET = 300  # Toshkent
# Bot o'chiq turgan bo'lsa, o'tib ketgan eslatma shu muddat ichida yuboriladi.
REMINDER_GRACE = timedelta(hours=6)
QUIET_HOUR = 22  # Kechikkan eslatma shu soatdan keyin bezovta qilmaydi.
MAX_WAIT_429 = 30

# multi: bir kunda bir nechta vaqt; habit: ilovada belgilanadigan odat.
REMINDERS = {
    "main": {
        "title": "🗺 Sayohat", "multi": False, "habit": None,
        "times": ("07:00", "08:00", "09:00", "12:00", "18:00", "21:00"),
        "text": "🐫 <b>Karvon yo'lga chiqyapti!</b>\n\n"
                "Bugungi bekatda bitta kichik topshiriq bor. Yuramizmi?",
    },
    "water": {
        "title": "💧 Suv", "multi": True, "habit": "hydrated",
        "times": ("08:00", "10:00", "12:00", "14:00", "16:00", "18:00"),
        "text": "💧 <b>Suv vaqti</b>\n\nChanqagan bo'lsangiz, bir stakan suv iching.",
    },
    "move": {
        "title": "🏃 Harakat", "multi": False, "habit": "moved",
        "times": ("07:00", "10:00", "13:00", "16:00", "18:00", "20:00"),
        "text": "🏃 <b>Biroz harakat qilamizmi?</b>\n\n"
                "O'rningizdan turib cho'ziling yoki 10 daqiqa yuring.",
    },
    "sleep": {
        "title": "🌙 Uyqu", "multi": False, "habit": "rested",
        "times": ("21:00", "21:30", "22:00", "22:30", "23:00", "23:30"),
        "text": "🌙 <b>Dam olish vaqti</b>\n\n"
                "Telefonni chetga qo'yib, uyquga tayyorlaning.",
    },
    "week": {
        "title": "📊 Haftalik natija", "multi": False, "habit": None,
        "times": ("10:00", "12:00", "16:00", "18:00", "20:00", "21:00"),
        "text": "📊 <b>Haftangiz qanday o'tdi?</b>\n\n"
                "Haftalik tahlilingiz tayyor. Ilovada ko'ring.",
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
    "/sayohat": "j", "🗺 sayohat": "j",
    "/eslatma": "rem", "⏰ eslatma": "rem",
    "/ochirish": "del",
    "/help": "help", "yordam": "help",
    "/menu": "home",
}

COMMANDS = [
    ("sayohat", "Bugungi bekat va topshiriq"),
    ("viktorina", "Bilimingizni sinang"),
    ("omad", "Kubik tashlash"),
    ("maslahat", "Qisqa maslahatlar"),
    ("eslatma", "Eslatmalarni sozlash"),
    ("start", "Bosh menyu"),
    ("help", "Yordam"),
    ("ochirish", "Ma'lumotlarimni o'chirish"),
]

# Chat ostida doim turadigan tugmalar.
CHAT_KEYBOARD = {
    "keyboard": [
        [{"text": "🗺 Sayohat"}, {"text": "🧠 Viktorina"}],
        [{"text": "🎲 Omad"}, {"text": "💡 Maslahat"}],
    ],
    "resize_keyboard": True,
    "is_persistent": True,
    "input_field_placeholder": "Mehrga yozing...",
}
ABOUT = (
    "Men Mehr, yo'ldoshingiz. O'zbekiston bo'ylab 21 kunlik sayohatga chiqamiz: "
    "har kuni bitta shahar va bitta kichik foydali topshiriq. Viktorina, omad o'yini, "
    "suhbat va eslatmalar ham bor."
)
STEP_COINS = 10
QUIZ_COINS = 5
LUCK_COINS = 3
QUIZ_DAILY = 5  # Kuniga shuncha savolga tanga beriladi, undan keyin shunchaki o'yin.

STATE = {"web_app_url": None, "welcome_file_id": None, "username": "", "admin_id": None}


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
        connection.execute("DELETE FROM users WHERE chat_id = ?", (chat_id,))


# ---------- Sayohat, viktorina, omad ----------

JOURNEY_FIELDS = (
    "step", "last_step_date", "coins", "trips", "quiz_index", "quiz_date", "quiz_count", "luck_date",
)


def user_today(chat_id):
    return local_time(get_offset(chat_id)).date().isoformat()


def get_journey(chat_id):
    with database() as connection:
        row = connection.execute(
            "SELECT {} FROM journey WHERE chat_id = ?".format(", ".join(JOURNEY_FIELDS)), (chat_id,)
        ).fetchone()
    return dict(zip(JOURNEY_FIELDS, row or (0, None, 0, 0, 0, None, 0, None)))


def save_journey(chat_id, state):
    with database() as connection:
        connection.execute(
            "INSERT OR REPLACE INTO journey (chat_id, {}) VALUES (?, {})".format(
                ", ".join(JOURNEY_FIELDS), ", ".join("?" * len(JOURNEY_FIELDS))
            ),
            (chat_id,) + tuple(state[name] for name in JOURNEY_FIELDS),
        )


def finish_step(chat_id, step):
    """Bugungi topshiriqni belgilaydi. Eski xabardagi tugma ikkinchi marta hisoblanmaydi."""
    state = get_journey(chat_id)
    today = user_today(chat_id)
    if step != state["step"] or step >= len(JOURNEY) or state["last_step_date"] == today:
        return False
    state.update(step=step + 1, last_step_date=today, coins=state["coins"] + STEP_COINS)
    if state["step"] == len(JOURNEY):
        state["trips"] += 1
    save_journey(chat_id, state)
    return True


def restart_journey(chat_id):
    state = get_journey(chat_id)
    if state["step"] >= len(JOURNEY):
        state["step"] = 0
        save_journey(chat_id, state)


def road(step):
    """Yo'lning ko'rinishi: bosib o'tilgan, hozirgi va oldindagi bekatlar."""
    here = min(step, len(JOURNEY))
    return "▰" * here + "🐫" + "▱" * (len(JOURNEY) - here)


def journey_screen(chat_id):
    state = get_journey(chat_id)
    step = state["step"]
    total = len(JOURNEY)
    footer = "\n\n{}\n<i>{}/{} bekat · {} tanga</i>".format(road(step), step, total, state["coins"])
    map_row = [button("📜 Yo'l daftari", "j:map")]
    if step >= total:
        text = (
            "🏁 <b>Sayohat tugadi!</b>\n\nToshkentdan Xivagacha 21 bekatni birga bosib o'tdik. "
            "Siz haqiqiy yo'lovchisiz."
        )
        return text + footer, {"inline_keyboard": [
            [button("Yangi sayohat boshlash", "j:new", style="success")], map_row, BACK_ROW,
        ]}
    if state["last_step_date"] == user_today(chat_id):
        name = JOURNEY[step - 1][0]
        text = (
            "⛺️ <b>{} bekatida tunaymiz</b>\n\nBugungi topshiriq bajarildi. "
            "Ertaga yo'l <b>{}</b> tomon."
        ).format(name, JOURNEY[step][0])
        rows = [[button("🧠 Viktorina", "quiz"), button("🎲 Omad", "luck")], map_row, BACK_ROW]
        return text + footer, {"inline_keyboard": rows}
    name, about, task = JOURNEY[step]
    text = "📍 <b>{}-bekat: {}</b>\n\n{}\n\n<b>Bugungi topshiriq:</b> {}".format(step + 1, name, about, task)
    return text + footer, {"inline_keyboard": [
        [button("Bajardim, +{} tanga".format(STEP_COINS), "j:done:{}".format(step), style="success")],
        map_row, BACK_ROW,
    ]}


def journey_map(chat_id):
    step = get_journey(chat_id)["step"]
    lines = [
        "{} {}".format("✅" if index < step else "🐫" if index == step else "▫️", item[0] if index <= step else "...")
        for index, item in enumerate(JOURNEY)
    ]
    text = "📜 <b>Yo'l daftari</b>\n\n{}\n\n<i>Keyingi shaharlar yetib borganda ochiladi.</i>".format("\n".join(lines))
    return text, {"inline_keyboard": [[button("‹ Sayohat", "j")]]}


def send_quiz(token, chat_id):
    state = get_journey(chat_id)
    # Har kim savollarni o'z tartibida oladi va hammasi tugamaguncha takrorlanmaydi.
    order = random.Random(chat_id + state["quiz_index"] // len(QUIZ)).sample(range(len(QUIZ)), len(QUIZ))
    question, answer, wrong, note = QUIZ[order[state["quiz_index"] % len(QUIZ)]]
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
    state["quiz_index"] += 1
    save_journey(chat_id, state)
    with database() as connection:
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
    state = get_journey(chat_id)
    today = user_today(chat_id)
    if state["quiz_date"] != today:
        state.update(quiz_date=today, quiz_count=0)
    state["quiz_count"] += 1
    if answer["option_ids"] != [correct]:
        text = "Bu safar emas. To'g'ri javob yuqorida, izohi chiroqcha belgisida."
    elif state["quiz_count"] <= QUIZ_DAILY:
        state["coins"] += QUIZ_COINS
        text = "To'g'ri! +{} tanga. Xaltangizda {} tanga bor.".format(QUIZ_COINS, state["coins"])
    else:
        text = "To'g'ri! Bugungi tangalar tugagan, lekin bilim ortaveradi."
    save_journey(chat_id, state)
    send_message(token, chat_id, text, {"inline_keyboard": [
        [button("Yana savol", "quiz", style="primary"), button("🗺 Sayohat", "j")],
    ]})


def send_luck(token, chat_id):
    value = telegram_request(token, "sendDice", {"chat_id": chat_id, "emoji": "🎲"})["dice"]["value"]
    state = get_journey(chat_id)
    today = user_today(chat_id)
    text = LUCK[value]
    if state["luck_date"] != today:
        state.update(luck_date=today, coins=state["coins"] + LUCK_COINS)
        save_journey(chat_id, state)
        text += "\n\n<i>Kunning birinchi kubigi: +{} tanga</i>".format(LUCK_COINS)
    # Javob kubik to'xtashidan oldin ko'rinib qolmasligi uchun yashirin matn bilan yuboriladi.
    send_message(token, chat_id, "🎲 <tg-spoiler>{}</tg-spoiler>".format(text), {"inline_keyboard": [
        [button("Yana tashlash", "luck"), button("🗺 Sayohat", "j")],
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


def reminder_keyboard(kind, local_date):
    habit = REMINDERS[kind]["habit"]
    rows = []
    if habit and STATE["web_app_url"]:
        # Ilova ochilib, shu odatni o'zi belgilaydi.
        rows.append([{
            "text": "✅ Bajardim",
            "web_app": {"url": app_url(done=habit, date=local_date)},
            "style": "success",
        }])
    elif kind == "week":
        rows += app_row("📊 Natijani ko'rish", tab="progress")
    elif kind == "main":
        rows.append([button("🗺 Bugungi bekat", "j", style="primary")])
    else:
        rows += app_row()
    rows.append([button("💡 Maslahat", "tip"), button("⏰ Sozlash", "r:" + kind)])
    return {"inline_keyboard": rows}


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
            send_message(
                token, chat_id, REMINDERS[kind]["text"], reminder_keyboard(kind, local_date)
            )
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


def app_url(**params):
    parts = urlsplit(STATE["web_app_url"])
    query = dict(parse_qsl(parts.query), **params)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), ""))


def app_row(text="🌳 Bog'imni ochish (ilova)", **params):
    if not STATE["web_app_url"]:
        return []
    return [[{"text": text, "web_app": {"url": app_url(**params)}, "style": "primary"}]]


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

    if name == "j":
        return journey_screen(chat_id)
    if name == "j:map":
        return journey_map(chat_id)

    if name == "tips":
        rows = [
            [button("🥗 Ovqatlanish", "t:food:0"), button("🏃 Faollik", "t:move:0")],
            [button("🌙 Uyqu", "t:sleep:0"), button("💧 Suv ichish", "t:water:0")],
            [button("💡 Bugungi maslahat", "tip")],
            BACK_ROW,
        ]
        return "💡 <b>Yo'lovchi maslahatlari</b>\n\nQaysi biri kerak?", {"inline_keyboard": rows}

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
            "Botdagi sayohatingiz, tangalaringiz, eslatmalaringiz va faollik sanangiz o'chadi. "
            "Buni qaytarib bo'lmaydi.\n\n"
            "Ilovadagi odatlarni o'chirish: Ilova → Sozlamalar → Ma'lumotlaringiz."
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
            "<b>Qanday o'ynaymiz?</b>\n\n"
            "🗺 /sayohat — har kuni bitta shahar va bitta topshiriq. Kun o'tkazib yuborsangiz, "
            "karvon kutib turadi\n"
            "🧠 /viktorina — to'g'ri javobga tanga, kuniga {} savolgacha\n"
            "🎲 /omad — kubik tashlang, kichik topshiriq chiqadi\n"
            "💬 Shunchaki yozing — Mehr javob beradi\n"
            "⏰ /eslatma — sayohat, suv, harakat, uyqu\n"
            "🗑 /ochirish — botdagi ma'lumotlarimni o'chirish\n\n"
            "Odat va suv qaydlari alohida ilovada, u yerda bog'ingiz o'sadi. "
            "Mehr oldindan yozilgan javoblar beradi, shifokor o'rnini bosmaydi."
        ).format(QUIZ_DAILY)
        return text, {"inline_keyboard": app_row() + [BACK_ROW]}

    state = get_journey(chat_id)
    step = state["step"]
    place = "Xiva" if step >= len(JOURNEY) else JOURNEY[step][0]
    text = (
        "🐫 <b>Mehr bilan 21 kunlik sayohat</b>\n\n"
        "Toshkentdan Xivagacha yuramiz. Har kuni bitta shahar, bitta kichik foydali topshiriq.\n\n"
        "{}\n📍 {} · {} tanga"
    ).format(road(step), place, state["coins"])
    rows = [
        [button("🗺 Davom etish" if step else "🗺 Yo'lga chiqish", "j", style="success")],
        [button("🧠 Viktorina", "quiz"), button("🎲 Omad", "luck")],
        [button("💡 Maslahat", "tips"), button("⏰ Eslatma", "rem")],
    ] + app_row() + [[button("Yordam", "help")]]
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
            send_message(token, chat_id, *build_screen("rem", chat_id))
            return
        first_name = html.escape(message.get("from", {}).get("first_name", "").strip())
        greeting = "Assalomu alaykum, {}! Men Mehr, yo'ldoshingizman." if first_name else "Assalomu alaykum! Men Mehr, yo'ldoshingizman."
        send_message(token, chat_id, greeting.format(first_name), CHAT_KEYBOARD)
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
    if screen is None and not command.startswith("/"):
        reply, action = talk(text)
        names = {
            "j": "🗺 Bugungi bekat", "luck": "🎲 Kubik tashlash", "tip": "💡 Maslahat",
            "r:water": "⏰ Suv eslatmasi",
        }
        rows = [[button(names.get(action, "Batafsil"), action)]] if action else []
        send_message(token, chat_id, reply, {"inline_keyboard": rows} if rows else None)
        return
    if screen is None or screen == "home":
        send_home(token, chat_id)
    else:
        send_message(token, chat_id, *build_screen(screen, chat_id))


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
    elif message and parts[0] == "j" and len(parts) == 3 and parts[1] == "done" and parts[2].isdigit():
        step = int(parts[2])
        if finish_step(chat_id, step):
            notice = "{} bekati ochildi! +{} tanga".format(JOURNEY[step][0], STEP_COINS)
        else:
            notice = "Bu bekat allaqachon hisoblangan. Keyingisi ertaga."
        screen = "j"
    elif message and data == "j:new":
        restart_journey(chat_id)
        screen = "j"
    elif message and data == "del:yes":
        delete_user(chat_id)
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
    STATE["username"] = username
    telegram_request(token, "setMyCommands", {
        "commands": [{"command": name, "description": text} for name, text in COMMANDS]
    })
    # BotFather'da o'zingiz yozgan tavsif bo'lsa, unga tegilmaydi.
    for getter, setter, field, text in (
        ("getMyDescription", "setMyDescription", "description", ABOUT),
        ("getMyShortDescription", "setMyShortDescription", "short_description",
         "21 kunlik sayohat: har kuni bitta shahar, bitta foydali topshiriq."),
    ):
        if not telegram_request(token, getter, {}).get(field):
            telegram_request(token, setter, {field: text})
    web_app_url = os.environ.get("TELEGRAM_WEB_APP_URL")
    if web_app_url:
        STATE["web_app_url"] = build_web_app_url(web_app_url, username)
        telegram_request(token, "setChatMenuButton", {
            "menu_button": {
                "type": "web_app",
                "text": "Bog'im",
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
