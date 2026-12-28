const $ = (id) => document.getElementById(id);
const tg = window.Telegram && window.Telegram.WebApp;
const insideTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
const versionAtLeast = (version) => Boolean(insideTelegram && tg.isVersionAtLeast(version));
const cloudSyncSupported = Boolean(insideTelegram && tg.initData && versionAtLeast("6.9"));
const botParam = new URLSearchParams(window.location.search).get("bot") || "";
const botUsername = /^[A-Za-z0-9_]{4,32}$/.test(botParam) ? botParam : "";

/* ---------- Kontent ---------- */

const WEEKDAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

const HABITS = [
  { id: "colorful-food", icon: "food", tone: "food", name: "Foydali taom yedim", hint: "Sabzavot, meva yoki oqsil" },
  { id: "moved", icon: "move", tone: "move", name: "Harakat qildim", hint: "Piyoda yurish yoki cho'zilish" },
  { id: "hydrated", icon: "water", tone: "water", name: "Suv ichishni unutmadim", hint: "Chanqog'imga quloq soldim" },
  { id: "rested", icon: "sleep", tone: "sleep", name: "Dam oldim", hint: "O'zimga tinch vaqt ajratdim" },
];

const PLANS = {
  balanced: { label: "Ovqatlanish", tasks: ["Taomga bir porsiya sabzavot yoki meva qo'shish", "Tuxum, loviya, baliq yoki go'shtdan birini tanlash", "Shoshilmasdan, telefonsiz ovqatlanish"] },
  movement: { label: "Harakat", tasks: ["10 daqiqa piyoda yurish", "Uzoq o'tirganda turib cho'zilish", "Yoqtirgan harakat turiga vaqt ajratish"] },
  hydration: { label: "Suv", tasks: ["Suvni ko'rinadigan joyga qo'yish", "Har ovqat bilan suv ichish", "Harakatdan keyin suv ichish"] },
  sleep: { label: "Uyqu", tasks: ["Yotishdan oldin sokin mashg'ulot tanlash", "Kechqurun ekrandan tanaffus qilish", "Odatdagi vaqtda yotish"] },
};

const TIPS = [
  "Taomingizga bir porsiya sabzavot yoki meva qo'shib ko'ring.",
  "Bir necha daqiqa piyoda yurish ham yaxshi boshlanish.",
  "Suv idishini stol ustiga qo'ying — ko'z oldida tursa, esdan chiqmaydi.",
  "Uxlashdan oldin telefonni boshqa xonada qoldirib ko'ring.",
  "Lift o'rniga zinani tanlab ko'ring.",
  "Hammasini birdan emas, bitta odatni o'zgartirishdan boshlang.",
  "Telefonda gaplashayotganda o'tirmang, yuring.",
];

const PROGRAMS = [
  {
    id: "breath", name: "Sokin nafas", hint: "Tinchlanish uchun", icon: "breath", tone: "sleep", habit: "rested",
    steps: Array.from({ length: 6 }, () => [
      { text: "Nafas oling", sub: "Burun orqali, sekin", seconds: 4, scale: 1.18 },
      { text: "Nafas chiqaring", sub: "Shoshilmasdan", seconds: 6, scale: 0.82 },
    ]).flat(),
  },
  {
    id: "stretch", name: "Yengil cho'zilish", hint: "Butun tana uchun", icon: "move", tone: "move", habit: "moved",
    steps: [
      { text: "Bo'yinni yon tomonga eging", sub: "Avval o'ngga, keyin chapga", seconds: 25 },
      { text: "Yelkalarni aylantiring", sub: "Oldinga va orqaga", seconds: 25 },
      { text: "Qo'llarni yuqoriga cho'zing", sub: "Oyoq uchida turib ko'ring", seconds: 25 },
      { text: "Joyida yuring", sub: "Tizzalarni qulay balandlikka ko'taring", seconds: 25 },
      { text: "Boldirni cho'zing", sub: "Devorga tayaning, oyoqni almashtiring", seconds: 20 },
    ],
  },
  {
    id: "eyes", name: "Ko'zga dam", hint: "Ekrandan keyin", icon: "eye", tone: "water", habit: "rested",
    steps: [
      { text: "Uzoqqa qarang", sub: "Deraza tashqarisidagi bir nuqtaga", seconds: 20 },
      { text: "Tez-tez pirpirating", sub: "Ko'zni qismasdan", seconds: 10 },
      { text: "Ko'zni yuming", sub: "Yelkalarni bo'shashtiring", seconds: 20 },
    ],
  },
];

const TOPICS = [
  { icon: "food", tone: "food", name: "Ovqatlanish", hint: "Likopchani qanday to'ldirish", text: "Xilma-xil taom — eng oddiy qoida. Taqiqlardan emas, qo'shishdan boshlang.", steps: ["Likopchaning yarmini sabzavot va mevaga ajrating", "Oqsil: tuxum, loviya, baliq yoki go'sht", "Shirin ichimliklarni kamaytiring"] },
  { icon: "move", tone: "move", name: "Faollik", hint: "Kichikdan boshlash", text: "Yoqtirgan harakatingiz — eng yaxshisi. Asta oshiring, noqulaylik sezsangiz to'xtang.", steps: ["Kuniga 10 daqiqalik yurishdan boshlang", "Har soatda bir marta o'rningizdan turing", "Yaqin joyga piyoda boring"], program: "stretch" },
  { icon: "sleep", tone: "sleep", name: "Uyqu", hint: "Kechki tartib", text: "Bir xil vaqtda yotib-turish tanaga ritm beradi. Uyquga ehtiyoj har kimda har xil.", steps: ["Yotish vaqtini doimiy qiling", "Kechqurun kofein miqdorini kamaytiring", "Xonani salqin va qorong'i saqlang"], program: "breath" },
  { icon: "water", tone: "water", name: "Suv ichish", hint: "Qancha kerak?", text: "Hamma uchun bitta me'yor yo'q: ob-havo, harakat va sog'liqqa bog'liq. Chanqoqqa quloq soling.", steps: ["Ertalab bir stakan suvdan boshlang", "Issiqda va harakatdan keyin ko'proq iching", "Shifokor cheklagan bo'lsa, uning aytganiga amal qiling"] },
];

const MEALS = [
  ["Nonushta", "Tuxum, non va pomidor-bodring; yoki suli bo'tqasi, yogurt va meva."],
  ["Tushlik", "Moshxo'rda yoki sabzavotli sho'rva, yoniga loviya, tuxum yoki go'sht."],
  ["Kechki ovqat", "Baliq, tovuq yoki loviya; grechka yoki guruch va sabzavot bilan."],
  ["Yengil tamaddi", "Meva va qatiq; allergiya bo'lmasa, ozroq yong'oq."],
];

const MEASURES = [
  { id: "age", label: "Yosh", unit: "", min: 5, max: 100, value: 25 },
  { id: "heightCm", label: "Bo'y", unit: " sm", min: 100, max: 230, value: 170 },
  { id: "weightKg", label: "Vazn", unit: " kg", min: 20, max: 250, value: 65 },
];

/* ---------- Xotira ---------- */

const memory = new Map();
const store = {
  get(key) {
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); memory.delete(key); return true; } catch { memory.set(key, value); return false; }
  },
  remove(key) {
    memory.delete(key);
    try { localStorage.removeItem(key); } catch { /* xotira yopiq */ }
  },
  keys() {
    let saved = [];
    try { saved = Object.keys(localStorage); } catch { /* xotira yopiq */ }
    return [...new Set([...saved, ...memory.keys()])];
  },
  json(key) {
    try {
      const value = JSON.parse(this.get(key) || "{}");
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch { return {}; }
  },
};

const SETTINGS_KEY = "yaxshi-odat-settings";
const THEME_KEY = "yaxshi-theme";
const STAMP = "__sync_timestamp";
let cloudQueue = Promise.resolve();

function cloud(method, ...args) {
  return new Promise((resolve, reject) => {
    tg.CloudStorage[method](...args, (error, result) => (error ? reject(new Error(String(error))) : resolve(result)));
  });
}

function setSyncNote(text) { $("sync-note").textContent = text; }

function save(key, value) {
  const updatedAt = Date.now();
  store.set(key, value);
  store.set(key + STAMP, String(updatedAt));
  if (!cloudSyncSupported) return;
  cloudQueue = cloudQueue
    .then(() => cloud("setItem", key, JSON.stringify({ value, updatedAt })))
    .then(() => setSyncNote("Qaydlaringiz Telegram hisobingizda saqlangan."))
    .catch((error) => {
      console.error("CloudStorage save failed", error);
      setSyncNote("Qurilmada saqlandi, Telegram bilan hali sinxronlanmadi.");
    });
}

function parseCloudValue(raw) {
  if (typeof raw !== "string" || raw === "") return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.value === "string" && Number.isFinite(parsed.updatedAt)) return parsed;
  } catch { /* eski format */ }
  return { value: raw, updatedAt: 0 };
}

// Mehr bilan suhbat va tana ma'lumotlari ataylab bulutga yuborilmaydi.
const COACH_CHAT_KEY = "yaxshi-odat-coach-chat-v1";
const SYNC_PATTERN = /^(yaxshi-odat-|sh-(mood|sleep|goals-done|play)-|sh-(custom-goals|seven-day-challenge|badges|memory-best)-v1$)/;
const CLOUD_DAYS = 150; // CloudStorage 1024 ta kalit bilan cheklangan.
const CLOUD_VALUE_LIMIT = 4096;

function keyIsRecent(key) {
  const match = key.match(/(\d{4})-(\d{1,2})-(\d{1,2})(-water)?$/);
  if (!match) return true;
  return Date.now() - new Date(match[1], match[2] - 1, match[3]).getTime() < CLOUD_DAYS * 86400000;
}
const isSynced = (key) => SYNC_PATTERN.test(key) && key !== COACH_CHAT_KEY && !key.endsWith(STAMP);

async function restoreCloud() {
  if (!cloudSyncSupported) {
    setSyncNote("Qaydlaringiz shu qurilmada saqlanadi.");
    return;
  }
  try {
    const allKeys = await cloud("getKeys");
    const cloudKeys = allKeys.filter((key) => isSynced(key) && keyIsRecent(key));
    const remote = {};
    for (let i = 0; i < cloudKeys.length; i += 100) {
      Object.assign(remote, await cloud("getItems", cloudKeys.slice(i, i + 100)));
    }
    const uploads = [];
    const localKeys = store.keys().filter((key) => isSynced(key) && keyIsRecent(key));
    for (const key of new Set([...cloudKeys, ...localKeys])) {
      const local = store.get(key);
      const localTime = Number(store.get(key + STAMP) || 0);
      const item = parseCloudValue(remote[key]);
      if (item && (local === null || item.updatedAt > localTime)) {
        store.set(key, item.value);
        store.set(key + STAMP, String(item.updatedAt));
      } else if (local !== null && (!item || localTime > item.updatedAt)) {
        uploads.push([key, JSON.stringify({ value: local, updatedAt: localTime || Date.now() })]);
      }
    }
    loadState();
    renderAll();

    // Eskirgan kunlar va oldingi versiya yuborgan suhbat bulutdan tozalanadi.
    const stale = allKeys.filter((key) => key === COACH_CHAT_KEY || (isSynced(key) && !keyIsRecent(key)));
    for (let i = 0; i < stale.length; i += 100) await cloud("removeItems", stale.slice(i, i + 100));

    let failed = 0;
    for (const [key, value] of uploads) {
      // Bitta yozuvdagi xato qolganlarini to'xtatmasligi kerak.
      try {
        if (value.length > CLOUD_VALUE_LIMIT) throw new Error("VALUE_TOO_LONG");
        await cloud("setItem", key, value);
      } catch (error) { failed += 1; console.warn("CloudStorage upload failed", key, error); }
    }
    setSyncNote(failed ? "Ayrim qaydlar hali Telegram bilan sinxronlanmadi." : "Qaydlaringiz Telegram hisobingizda saqlangan.");
  } catch (error) {
    console.error("CloudStorage restore failed", error);
    setSyncNote("Telegram bilan sinxronlab bo'lmadi. Qaydlar shu qurilmada saqlanadi.");
  }
}

/* ---------- Holat ---------- */

let today = new Date();
let day = {};
let water = 0;
let settings = {};
let selectedDay = null;
let tipIndex = 0;

const dayKey = (date) => `yaxshi-odat-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const shiftDay = (date, amount) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
const formatDay = (date) => `${WEEKDAYS[date.getDay()]}, ${date.getDate()}-${MONTHS[date.getMonth()]}`;
const readHabits = (date) => (dayKey(date) === dayKey(today) ? day : store.json(dayKey(date)));
const readWater = (date) => {
  const value = Number(store.get(`${dayKey(date)}-water`) || 0);
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
};
const countHabits = (habits) => HABITS.filter((habit) => habits[habit.id]).length;

function loadState() {
  day = store.json(dayKey(today));
  water = readWater(today);
  const saved = store.json(SETTINGS_KEY);
  settings = {
    focus: Object.hasOwn(PLANS, saved.focus) ? saved.focus : "balanced",
    reminderEnabled: saved.reminderEnabled === true,
    reminderTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(saved.reminderTime) ? saved.reminderTime : "09:00",
    waterGoal: Number.isInteger(saved.waterGoal) && saved.waterGoal >= 1 && saved.waterGoal <= 15 ? saved.waterGoal : 6,
  };
}

const saveDay = () => save(dayKey(today), JSON.stringify(day));
const saveSettings = () => save(SETTINGS_KEY, JSON.stringify(settings));
const waterShare = () => Math.min(water / settings.waterGoal, 1);
const score = () => (countHabits(day) + waterShare()) / (HABITS.length + 1);

// Kamida 3 kunlik zanjirda bitta o'tkazilgan kun kechiriladi, keyingisi uchun yana 7 faol kun kerak.
function streakInfo() {
  let cursor = countHabits(day) ? today : shiftDay(today, -1);
  let length = 0;
  let shield = null;
  let since = 7;
  const active = (date) => countHabits(readHabits(date)) > 0;
  while (length < 1000) {
    if (active(cursor)) { length += 1; since += 1; }
    else if (since >= 7 && [1, 2, 3].every((back) => active(shiftDay(cursor, -back)))) { shield = shield || cursor; since = 0; }
    else break;
    cursor = shiftDay(cursor, -1);
  }
  return { length, shield };
}
const streakLength = () => streakInfo().length;

/* ---------- Yordamchilar ---------- */

function haptic(kind) {
  if (!versionAtLeast("6.1")) return;
  if (kind === "success") tg.HapticFeedback.notificationOccurred("success");
  else if (kind === "select") tg.HapticFeedback.selectionChanged();
  else tg.HapticFeedback.impactOccurred(kind || "light");
}

let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}

function celebrateProgress() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.petalRain) { window.petalRain(); return; } // motion.js
  const colors = ["#c6f36a", "#87dbc2", "#f3bd68", "#e9f5e8"];
  const burst = document.createElement("div");
  burst.className = "celebration-burst";
  burst.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 22; i += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--piece-angle", `${(360 / 22) * i}deg`);
    piece.style.setProperty("--piece-distance", `${54 + Math.random() * 82}px`);
    piece.style.setProperty("--piece-color", colors[i % colors.length]);
    burst.append(piece);
  }
  document.body.append(burst);
  window.setTimeout(() => burst.remove(), 1100);
}

const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const tick = `<span class="tick">${icon("check")}</span>`;
const chevron = '<svg class="chev" aria-hidden="true"><use href="#i-right"/></svg>';

/* ---------- Bugun ---------- */

function buildToday() {
  $("plate").innerHTML = Plate.full({}, 0, 0);
  $("habit-list").innerHTML = HABITS.map((habit) => `
    <button class="item" type="button" data-habit="${habit.id}" aria-pressed="false" style="--tone:var(--${habit.tone})">
      <span class="icon">${icon(habit.icon)}</span>
      <span class="item-text"><strong>${habit.name}</strong><small>${habit.hint}</small></span>${tick}
    </button>`).join("");
  $("focus-chips").innerHTML = Object.entries(PLANS)
    .map(([id, plan]) => `<button class="chip" type="button" data-focus="${id}">${plan.label}</button>`).join("");
}

function heroMessage(value) {
  if (value >= 1) return "Daraxtingiz to'liq gulladi! Bugun ajoyib kun bo'ldi.";
  if (value >= 0.6) return "Oz qoldi — daraxt deyarli gulladi.";
  if (value > 0) return "Yaxshi boshlanish. Daraxtingiz o'syapti.";
  return "Har bir odat daraxtingizning bir shoxini gullatadi.";
}

function renderToday() {
  const value = score();
  $("today-date").textContent = formatDay(today);
  $("score").textContent = `${Math.round(value * 100)}%`;
  $("hero-message").textContent = heroMessage(value);
  Plate.update($("plate"), day, waterShare(), value);

  const streak = streakLength();
  $("streak-chip").textContent = streak ? `${streak} kun ketma-ket` : "Bugun boshlang";

  document.querySelectorAll("[data-habit]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Boolean(day[button.dataset.habit])));
  });
  $("habit-count").textContent = `${countHabits(day)} / ${HABITS.length}`;

  $("water-count").textContent = water;
  $("water-goal-text").textContent = `/ ${settings.waterGoal} stakan`;
  $("water-goal").textContent = settings.waterGoal;
  $("water-undo").disabled = water === 0;
  $("glass-fill").style.transform = `translateY(${100 - waterShare() * 88}%)`;
}

function renderPlan() {
  document.querySelectorAll("[data-focus]").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.focus === settings.focus));
  });
  const done = (day.plan && day.plan[settings.focus]) || [];
  $("plan-list").innerHTML = PLANS[settings.focus].tasks.map((task, index) => `
    <button class="item" type="button" data-task="${index}" aria-pressed="${done.includes(index)}">
      <span class="item-text">${task}</span>${tick}
    </button>`).join("");
}

// O'zgarishdan keyin ekranni yangilaydi va 100% ga yetganda nishonlaydi.
function commitDay(change) {
  refreshDate();
  const before = score();
  change();
  renderToday();
  renderProgress();
  renderWeeklyInsights();
  updateBadges();
  if (window.onDayCommit) window.onDayCommit(); // play.js
  if (before < 1 && score() >= 1) {
    haptic("success");
    const stage = document.querySelector(".plate-stage");
    stage.classList.remove("done");
    void stage.offsetWidth;
    stage.classList.add("done");
    celebrateProgress();
    toast("Bugungi daraxt gulladi. Barakalla!");
  }
}

function toggleHabit(id) {
  haptic("light");
  commitDay(() => { day[id] = !day[id]; saveDay(); });
  if (day[id]) {
    const done = countHabits(day);
    $("coach-status").textContent = done === HABITS.length ? "Mehr siz bilan faxrlanadi!" : "Mehr sizni qo'llab-quvvatlaydi";
    toast(done === HABITS.length ? "VAAAY! Bugun barcha odatlaringiz bajarildi! Siz haqiqiy qahramonsiz!" : "Voy, ajoyib! Yana bir kichik maqsad bajarildi!");
  }
}

function changeWater(amount) {
  haptic("light");
  commitDay(() => {
    water = Math.max(0, water + amount);
    save(`${dayKey(today)}-water`, String(water));
  });
}

/* ---------- Mashqlar ---------- */

const programSeconds = (program) => program.steps.reduce((sum, step) => sum + step.seconds, 0);
const formatDuration = (seconds) => (seconds < 60 ? `${seconds} soniya` : `${Math.round(seconds / 60)} daqiqa`);

function buildPractice() {
  $("program-list").innerHTML = PROGRAMS.map((program) => `
    <button class="program" type="button" data-program="${program.id}" style="--tone:var(--${program.tone}-deep)">
      <span class="icon">${icon(program.icon)}</span>
      <span><strong>${program.name}</strong><small>${program.hint}</small></span>
      <time>${formatDuration(programSeconds(program))}</time>
    </button>`).join("");
  $("topic-list").innerHTML = TOPICS.map((topic, index) => `
    <button class="item" type="button" data-topic="${index}" style="--tone:var(--${topic.tone})">
      <span class="icon">${icon(topic.icon)}</span>
      <span class="item-text"><strong>${topic.name}</strong><small>${topic.hint}</small></span>${chevron}
    </button>`).join("");
}

let sheetProgram = null;
function openTopic(topic) {
  haptic("select");
  sheetProgram = PROGRAMS.find((program) => program.id === topic.program) || null;
  $("sheet-title").textContent = topic.name;
  $("sheet-text").textContent = topic.text;
  $("sheet-steps").innerHTML = topic.steps.map((step) => `<li>${step}</li>`).join("");
  $("sheet-action").hidden = !sheetProgram;
  if (sheetProgram) $("sheet-action").textContent = `${sheetProgram.name}ni boshlash`;
  $("topic-sheet").showModal();
  updateBackButton();
}

let session = null;
function startSession(program) {
  haptic("medium");
  session = { program, elapsed: 0, last: performance.now(), paused: false, step: -1, frame: 0 };
  $("session-name").textContent = program.name;
  $("session-plate").innerHTML = Plate.full({}, 0, 0);
  $("session-plate").style.transform = "";
  $("session-pause").textContent = "Pauza";
  $("session").showModal();
  updateBackButton();
  session.frame = requestAnimationFrame(tickSession);
}

function tickSession(now) {
  if (!session) return;
  if (!session.paused) session.elapsed += Math.max(0, now - session.last) / 1000;
  session.last = now;
  const { program, elapsed } = session;
  const total = programSeconds(program);
  if (elapsed >= total) { finishSession(); return; }

  let index = 0;
  let start = 0;
  while (elapsed >= start + program.steps[index].seconds) {
    start += program.steps[index].seconds;
    index += 1;
  }
  const step = program.steps[index];
  if (index !== session.step) {
    if (session.step !== -1) haptic("medium");
    session.step = index;
    $("session-step").textContent = step.text;
    $("session-sub").textContent = step.sub;
    if (step.scale) {
      $("session-plate").style.transitionDuration = `${step.seconds}s`;
      $("session-plate").style.transform = `scale(${step.scale})`;
    }
  }
  $("session-seconds").textContent = Math.ceil(start + step.seconds - elapsed);
  $("session-bar").style.transform = `scaleX(${elapsed / total})`;
  const share = elapsed / total;
  const painted = Object.fromEntries(HABITS.map((habit, i) => [habit.id, share >= (i + 1) / 5]));
  Plate.update($("session-plate"), painted, share, share);
  session.frame = requestAnimationFrame(tickSession);
}

function endSession() {
  if (session) cancelAnimationFrame(session.frame);
  session = null;
  if ($("session").open) $("session").close();
  updateBackButton();
}

function finishSession() {
  const { program } = session;
  endSession();
  haptic("success");
  const habit = HABITS.find((item) => item.id === program.habit);
  toast(`Barakalla! «${habit.name}» belgilandi.`);
  if (!day[habit.id]) commitDay(() => { day[habit.id] = true; saveDay(); });
}

/* ---------- Natija ---------- */

function renderProgress() {
  const monday = shiftDay(today, -((today.getDay() + 6) % 7) - 21);
  const days = Array.from({ length: 28 }, (_, index) => shiftDay(monday, index));
  const past = days.filter((date) => date <= today);
  const counts = past.map((date) => countHabits(readHabits(date)));
  $("stat-streak").textContent = streakLength();
  $("stat-active").textContent = counts.filter(Boolean).length;
  $("stat-total").textContent = counts.reduce((sum, count) => sum + count, 0);

  if (!selectedDay || !past.some((date) => dayKey(date) === selectedDay)) selectedDay = dayKey(today);
  $("calendar").innerHTML = days.map((date) => {
    const future = date > today;
    const habits = future ? {} : readHabits(date);
    const key = dayKey(date);
    return `<button class="day" type="button" data-day="${key}" ${future ? "disabled" : ""}
      aria-pressed="${key === selectedDay}" aria-label="${formatDay(date)}: ${countHabits(habits)} ta odat">${Plate.mini(habits)}</button>`;
  }).join("");

  const date = past.find((item) => dayKey(item) === selectedDay);
  const habits = readHabits(date);
  const names = HABITS.filter((habit) => habits[habit.id]).map((habit) => habit.name);
  const label = selectedDay === dayKey(today) ? "Bugun" : formatDay(date).replace(/^./, (letter) => letter.toUpperCase());
  $("day-detail").innerHTML = `<strong>${label}</strong>
    <p>${names.length ? names.join(", ") : "Odat belgilanmagan"}. Suv: ${readWater(date)} stakan.</p>`;

  const week = Array.from({ length: 7 }, (_, index) => readHabits(shiftDay(today, -index)));
  $("week-habits").innerHTML = HABITS.map((habit) => {
    const count = week.filter((item) => item[habit.id]).length;
    return `<div class="freq" style="--tone:var(--${habit.tone})"><span>${habit.name}</span><b>${count} / 7</b>
      <div class="track"><i style="width:${(count / 7) * 100}%"></i></div></div>`;
  }).join("");
}

/* ---------- Profil ---------- */

const telegramUser = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
const bodyKey = `yaxshi-profile-local-v1-${telegramUser && telegramUser.id ? telegramUser.id : "device"}`;

function renderIdentity() {
  if (!telegramUser) {
    $("profile-username").textContent = insideTelegram ? "" : "Ismingiz ko'rinishi uchun bot ichidan oching";
    return;
  }
  const first = telegramUser.first_name || "";
  const last = telegramUser.last_name || "";
  $("greeting").textContent = first ? `Salom, ${first}!` : "Salom!";
  $("profile-name").textContent = `${first} ${last}`.trim() || "Mening profilim";
  $("profile-username").textContent = telegramUser.username ? `@${telegramUser.username}` : "";
  $("initials").textContent = ([...first][0] || "Y").toUpperCase() + ([...last][0] || "").toUpperCase();
  if (/^https:\/\//.test(telegramUser.photo_url || "")) {
    const photo = $("photo");
    photo.onload = () => { photo.hidden = false; };
    photo.onerror = () => { photo.hidden = true; };
    photo.src = telegramUser.photo_url;
  }
}

function buildBody() {
  $("body-fields").innerHTML = MEASURES.map((item) => `
    <div class="measure">
      <div class="measure-top"><label for="body-${item.id}">${item.label}</label>
        <div class="stepper">
          <button type="button" data-measure="${item.id}" data-step="-1" aria-label="${item.label}: kamaytirish">−</button>
          <output id="out-${item.id}"></output>
          <button type="button" data-measure="${item.id}" data-step="1" aria-label="${item.label}: oshirish">+</button>
        </div>
      </div>
      <input id="body-${item.id}" type="range" min="${item.min}" max="${item.max}" value="${item.value}">
    </div>`).join("");
  const saved = store.json(bodyKey);
  const valid = MEASURES.every((item) => Number.isSafeInteger(saved[item.id]));
  MEASURES.forEach((item) => {
    if (valid) $(`body-${item.id}`).value = saved[item.id];
    updateMeasure(item);
  });
  if (valid) renderBody(readBody());
}

function updateMeasure(item) {
  const input = $(`body-${item.id}`);
  $(`out-${item.id}`).textContent = input.value + item.unit;
  input.style.setProperty("--fill", `${((input.value - item.min) / (item.max - item.min)) * 100}%`);
}

const readBody = () => Object.fromEntries(MEASURES.map((item) => [item.id, Number($(`body-${item.id}`).value)]));

function clearBodyResult() { $("body-result").innerHTML = ""; }

function renderBody({ age, heightCm, weightKg }) {
  const meals = `<dl class="meals">${MEALS.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join("")}</dl>`;
  $("clear-profile").hidden = false;
  if (age < 18) {
    $("body-result").innerHTML = `<div class="result"><h2>18 yoshgacha BMI hisoblanmaydi</h2>
      <p>Bu yoshda o'sish maxsus jadvallar bilan baholanadi. Savolingiz bo'lsa, ota-onangiz yoki pediatr bilan gaplashing. Quyida oddiy taom g'oyalari.</p>${meals}</div>`;
    return;
  }
  const squared = (heightCm / 100) ** 2;
  const bmi = weightKg / squared;
  const number = (value) => value.toFixed(1).replace(".", ",");
  let title = "Me'yor oralig'i";
  let advice = "Odatlaringizni shu maromda davom ettiring.";
  if (bmi < 18.5) {
    title = "Me'yordan past";
    advice = "Vazningiz xavotirga solsa, shifokor bilan gaplashing.";
  } else if (bmi >= 25) {
    title = bmi < 30 ? "Me'yordan yuqori" : "Semizlik oralig'i";
    advice = "Keskin parhez tavsiya qilmaymiz. Shaxsiy reja uchun shifokorga murojaat qiling.";
  }
  const position = Math.min(Math.max((bmi - 15) / 25, 0.01), 0.99) * 100;
  $("body-result").innerHTML = `<div class="result">
    <div class="bmi">${number(bmi)} <small>BMI</small></div>
    <div class="scale" aria-hidden="true"><i style="flex:3.5;background:var(--sleep)"></i><i style="flex:6.5;background:var(--water)"></i><i style="flex:5;background:var(--food)"></i><i style="flex:10;background:var(--move)"></i><b style="left:${position}%"></b></div>
    <h2>${title}</h2>
    <p>${advice} Bo'yingizga mos hisobiy vazn: ${number(18.5 * squared)}–${number(24.9 * squared)} kg. BMI mushak massasini hisobga olmaydi, homiladorlikda qo'llanmaydi.</p>${meals}</div>`;
}

function renderSettings() {
  $("reminder-enabled").checked = settings.reminderEnabled;
  $("reminder-time").value = settings.reminderTime;
}

function saveReminder() {
  const time = $("reminder-time").value;
  if (!time) { toast("Eslatma vaqtini tanlang."); return; }
  settings.reminderEnabled = $("reminder-enabled").checked;
  settings.reminderTime = time;
  saveSettings();
  haptic("medium");
  const offset = -new Date().getTimezoneOffset();
  if (insideTelegram && botUsername && versionAtLeast("6.1")) {
    tg.openTelegramLink(`https://t.me/${botUsername}?start=rem_${time.replace(":", "")}_${offset}_${Number(settings.reminderEnabled)}`);
    toast("Botda START tugmasini bosing.");
  } else if (insideTelegram && !tg.initData) {
    // Eski klaviatura tugmasidan ochilganda sendData ishlaydi.
    cloudQueue.then(() => tg.sendData(JSON.stringify({
      type: "daily-reminder", enabled: settings.reminderEnabled, time, utcOffsetMinutes: offset,
    })));
  } else {
    toast("Eslatmani yoqish uchun botga /eslatma deb yozing.");
  }
}

/* ---------- Mavzu, bo'limlar, orqaga tugmasi ---------- */

function applyTheme() {
  const choice = ["light", "dark"].includes(store.get(THEME_KEY)) ? store.get(THEME_KEY) : "auto";
  const systemDark = insideTelegram
    ? tg.colorScheme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = choice === "auto" ? (systemDark ? "dark" : "light") : choice;
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === choice));
  });
  paintTelegramChrome();
}

let currentTab = "today";
function paintTelegramChrome() {
  const styles = getComputedStyle(document.documentElement);
  const color = (name) => styles.getPropertyValue(name).trim();
  const header = color(currentTab === "today" ? "--cobalt" : "--bg");
  document.querySelector('meta[name="theme-color"]').content = header;
  if (versionAtLeast("6.9")) tg.setHeaderColor(header);
  if (versionAtLeast("6.1")) tg.setBackgroundColor(color("--bg"));
  if (versionAtLeast("7.10")) tg.setBottomBarColor(color("--surface"));
}

function openTab(name) {
  if (name !== currentTab) haptic("select");
  currentTab = name;
  document.querySelectorAll("[data-view]").forEach((view) => { view.hidden = view.dataset.view !== name; });
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    if (tab.dataset.tab === name) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
  document.body.classList.remove("nav-open");
  const menuButton = $("mobile-menu-toggle");
  if (menuButton) menuButton.setAttribute("aria-expanded", "false");
  const scrim = $("nav-scrim");
  if (scrim) scrim.hidden = true;
  if (name === "calendar") renderCalendarPage();
  if (name === "goals") renderCustomGoals();
  if (name === "goals") renderChallenge();
  if (name === "achievements") renderAchievements();
  if (name === "mood") renderMoodPage();
  if (name === "garden") window.renderGarden(); // garden.js
  paintTelegramChrome();
  updateBackButton();
  if (window.onTabOpen) window.onTabOpen(name); // motion.js
}

function updateBackButton() {
  if (!versionAtLeast("6.1")) return;
  if (document.querySelector("dialog[open]") || document.body.classList.contains("nav-open") || currentTab !== "today") tg.BackButton.show();
  else tg.BackButton.hide();
}

function goBack() {
  if ($("session").open) endSession();
  else if (document.querySelector("dialog[open]")) document.querySelector("dialog[open]").close();
  else if (document.body.classList.contains("nav-open")) $("nav-scrim").click();
  else openTab("today");
}

function refreshDate() {
  const now = new Date();
  if (dayKey(now) === dayKey(today)) return;
  today = now;
  selectedDay = null;
  loadState();
  renderAll();
}

function renderAll() {
  renderToday();
  renderPlan();
  renderProgress();
  renderSettings();
  if (booted) renderExtras();
  if (window.onAppRender) window.onAppRender(); // play.js
}

let booted = false; // Fayl oxiridagi bo'limlar tayyor bo'lgach true bo'ladi.
function renderExtras() {
  renderMoodPage();
  paintSleep();
  renderWeeklyInsights();
  renderCustomGoals();
  renderChallenge();
  renderAchievements();
  if (currentTab === "calendar") renderCalendarPage();
}

/* ---------- Tugmalar ---------- */

// Ro'yxatlar qayta chizilgani uchun bosishlar bitta joyda ushlanadi.
const actions = {
  habit: (value) => toggleHabit(value),
  plateHabit: (value) => { if (!session) toggleHabit(value); },
  tab: (value) => openTab(value),
  topic: (value) => openTopic(TOPICS[value]),
  program: (value) => startSession(PROGRAMS.find((program) => program.id === value)),
  goal: (value) => {
    haptic("select");
    commitDay(() => {
      settings.waterGoal = Math.min(15, Math.max(1, settings.waterGoal + Number(value)));
      saveSettings();
    });
  },
  focus: (value) => { haptic("select"); settings.focus = value; saveSettings(); renderPlan(); },
  task: (value) => {
    haptic("light");
    refreshDate();
    const index = Number(value);
    const plan = day.plan || {};
    const done = plan[settings.focus] || [];
    plan[settings.focus] = done.includes(index) ? done.filter((item) => item !== index) : [...done, index];
    day.plan = plan;
    saveDay();
    renderPlan();
    document.querySelector(`[data-task="${index}"]`).focus({ preventScroll: true });
  },
  day: (value) => {
    haptic("select");
    selectedDay = value;
    renderProgress();
    document.querySelector(`[data-day="${value}"]`).focus({ preventScroll: true });
  },
  measure: (value, element) => {
    haptic("select");
    const item = MEASURES.find((measure) => measure.id === value);
    const input = $(`body-${value}`);
    input.value = Number(input.value) + Number(element.dataset.step);
    updateMeasure(item);
    clearBodyResult();
  },
  themeChoice: (value) => { haptic("select"); store.set(THEME_KEY, value); if (window.smoothChange) window.smoothChange(applyTheme); else applyTheme(); },
};
const attribute = (name) => `data-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
const actionSelector = Object.keys(actions)
  .map((name) => (name === "plateHabit" ? "#plate .motif" : `button[${attribute(name)}]`)).join(",");

document.addEventListener("click", (event) => {
  const element = event.target.closest(actionSelector);
  if (!element) return;
  const name = Object.keys(actions).find((key) => element.hasAttribute(attribute(key)));
  actions[name](element.dataset[name], element);
});

document.querySelector(".plate-stage").addEventListener("animationend", (event) => {
  if (event.animationName === "plate-spin") event.currentTarget.classList.remove("done");
});
$("streak-chip").addEventListener("click", () => openTab("progress"));
$("water-add").addEventListener("click", () => changeWater(1));
$("water-undo").addEventListener("click", () => changeWater(-1));
$("next-tip").addEventListener("click", () => {
  haptic("select");
  tipIndex = (tipIndex + 1) % TIPS.length;
  $("daily-tip").textContent = TIPS[tipIndex];
});

$("sheet-close").addEventListener("click", () => $("topic-sheet").close());
$("sheet-action").addEventListener("click", () => { $("topic-sheet").close(); startSession(sheetProgram); });
$("topic-sheet").addEventListener("click", (event) => { if (event.target === $("topic-sheet")) $("topic-sheet").close(); });
["topic-sheet", "coach-dialog", "mehr-game-dialog"].forEach((id) => $(id).addEventListener("close", updateBackButton));
$("session").addEventListener("close", () => { if (session) endSession(); });
$("session-stop").addEventListener("click", endSession);
$("session-pause").addEventListener("click", () => {
  session.paused = !session.paused;
  $("session-pause").textContent = session.paused ? "Davom etish" : "Pauza";
});

MEASURES.forEach((item) => {
  $("body-fields").addEventListener("input", (event) => {
    if (event.target.id !== `body-${item.id}`) return;
    updateMeasure(item);
    clearBodyResult();
  });
});
$("body-form").addEventListener("submit", (event) => {
  event.preventDefault();
  haptic("medium");
  const profile = readBody();
  const saved = store.set(bodyKey, JSON.stringify(profile));
  renderBody(profile);
  toast(saved ? "Natija shu qurilmada saqlandi." : "Hisoblandi, lekin qurilmaga saqlanmadi.");
  $("body-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
});
$("clear-profile").addEventListener("click", () => {
  store.remove(bodyKey);
  clearBodyResult();
  $("clear-profile").hidden = true;
  toast("Tana ma'lumotlari o'chirildi.");
});
$("save-reminder").addEventListener("click", saveReminder);
$("share").addEventListener("click", () => {
  const text = "Sog'lom odatlarni birga boshlaymizmi?";
  tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${botUsername}`)}&text=${encodeURIComponent(text)}`);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) { refreshDate(); return; }
  if (session) { session.paused = true; $("session-pause").textContent = "Davom etish"; }
});

// Ilova yarim tunda ochiq qolsa ham kun o'zi almashadi.
window.setInterval(refreshDate, 30000);

/* ---------- Ishga tushirish ---------- */

loadState();
buildToday();
buildPractice();
buildBody();
renderIdentity();
renderAll();
tipIndex = today.getDate() % TIPS.length;
$("daily-tip").textContent = TIPS[tipIndex];
$("share").hidden = !(insideTelegram && botUsername && versionAtLeast("6.1"));
applyTheme();
openTab("today");

if (insideTelegram) {
  tg.ready();
  tg.expand();
  if (versionAtLeast("7.7")) tg.disableVerticalSwipes();
  tg.onEvent("themeChanged", applyTheme);
  if (versionAtLeast("6.1")) tg.BackButton.onClick(goBack);
}

/* Mehr demo companion: honest local guidance until an AI service is configured. */
// So'z boshidan qidiradi: "ozish" so'zi "yozish" ichidan topilmaydi.
const words = (...list) => new RegExp(`(?:^|[^a-z'])(?:${list.join("|")})`);
// Telefon klaviaturalaridagi har xil apostroflarni bitta ko'rinishga keltiradi.
const normalizeText = (text) => text.toLowerCase().replace(/[\u02bb\u02bc\u2018\u2019\u201b`\u00b4]/g, "'").replace(/\s+/g, " ");

const CRISIS = new RegExp([
  "o'?zimni o'?ldir", "o'?z ?jonim", "jonimga qasd", "joniga qasd", "jonimga suiqasd", "yashagim kelma", "yashashni (?:xohla|ista)ma",
  "o'?lgim kel", "o'?lishni (?:xohla|ista)(?!ma)", "o'?lib ketsam", "o'?zimga zarar", "suitsid", "suicid",
  "ўзимни ўлдир", "жонимга қасд", "яшагим келма", "ўлгим кел", "суицид", "покончить с собой", "не хочу жить", "хочу умереть", "убить себя",
].join("|"));
const EMERGENCY = new RegExp([
  "ko'?k(?:rak|rag|si).{0,25}(?:og'?ri|sanch|siq|qis|achish)", "yura(?:k|g).{0,20}(?:og'?ri|sanch|siq|to'?xta)",
  "nafas.{0,15}(?:ololma|olma(?:y|p)|yetma|qis|siq|olish qiyin)", "bo'?g'?il(?:ib|yap)", "hush(?:im|i|dan|siz)", "behush",
  "qon ket", "(?:kuchli|qattiq|chidab bo'?lma\\S*) og'?ri", "tez yordam", "zaharlan", "dori.{0,20}ko'?p ich", "ko'?p dori ich",
  "кўкра.{0,25}оғри", "нафас.{0,15}(?:ололма|етма|қис)", "ҳуш", "боль в груди", "не могу дышать", "скорую",
].join("|"));

const coachReplies = [
  [CRISIS, () => `Buni yozganingiz yaxshi bo'ldi. Hozir sizga juda og'ir ekani bilinib turibdi, va bunda yolg'iz qolmasligingiz kerak.\n\nMen oddiy dasturman, bunday paytda jonli odam kerak. Iltimos, hoziroq ishongan odamingizga qo'ng'iroq qiling yoki yoniga boring va shu gapni unga ham ayting.\n\nO'zingizga zarar yetkazib qo'yishingiz mumkin bo'lsa, hoziroq 103 ga (tez yordam) qo'ng'iroq qiling.`],
  [EMERGENCY, () => `Bu alomat jiddiy bo'lishi mumkin. Hoziroq 103 ga (tez yordam) qo'ng'iroq qiling va yoningizdagi odamga ayting. Mashqni to'xtating, yolg'iz qolmang. Men tashxis qo'ya olmayman.`],
  [words("bosh(?:im)? og'?ri", "isitma", "kasal", "dori", "tashxis", "shifokor", "og'?ri"), (text) => (/bosh(?:im)? og'?ri/.test(text)
    ? "Voy, bosh og'rig'i yoqimsiz narsa. Suv iching, ekrandan uzoqlashing va qorong'iroq joyda 15 daqiqa dam oling, och bo'lsangiz ovqatlaning.\n\nOg'riq to'satdan juda kuchli boshlansa, isitma, bo'yin qotishi, ko'rish yoki gapirish buzilishi bo'lsa, darrov 103 ga qo'ng'iroq qiling. Tez-tez takrorlansa, shifokorga ko'rining."
    : "Tezroq yengillashishingizni tilayman. Men tashxis qo'ya olmayman va dori aytmayman, buni shifokor qilgani to'g'ri. Hozir dam oling, suv iching, o'zingizni zo'riqtirmang. Kuchaysa, bir-ikki kunda o'tmasa yoki sizni xavotirga solsa, shifokorga boring; ahvol og'ir bo'lsa, 103.")],
  [words("vazn", "ozish", "ozmoq", "ozay", "ozsam", "ozib", "kaloriya", "semir", "parhez", "dieta"), () => `Keskin parhez yoki och qolishni tavsiya qilmayman. Muntazam ovqatlanish, yoqimli harakat va yetarli dam olishdan boshlang. Agar 18 yoshga to'lmagan bo'lsangiz, vazn bo'yicha rejani shifokor yoki ota-ona/vasiy bilan muhokama qiling.`],
  [words("nafas"), () => `Tinchlanish uchun: 4 soniya burundan nafas oling, 6 soniya sekin chiqaring. Olti marta takrorlang. Mashqlar bo'limida «Sokin nafas» taymeri bor. Boshingiz aylansa, to'xtating.`],
  [words("suv", "chanqa", "suyuqlik"), () => `Bugun ${water} stakan ichgansiz, maqsadingiz ${settings.waterGoal}. Birdan ko'p ichmang: bitta stakan hozir, keyingisi ovqat bilan. Chanqoqqa quloq soling; shifokor suyuqlikni cheklagan bo'lsa, ko'rsatmasiga amal qiling.\n\nSuv eslatmasini botda yoqish mumkin: /eslatma`],
  [words("mashq", "sport", "harakat", "yurish", "yugur", "cho'?zil", "trenirov"), () => `Bugungi yengil reja:\n• 1 daqiqa sokin nafas\n• 2 daqiqa yengil cho'zilish\n• Imkon bo'lsa, 10 daqiqa piyoda yurish\nMashqlar bo'limidan taymer bilan boshlang. Og'riq yoki bosh aylanishi bo'lsa, to'xtang. Uyda mashq qilmoqchimisiz?`],
  [words("uyqu", "uxla", "dam ol", "charch", "stress", "tinchlan", "siqil", "asabiy"), () => `Bugun dam olish uchun: 10 daqiqa ekrandan tanaffus qiling, yelkalarni bo'shashtiring, sokin nafas mashqini boshlang va yotish vaqtini odatdagidek saqlang. Uyqu muammosi uzoq davom etsa, mutaxassis bilan gaplashing.`],
  [words("ovqat", "taom", "nonushta", "tushlik", "kechki", "yey", "yesam", "menyu", "retsept", "meva", "sabzavot"), () => `Muvozanatli taomga sabzavot yoki meva, oqsil manbai (tuxum, loviya, qatiq yoki go'sht) va sizga mos to'yimli garnir qo'shing. Allergiya yoki cheklovlarni hisobga oling. Qaysi ovqatga g'oya kerak?`],
  [words("ertalab", "kun tartib", "vaqtim yo'?q", "bandman", "juda band"), () => `Band kun uchun yengil tartib: uyg'ongach suv iching, ovqatda sabzavot yoki oqsil qo'shing, kun davomida 5 daqiqa cho'ziling va yotishdan oldin ekrandan tanaffus qiling. Hammasi shart emas — bittasidan boshlang. Sizga qaysi payt qulay?`],
  [words("odat", "reja", "maqsad", "boshla", "unut", "natija"), () => `Bugun ${countHabits(day)}/${HABITS.length} odat belgilangan. ${countHabits(day) === HABITS.length ? "Barakalla, hammasi bajarilgan! Endi bemalol dam oling." : "Hammasini birdan qilish shart emas: hozir 5 daqiqada bajariladigan bitta ishni tanlang — suv ichish, cho'zilish yoki dam olish. Keyin Bugun bo'limida belgilang."}`],
  [words("salom", "assalom"), () => `Va alaykum salom! Men Mehrman. Ovqatlanish, suv, uyqu, harakat va foydali odatlar bo'yicha yordam beraman. Bugun nimani yaxshilashni xohlaysiz?`],
  [words("rahmat", "raxmat"), () => `Arzimaydi! Yana savolingiz bo'lsa, yozavering.`],
  [words("kimsan", "kimsiz", "sen kim", "siz kim", "yordam", "nima qila ol"), () => `Men Mehrman — o'rmon ruhi va sog'lom odatlar yordamchisi. «2 stakan suv ichdim» yoki «nafas mashqini boshla» desangiz, o'zim bajaraman. Umumiy maslahat beraman va yengil mashqlarni tavsiya qilaman, tashxis qo'ymayman. Suv, ovqat, uyqu yoki harakatdan boshlaymizmi?`],
];
function coachReply(text) {
  const clean = toLatin(normalizeText(text)); // brain.js: kirill yozuvi ham tushuniladi
  const raw = normalizeText(text);
  window.mehrChips = [];
  const urgent = coachReplies.slice(0, 2).find(([pattern]) => pattern.test(raw) || pattern.test(clean));
  if (urgent) return urgent[1](clean);
  const acted = window.mehrAction(clean); // mehr.js
  if (acted) return acted;
  const medical = !/kasal bo'?lma(?:slik|y)|oldini ol/.test(clean) && coachReplies.slice(2, 4).find(([pattern]) => pattern.test(clean));
  if (medical) return medical[1](clean);
  const thought = window.mehrThink(text); // brain.js
  if (thought) return thought;
  const match = coachReplies.slice(4).find(([pattern]) => pattern.test(clean));
  return match ? match[1](clean) : window.mehrLost(text);
}
const coachHistory = [];
function saveCoachChat() { try { store.set(COACH_CHAT_KEY, JSON.stringify(coachHistory.slice(-30))); } catch { /* Private browsing or full storage: chat remains usable for this visit. */ } }
function addCoachMessage(text, role) { const node = document.createElement("div"); node.className = `coach-message ${role}`; node.textContent = text; node.setAttribute("role", "article"); $("coach-messages").append(node); node.scrollIntoView({block:"nearest"}); }
try { const savedChat = JSON.parse(store.get(COACH_CHAT_KEY) || "[]"); if (Array.isArray(savedChat)) savedChat.slice(-30).forEach((entry) => { if (entry && typeof entry.text === "string" && ["user", "assistant"].includes(entry.role)) { coachHistory.push(entry); addCoachMessage(entry.text, entry.role); } }); } catch { /* Ignore damaged or unavailable local chat storage. */ }
function paintPrompts(list) {
  const box = $("coach-prompts");
  box.replaceChildren(...list.map((text) => { const button = document.createElement("button"); button.type = "button"; button.dataset.coachPrompt = text; button.textContent = text; return button; }));
  box.scrollLeft = 0;
}
const FIRST_PROMPTS = ["Salom, qalaysan?", "Charchadim", "Bugun nima qilay?", "Uxlolmayapman", "Nima yesam bo'ladi?", "1 stakan suv ichdim", "Qiziq fakt ayt", "Nimalar qila olasan?"];
paintPrompts(FIRST_PROMPTS);
if (!coachHistory.length) addCoachMessage("Salom! Men Mehrman. Kayfiyat, uyqu, ovqat, sport yoki shunchaki kun haqida gaplashamiz. Bugun qalaysiz?", "assistant");
$("coach-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("coach-input");
  const text = input.value.trim();
  if (!text) return;
  addCoachMessage(text, "user");
  coachHistory.push({ role: "user", text });
  input.value = "";
  saveCoachChat();
  $("coach-status").textContent = "Yozyapti...";
  const typing = document.createElement("div");
  typing.className = "coach-typing";
  typing.setAttribute("aria-hidden", "true");
  typing.innerHTML = "<i></i><i></i><i></i>";
  $("coach-messages").append(typing);
  typing.scrollIntoView({ block: "nearest" });
  // Uzunroq xabarga biroz ko'proq "o'ylaydi", lekin hech qachon uzoq kuttirmaydi.
  window.setTimeout(() => {
    const answer = coachReply(text);
    typing.remove();
    addCoachMessage(answer, "assistant");
    coachHistory.push({ role: "assistant", text: answer });
    saveCoachChat();
    paintPrompts(window.mehrChips.length ? window.mehrChips : FIRST_PROMPTS);
    $("coach-status").textContent = "Sizni tinglayapman";
  }, 550 + Math.min(700, text.length * 12));
});
$("coach-prompts").addEventListener("click", (event) => { const button = event.target.closest("[data-coach-prompt]"); if (!button) return; $("coach-input").value = button.dataset.coachPrompt; $("coach-form").requestSubmit(); });
function openMehrChat() { const dialog = $("coach-dialog"); if (!dialog.open) dialog.showModal(); $("coach-messages").scrollTo({ top: 1e6, behavior: "instant" }); updateBackButton(); const world = $("mehr-world"); world.classList.remove("sleepy"); world.classList.add("excited"); $("world-speech").textContent = "Voy, gaplashamizmi? Men tayyorman!"; window.setTimeout(() => $("coach-input").focus(), 220); }
document.querySelector("[data-coach-open]")?.addEventListener("click", openMehrChat);
$("mehr-character").addEventListener("click", openMehrChat);
$("coach-close").addEventListener("click", () => $("coach-dialog").close());
$("coach-dialog").addEventListener("click", (event) => { if (event.target === $("coach-dialog")) $("coach-dialog").close(); });
$("coach-dialog").addEventListener("close", () => { $("mehr-world").classList.remove("excited", "listening"); $("mehr-world").classList.add("happy"); $("world-speech").textContent = "Yana ko'rishguncha! O'zingga g'amxo'rlik qil!"; window.setTimeout(() => $("mehr-world").classList.remove("happy"), 900); });
const MEHR_ENERGY_KEY = "sh-mehr-energy-v1";
let mehrEnergy = 40;
try { mehrEnergy = Math.min(100, Math.max(0, Number(store.get(MEHR_ENERGY_KEY) || 40))); } catch {}
function paintMehrEnergy() { $("mehr-energy-fill").style.width = mehrEnergy + "%"; $("mehr-energy-label").textContent = mehrEnergy + "%"; $("mehr-mood").textContent = mehrEnergy < 20 ? "Kayfiyati: biroz uyqusi keldi" : mehrEnergy > 79 ? "Kayfiyati: juda quvnoq" : "Kayfiyati: quvnoq"; if (mehrEnergy < 20) $("mehr-world").classList.add("sleepy"); else $("mehr-world").classList.remove("sleepy"); }
paintMehrEnergy();
$("mehr-feed").addEventListener("click", () => { mehrEnergy = Math.min(100, mehrEnergy + 12); try { store.set(MEHR_ENERGY_KEY, String(mehrEnergy)); } catch {} paintMehrEnergy(); $("mehr-world").classList.remove("sleepy"); $("mehr-world").classList.add("excited"); $("world-speech").textContent = "Rahmat! Energiya kristalli juda mazali ekan!"; toast("Mehrga energiya berdingiz!"); window.setTimeout(() => $("mehr-world").classList.remove("excited"), 1100); });
$("mehr-play").addEventListener("click", openMehrGame);
document.querySelector(".mehr-character").addEventListener("pointermove", (event) => { const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width; const offset = (x - .5) * 3; document.querySelector(".eye-left").style.transform = "translateX(" + offset + "px)"; document.querySelector(".eye-right").style.transform = "translateX(" + offset + "px)"; });
const launchedByLink = /[?&](?:tab|done)=/.test(window.location.search); // kirish sahnasi: start.js

/* Daily mood check-in: separate local record, never overwrites habit data. */
const moodNames = { great:"Ajoyib", good:"Yaxshi", okay:"Tinch", tired:"Charchadim", stressed:"Siqildim" };
const moodResponses = { great:"Quvonchingizni qadrlang! Shu energiyani yoqimli kichik harakatga sarflang.", good:"Yaxshi kayfiyat — o'zingizga foydali bitta odatni davom ettirish uchun ajoyib payt.", okay:"Tinch holat ham yaxshi. Bugun shoshilmay, bitta kichik qadam yetarli.", tired:"Charchoqni sezganingiz yaxshi. Suv ichib, qisqa tanaffus qiling; o'zingizni majburlamang.", stressed:"Hechqisi yo'q. Yelkalarni bo'shashtirib, 1 daqiqa sekin nafas oling. Hozir hammasini hal qilish shart emas." };
const moodKey = () => `sh-mood-${dayKey(today)}`;
const MOOD_HINT = $("mood-response").textContent;
function renderMood() { const mood = store.get(moodKey()); document.querySelectorAll("[data-mood]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mood === mood))); $("mood-saved").textContent = mood ? "Bugun qayd qilindi" : "Ixtiyoriy"; $("mood-response").textContent = moodResponses[mood] || MOOD_HINT; }
document.querySelectorAll("[data-mood]").forEach((button) => button.addEventListener("click", () => { refreshDate(); save(moodKey(), button.dataset.mood); renderMoodPage(); toast(moodResponses[button.dataset.mood]); $("coach-status").textContent = "Mehr sizni qo'llab-quvvatlaydi"; }));
renderMood();

/* Focus timer with explicit focus/break modes. */
let focusDuration = 25 * 60, focusRemaining = focusDuration, focusRunning = false, focusInterval = null;
const focusCircumference = 2 * Math.PI * 52;
$("focus-progress").style.strokeDasharray = String(focusCircumference);
function paintFocus() { const minutes = Math.floor(focusRemaining / 60); const seconds = focusRemaining % 60; $("focus-time").textContent = `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`; $("focus-progress").style.strokeDashoffset = String(focusCircumference * (1 - focusRemaining / focusDuration)); $("focus-toggle").textContent = focusRunning ? "Pauza" : "Boshlash"; }
function stopFocus() { focusRunning = false; clearInterval(focusInterval); focusInterval = null; paintFocus(); }
let focusEndsAt = 0;
// Vaqt soat bo'yicha hisoblanadi: ilova fonda turganda ham adashmaydi.
$("focus-toggle").addEventListener("click", () => { if (focusRunning) { stopFocus(); return; } focusRunning = true; focusEndsAt = Date.now() + focusRemaining * 1000; paintFocus(); focusInterval = window.setInterval(() => { focusRemaining = Math.max(0, Math.ceil((focusEndsAt - Date.now()) / 1000)); if (focusRemaining <= 0) { focusRemaining = focusDuration; stopFocus(); toast($("focus-mode").dataset.break === "true" ? "Tanaffus tugadi — ishga qaytishga tayyormisiz?" : "Fokus sessiyasi tugadi! 5 daqiqa dam oling."); if (navigator.vibrate) navigator.vibrate([100,60,100]); } paintFocus(); },500); });
$("focus-reset").addEventListener("click", () => { stopFocus(); focusRemaining = focusDuration; paintFocus(); });
$("focus-mode").addEventListener("click", () => { stopFocus(); const isBreak = $("focus-mode").dataset.break !== "true"; $("focus-mode").dataset.break = String(isBreak); focusDuration = isBreak ? 5 * 60 : 25 * 60; focusRemaining = focusDuration; $("focus-tag").textContent = isBreak ? "5 daqiqa" : "25 daqiqa"; $("focus-caption").textContent = isBreak ? "Ko'zingizni dam oldiring, suv iching va yengil cho'ziling." : "Bir vazifani tanlang. Qisqa fokus — yaxshi boshlanish."; paintFocus(); });
paintFocus();

/* Sidebar routes: real local data views and responsive drawer behavior. */
const CUSTOM_GOALS_KEY = "sh-custom-goals-v1";
let calendarPageOffset = 0;
function renderCalendarPage() {
  const end = shiftDay(today, calendarPageOffset * 28);
  const start = shiftDay(end, -27);
  $("calendar-range").textContent = `${start.getDate()} ${MONTHS[start.getMonth()]} — ${end.getDate()} ${MONTHS[end.getMonth()]}`;
  const mondayOffset = (start.getDay() + 6) % 7;
  const cells = Array.from({ length: mondayOffset }, () => '<span class="calendar-blank" aria-hidden="true"></span>');
  for (let i = 0; i < 28; i += 1) {
    const date = shiftDay(start, i);
    const habits = readHabits(date);
    const done = countHabits(habits) + (readWater(date) > 0 ? 1 : 0);
    const todayFlag = dayKey(date) === dayKey(today);
    cells.push(`<button type="button" class="calendar-day ${done ? "has-progress" : ""}" data-calendar-day="${dayKey(date)}" aria-label="${formatDay(date)}: ${done} ta qayd" ${todayFlag ? 'aria-current="date"' : ""}><span>${date.getDate()}</span><i style="--day-progress:${done / 5 * 100}%"></i></button>`);
  }
  $("calendar-view-grid").innerHTML = cells.join("");
  $("calendar-view-detail").textContent = `${formatDay(end)}gacha bo'lgan davr ko'rsatilmoqda. Belgilangan kunlarni tanlab, qaydlaringizni ko'ring.`;
}
$("calendar-prev").addEventListener("click", () => { calendarPageOffset -= 1; renderCalendarPage(); });
$("calendar-next").addEventListener("click", () => { if (calendarPageOffset < 0) calendarPageOffset += 1; renderCalendarPage(); });
$("calendar-view-grid").addEventListener("click", (event) => { const button = event.target.closest("[data-calendar-day]"); if (!button) return; const selectedDate = new Date(button.dataset.calendarDay.replace("yaxshi-odat-", "").replace(/-/g, "/")); const habits = readHabits(selectedDate); const names = HABITS.filter((habit) => habits[habit.id]).map((habit) => habit.name); const glasses = readWater(selectedDate); $("calendar-view-detail").textContent = `${formatDay(selectedDate)}: ${names.length ? names.join(", ") : "odatlar belgilanmagan"}; suv: ${glasses} stakan.`; });
function readCustomGoals() { try { const data = JSON.parse(store.get(CUSTOM_GOALS_KEY) || "[]"); return Array.isArray(data) ? data.filter((item) => item && typeof item.id === "string" && typeof item.name === "string") : []; } catch { return []; } }
const MAX_GOALS = 20;
const goalsDoneKey = () => `sh-goals-done-${dayKey(today)}`;
function readGoalsDone() {
  const raw = store.get(goalsDoneKey());
  if (raw) { try { const list = JSON.parse(raw); if (Array.isArray(list)) return list; } catch { /* buzilgan yozuv */ } }
  // Oldingi versiyada har bir maqsad alohida kalitda turardi.
  return readCustomGoals().map((goal) => goal.id).filter((id) => store.get(`sh-goal-${dayKey(today)}-${id}`) === "1");
}
function renderCustomGoals() { const goals = readCustomGoals(); const doneIds = readGoalsDone(); const complete = goals.filter((goal) => doneIds.includes(goal.id)).length; $("goal-count").textContent = `${complete} / ${goals.length}`; $("custom-goals").innerHTML = goals.length ? goals.map((goal) => `<div class="custom-goal-row"><button type="button" data-goal-toggle="${escapeText(goal.id)}" aria-pressed="${doneIds.includes(goal.id)}"><span class="goal-check">${Art("check")}</span><span>${escapeText(goal.name)}</span></button><button class="goal-delete" type="button" data-goal-delete="${escapeText(goal.id)}" aria-label="Maqsadni o'chirish">×</button></div>`).join("") : '<div class="empty-state">Hali maqsad qo\'shilmadi. O\'zingiz uchun kichik va aniq qadam tanlang.</div>'; }
function escapeText(value) { const node = document.createElement("span"); node.textContent = value; return node.innerHTML.replace(/"/g, "&quot;"); }
function addCustomGoal(name) { const clean = name.trim(); if (!clean) return; const goals = readCustomGoals(); if (goals.some((goal) => goal.name.toLocaleLowerCase("uz") === clean.toLocaleLowerCase("uz"))) { toast("Bu maqsad ro'yxatingizda bor."); return; } if (goals.length >= MAX_GOALS) { toast(`Ko'pi bilan ${MAX_GOALS} ta maqsad qo'shish mumkin.`); return; } goals.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2), name: clean }); save(CUSTOM_GOALS_KEY, JSON.stringify(goals)); updateBadges(); renderCustomGoals(); toast("Maqsad qo'shildi!"); }
$("goal-form").addEventListener("submit", (event) => { event.preventDefault(); const input = $("goal-input"); addCustomGoal(input.value); input.value = ""; });
document.querySelectorAll("[data-goal-template]").forEach((button) => button.addEventListener("click", () => addCustomGoal(button.dataset.goalTemplate)));
$("custom-goals").addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-goal-toggle]");
  const remove = event.target.closest("[data-goal-delete]");
  if (toggle) {
    refreshDate();
    const id = toggle.dataset.goalToggle;
    const done = readGoalsDone();
    const next = !done.includes(id);
    save(goalsDoneKey(), JSON.stringify(next ? [...done, id] : done.filter((item) => item !== id)));
    renderCustomGoals();
    if (next) toast("Yaxshi! Maqsad bajarildi.");
  }
  if (remove) {
    save(CUSTOM_GOALS_KEY, JSON.stringify(readCustomGoals().filter((goal) => goal.id !== remove.dataset.goalDelete)));
    renderCustomGoals();
  }
});
const badges = [
  { id: "first", name: "Birinchi qadam", desc: "Birinchi odatingizni belgilang", icon: "sprout", ok: () => totals().habits > 0 },
  { id: "three", name: "Uch kunlik marom", desc: "3 kun ketma-ket faol bo'ling", icon: "fire", ok: () => streakLength() >= 3 },
  { id: "water", name: "Suvga e'tibor", desc: "Kunlik suv maqsadiga yeting", icon: "water", ok: () => water >= settings.waterGoal },
  { id: "week", name: "Faol hafta", desc: "7 kunlik odat zanjiri", icon: "calendar", ok: () => streakLength() >= 7 },
  { id: "planner", name: "Reja tuzuvchi", desc: "Shaxsiy maqsad qo'shing", icon: "list", ok: () => readCustomGoals().length > 0 },
  { id: "full", name: "To'liq kun", desc: "4 ta kundalik odatni bajaring", icon: "trophy", ok: () => countHabits(day) === HABITS.length },
];
// Butun davr bo'yicha hisob: ertasi kuni kamayib ketmaydi.
function totals() {
  let habits = 0;
  let glasses = 0;
  store.keys().forEach((key) => {
    if (/^yaxshi-odat-\d+-\d+-\d+$/.test(key)) habits += countHabits(store.json(key));
    else if (/^yaxshi-odat-\d+-\d+-\d+-water$/.test(key)) glasses += Math.max(0, Number(store.get(key)) || 0);
  });
  return { habits, glasses };
}
// Odat 10, stakan 2, to'g'ri javob 5, g'ildirak topshirig'i 15, xotira o'yini kuniga bir marta 10, missiyalar 20 XP.
function xpTotal() {
  const { habits, glasses } = totals();
  let extra = 0;
  store.keys().forEach((key) => {
    if (!/^sh-play-yaxshi-odat-\d+-\d+-\d+$/.test(key)) return;
    const play = store.json(key);
    extra += (Number(play.correct) || 0) * 5 + (play.wheelDone ? 15 : 0) + (play.memory ? 10 : 0) + (play.missions ? 20 : 0);
  });
  return habits * 10 + glasses * 2 + extra;
}
const BADGES_KEY = "sh-badges-v1";
// Bir marta ochilgan nishon ochiqligicha qoladi.
function updateBadges() {
  const earned = store.json(BADGES_KEY);
  const fresh = badges.filter((badge) => !earned[badge.id] && badge.ok());
  if (fresh.length) {
    fresh.forEach((badge) => { earned[badge.id] = dayKey(today).replace("yaxshi-odat-", ""); });
    save(BADGES_KEY, JSON.stringify(earned));
  }
  return earned;
}
function renderAchievements() {
  const earned = updateBadges();
  const { habits } = totals();
  $("achievement-streak").textContent = String(streakLength());
  $("achievement-habits").textContent = String(habits);
  $("achievement-xp").textContent = String(xpTotal());
  $("achievement-grid").innerHTML = badges.map((badge) => `<article class="achievement-card ${earned[badge.id] ? "unlocked" : "locked"}"><span class="achievement-icon">${Art(badge.icon)}</span><strong>${badge.name}</strong><small>${badge.desc}</small><em>${earned[badge.id] ? "Ochildi" : "Davom eting"}</em></article>`).join("");
}
function renderMoodPage() { renderMood(); $("mood-view-response").textContent = $("mood-response").textContent; const days = Array.from({ length: 7 }, (_, index) => shiftDay(today, index - 6)); $("mood-week").innerHTML = days.map((date) => { let mood = ""; try { mood = store.get(`sh-mood-${dayKey(date)}`) || ""; } catch {} const face = mood && document.querySelector(`[data-mood="${CSS.escape(mood)}"] svg`); const symbol = face ? face.outerHTML : ""; return `<div class="mood-day"><span>${["Ya","Du","Se","Ch","Pa","Ju","Sh"][date.getDay()]}</span><i class="mood-mark ${mood ? "has-mood" : ""}" data-face="${escapeText(mood)}">${symbol}</i></div>`; }).join(""); }

$("mobile-menu-toggle").addEventListener("click", () => { const open = !document.body.classList.contains("nav-open"); document.body.classList.toggle("nav-open", open); $("mobile-menu-toggle").setAttribute("aria-expanded", String(open)); $("nav-scrim").hidden = !open; updateBackButton(); });
$("nav-scrim").addEventListener("click", () => { document.body.classList.remove("nav-open"); $("mobile-menu-toggle").setAttribute("aria-expanded", "false"); $("nav-scrim").hidden = true; updateBackButton(); });
document.querySelector("[data-mehr-focus]").addEventListener("click", () => { document.body.classList.remove("nav-open"); $("nav-scrim").hidden = true; $("mobile-menu-toggle").setAttribute("aria-expanded", "false"); $("mehr-world").scrollIntoView({ behavior: "smooth", block: "center" }); openMehrGame(); });
$("demo-tour").addEventListener("click", () => { const steps = [{tab:"today",text:"1/5 · Bugun: odat, suv va uyqu qaydlaringiz."},{tab:"goals",text:"2/5 · Maqsadlar: tayyor g'oyalardan tanlang yoki o'zingiz yozing."},{tab:"mood",text:"3/5 · Kayfiyat: kunlik holatingizni ixtiyoriy qayd eting."},{tab:"progress",text:"4/5 · Natija: haqiqiy qaydlaringiz haftalik ko'rinishda."},{tab:"achievements",text:"5/5 · Yutuqlar: bajarilgan ishlar uchun ochilgan nishonlar."}];let index=0;const next=()=>{const step=steps[index++];if(!step)return;openTab(step.tab);toast(step.text);if(index<steps.length)window.setTimeout(next,3200)};next();});

/* Optional sleep log: independent daily record in local storage. */
const sleepKey = () => "sh-sleep-" + dayKey(today);
const SLEEP_HINT = $("sleep-note").textContent;
function sleepMinutes(bed, wake) { const a = bed.split(":").map(Number), b = wake.split(":").map(Number); let minutes = b[0]*60+b[1]-(a[0]*60+a[1]); if (minutes <= 0) minutes += 1440; return minutes; }
function paintSleep() { $("sleep-duration").textContent = "—"; $("sleep-note").textContent = SLEEP_HINT; try { const saved = JSON.parse(store.get(sleepKey()) || "null"); if (saved && saved.bed && saved.wake) { const minutes = sleepMinutes(saved.bed,saved.wake); $("sleep-duration").textContent = Math.floor(minutes/60)+" soat "+(minutes%60)+" daq"; $("sleep-bed").value=saved.bed; $("sleep-wake").value=saved.wake; $("sleep-note").textContent = minutes < 360 ? "Qayd saqlandi. Bugun imkon topsangiz, tinchroq dam oling." : minutes <= 540 ? "Uyqu qaydi saqlandi. O'zingizni qanday his qilayotganingiz ham muhim." : "Uyqu qaydi saqlandi. Uyqu ehtiyoji odamdan odamga farq qiladi."; } } catch {} }
$("sleep-form").addEventListener("submit",(event)=>{event.preventDefault();const bed=$("sleep-bed").value,wake=$("sleep-wake").value;if(!bed||!wake){toast("Yotgan va uyg'ongan vaqtni tanlang.");return}refreshDate();save(sleepKey(),JSON.stringify({bed,wake}));paintSleep();renderWeeklyInsights();toast("Uyqu qaydi saqlandi.");});paintSleep();
function renderWeeklyInsights(){const days=Array.from({length:7},(_,i)=>shiftDay(today,i-6));const max=HABITS.length+1;let total=0,best={date:null,count:-1};const labels=["Du","Se","Ch","Pa","Ju","Sh","Ya"];$("insight-bars").innerHTML=days.map((date)=>{const count=countHabits(readHabits(date))+(readWater(date)>0?1:0);total+=count;if(count>best.count)best={date,count};const percent=count/max*100;return `<button type="button" class="insight-day" data-insight="${dayKey(date)}" aria-label="${formatDay(date)}: ${count} ta belgi"><div class="insight-bar"><i style="--bar-height:${Math.max(5,percent)}%"></i></div><small>${labels[(date.getDay()+6)%7]}</small><b>${count}</b></button>`;}).join("");let sleepTotal=0,sleepDays=0;days.forEach(date=>{try{const item=JSON.parse(store.get("sh-sleep-"+dayKey(date))||"null");if(item){sleepTotal+=sleepMinutes(item.bed,item.wake);sleepDays++}}catch{}});const avgSleep=sleepDays?` Uyqu qaydi: o'rtacha ${Math.floor(sleepTotal/sleepDays/60)} soat ${Math.floor(sleepTotal/sleepDays%60)} daqiqa (${sleepDays} kun).`:" Uyqu qaydi hali yo'q.";$("insight-copy").textContent=total?`7 kunda ${total} ta faol belgi. Eng faol kun: ${formatDay(best.date)} (${best.count}/${max}).${avgSleep}`:`Bu hafta hali qayd yo'q. Odatlarni belgilaganingizda tahlil shu yerda yangilanadi.${avgSleep}`;}
$("insight-bars").addEventListener("click", (event) => {
  const button = event.target.closest("[data-insight]");
  if (!button) return;
  haptic("select");
  $("insight-bars").querySelectorAll(".insight-day").forEach((item) => item.classList.toggle("picked", item === button));
  const date = Array.from({ length: 7 }, (_, i) => shiftDay(today, -i)).find((item) => dayKey(item) === button.dataset.insight);
  if (!date) return;
  const names = HABITS.filter((habit) => readHabits(date)[habit.id]).map((habit) => habit.name);
  $("insight-copy").textContent = `${formatDay(date)}: ${names.length ? names.join(", ") : "odat belgilanmagan"}. Suv: ${readWater(date)} stakan.`;
});
renderWeeklyInsights();

/* Browser-native speech features are optional and never required for chat. */
let speechRecognition=null;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
$("coach-voice-in").addEventListener("click",()=>{if(!SpeechRecognition){$("voice-status").textContent="Bu brauzerda ovoz bilan kiritish yo'q.";return}if(speechRecognition){speechRecognition.stop();speechRecognition=null;return}speechRecognition=new SpeechRecognition();speechRecognition.lang="uz-UZ";speechRecognition.interimResults=false;speechRecognition.maxAlternatives=1;$("voice-status").textContent="Tinglayapman…";$("mehr-world").classList.add("listening");speechRecognition.onresult=(event)=>{$("coach-input").value=event.results[0][0].transcript;$("voice-status").textContent="Ovoz matnga aylandi."};speechRecognition.onerror=()=>{$("voice-status").textContent="Ovoz tanilmadi. Qayta urinib ko'ring."};speechRecognition.onend=()=>{$("mehr-world").classList.remove("listening");speechRecognition=null};try{speechRecognition.start()}catch{speechRecognition=null;$("mehr-world").classList.remove("listening");$("voice-status").textContent="Ovoz bilan kiritib bo'lmadi."}});
$("coach-voice-out").addEventListener("click",()=>{if(!window.speechSynthesis){$("voice-status").textContent="Bu brauzer ovoz chiqarishni qo'llamaydi.";return}const last=[...$("coach-messages").querySelectorAll(".coach-message.assistant")].pop();if(!last){$("voice-status").textContent="Avval Mehrdan javob oling.";return}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(last.textContent);utterance.lang="uz-UZ";utterance.onstart=()=>{$("voice-status").textContent="Mehr gapiryapti…";$("mehr-world").classList.add("excited")};utterance.onend=()=>{$("voice-status").textContent="";$("mehr-world").classList.remove("excited")};window.speechSynthesis.speak(utterance)});

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { document.querySelectorAll(".card, .achievement-card, .stats > div").forEach((card) => { card.addEventListener("pointermove", (event) => { const rect = card.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - .5; const y = (event.clientY - rect.top) / rect.height - .5; card.style.transform = `perspective(900px) rotateX(${y * -2.2}deg) rotateY(${x * 2.2}deg) translateY(-2px)`; }); card.addEventListener("pointerleave", () => { card.style.transform = ""; }); }); }

/* Premium Snow Mode: fluffy snowfall, cursor scatter, and mergeable snowballs. */
(() => {
  const canvas=document.getElementById("snow-canvas"),context=canvas.getContext("2d"),toggle=document.getElementById("snow-toggle"),layer=document.getElementById("snow-play-layer"),zone=document.getElementById("snow-build-zone"),snowman=document.getElementById("snowman"),balls=[...document.querySelectorAll("[data-snow-ball]")],reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)"),KEY="sh-premium-snow-enabled-v1";
  let enabled=false,width=0,height=0,dpr=1,frame=0,ground=0,flakes=[],dragging=null,throwMode=false,throwScore=0,game=false,mode="soft";
  const MODE_KEY="sh-snow-mode-v1",GAME_KEY="sh-snow-game-v1";
  const MODES=[
    {id:"soft",icon:"softsnow",name:"Mayin qor",hint:"Sokin va yengil",count:1,vy:[.35,1.05],vx:[-.18,.18],r:[2.3,6.3]},
    {id:"blizzard",icon:"blizzard",name:"Bo'ron",hint:"Tez va shamolli",count:2.4,vy:[2.4,5],vx:[-4.2,-2],r:[1,3],plain:true},
    {id:"crystal",icon:"crystal",name:"Billur",hint:"Olti qirrali parchalar",count:.6,vy:[.3,.85],vx:[-.2,.2],r:[5,12],crystal:true},
    {id:"aurora",icon:"aurora",name:"Shimol yog'dusi",hint:"Rangli osmon",count:.8,vy:[.25,.75],vx:[-.12,.12],r:[1.4,4]},
    {id:"gold",icon:"gold",name:"Oltin qor",hint:"Bayram kayfiyati",count:.9,vy:[.3,.95],vx:[-.2,.2],r:[1.4,4.2],gold:true},
    {id:"bokeh",icon:"bubble",name:"Billur shar",hint:"Yirik va xira",count:.35,vy:[.15,.45],vx:[-.1,.1],r:[10,30],bokeh:true},
  ];
  const preset=()=>MODES.find(m=>m.id===mode)||MODES[0];
  const rand=(a,b)=>a+Math.random()*(b-a), hint=document.getElementById("snow-play-hint"),mehr=document.getElementById("mehr-world");
  function resize(){dpr=Math.min(window.devicePixelRatio||1,1.5);width=window.innerWidth;height=window.innerHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+"px";canvas.style.height=height+"px";context.setTransform(dpr,0,0,dpr,0,0);const p=preset(),n=Math.round((width<600?38:76)*p.count);flakes=Array.from({length:n},()=>({x:rand(0,width),y:rand(-height,height),r:rand(...p.r),vy:rand(...p.vy),vx:rand(...p.vx),px:0,py:0,phase:rand(0,6.28),alpha:rand(.48,.9),blur:rand(.4,1.4)}))}
  function draw(){if(!enabled)return;const p=preset();context.clearRect(0,0,width,height);for(const f of flakes){f.phase+=.008;f.x+=f.vx+f.px+Math.sin(f.phase)*.2;f.y+=f.vy+f.py;f.px*=.91;f.py*=.91;if(f.y>height+8){f.y=-8;f.x=rand(0,width);ground=Math.min(76,ground+.018)}if(f.x<-10)f.x=width+10;if(f.x>width+10)f.x=-10;context.save();context.globalAlpha=f.alpha;if(p.plain||p.crystal||p.gold||p.bokeh){paintFlake(f,p);context.restore();continue}context.shadowColor="rgba(255,255,255,.95)";context.shadowBlur=6*f.blur;const g=context.createRadialGradient(f.x-f.r*.33,f.y-f.r*.36,0,f.x,f.y,f.r*1.55);g.addColorStop(0,"#fff");g.addColorStop(.55,"rgba(242,250,255,.92)");g.addColorStop(1,"rgba(204,226,241,.34)");context.fillStyle=g;context.beginPath();context.arc(f.x,f.y,f.r,0,Math.PI*2);context.fill();context.restore()}if(ground>0){context.fillStyle="rgba(237,247,255,.88)";context.shadowColor="rgba(231,244,255,.45)";context.shadowBlur=18;context.beginPath();context.moveTo(0,height);context.bezierCurveTo(width*.16,height-ground*.6,width*.23,height-ground*1.6,width*.4,height-ground);context.bezierCurveTo(width*.62,height-ground*.35,width*.72,height-ground*1.5,width,height-ground*.83);context.lineTo(width,height);context.closePath();context.fill();context.shadowBlur=0}frame=requestAnimationFrame(draw)}
  function paintFlake(f,p){
    if(p.plain){context.strokeStyle="#f4faff";context.lineCap="round";context.lineWidth=f.r;context.beginPath();context.moveTo(f.x,f.y);context.lineTo(f.x-f.vx*2.2,f.y-f.vy*2.2);context.stroke();return}
    if(p.crystal){context.translate(f.x,f.y);context.rotate(f.phase*.8);context.strokeStyle="#e9f8ff";context.lineCap="round";context.lineWidth=Math.max(1,f.r*.13);context.beginPath();for(let i=0;i<6;i+=1){context.rotate(Math.PI/3);context.moveTo(0,0);context.lineTo(0,-f.r);context.moveTo(0,-f.r*.55);context.lineTo(f.r*.28,-f.r*.82);context.moveTo(0,-f.r*.55);context.lineTo(-f.r*.28,-f.r*.82)}context.stroke();return}
    if(p.gold){context.globalAlpha=f.alpha*(.55+.45*Math.sin(f.phase*6));context.fillStyle=f.r>2.8?"#ffd978":"#fff1c4";context.shadowColor="#ffc94d";context.shadowBlur=10;context.beginPath();context.arc(f.x,f.y,f.r,0,Math.PI*2);context.fill();return}
    context.globalAlpha=f.alpha*.4;const g=context.createRadialGradient(f.x,f.y,f.r*.2,f.x,f.y,f.r);g.addColorStop(0,"rgba(255,255,255,.28)");g.addColorStop(.85,"rgba(222,243,255,.5)");g.addColorStop(1,"rgba(222,243,255,0)");context.fillStyle=g;context.beginPath();context.arc(f.x,f.y,f.r,0,Math.PI*2);context.fill()}
  function drawStatic(){context.clearRect(0,0,width,height);for(const f of flakes){context.fillStyle="rgba(245,251,255,.8)";context.beginPath();context.arc(f.x,f.y,f.r,0,Math.PI*2);context.fill()}}
  function setEnabled(value){enabled=value;document.body.classList.toggle("snow-mode",enabled);toggle.setAttribute("aria-pressed",String(enabled));if(enabled)document.body.dataset.snow=mode;else delete document.body.dataset.snow;layer.hidden=!(enabled&&game);cancelAnimationFrame(frame);if(enabled){ground=Math.max(ground,22);resize();if(reduceMotion.matches)drawStatic();else draw()}else{cancelAnimationFrame(frame);context.clearRect(0,0,canvas.width,canvas.height);ground=0;resetBuild()}try{store.set(KEY,enabled?"1":"0")}catch{}}
  function resetBuild(){throwMode=false;throwScore=0;document.getElementById("snow-throw-score").textContent="0";const throwToggle=document.getElementById("snow-throw-toggle");throwToggle.setAttribute("aria-pressed","false");throwToggle.textContent="Qor otish o\x27yinini boshlash";balls.forEach(b=>{b.hidden=false;b.classList.remove("placed","dragging");b.style.left="";b.style.top="";b.style.position="";b.style.zIndex="";delete b.dataset.x;delete b.dataset.y});snowman.hidden=true;snowman.classList.remove("two-ball","three-ball","waving");snowman.style.left="";snowman.style.top="";snowman.style.bottom="";zone.classList.remove("complete");hint.textContent="Sharlarni bir-biriga yaqinlashtiring: 2 ta qorbola, 3 ta kattaroq qorbola"}
  function placeBall(ball,x,y){ball.classList.add("placed");ball.style.position="fixed";ball.style.left=(x-ball.offsetWidth/2)+"px";ball.style.top=(y-ball.offsetHeight/2)+"px";ball.style.zIndex="42";ball.dataset.x=String(x);ball.dataset.y=String(y)}
  function makeSnowman(x,y){snowman.hidden=false;snowman.classList.remove("three-ball");snowman.classList.add("two-ball");snowman.style.left=x+"px";snowman.style.top=(y-145)+"px";snowman.style.bottom="auto";zone.classList.add("complete");hint.textContent="Ikki shar birlashdi! Uchinchi sharni qorbolaga qo'shib kattalashtiring";mehr.classList.add("excited");document.getElementById("world-speech").textContent="Voy, qorbola yasayapmiz! Uchinchi sharni ham qo'shamizmi?";window.setTimeout(()=>mehr.classList.remove("excited"),1100)}
  function growSnowman(){snowman.classList.remove("two-ball");snowman.classList.add("three-ball");hint.textContent="Qorbola kattalashdi! Ustiga bosib salomlashing yoki qayta yasang";document.getElementById("world-speech").textContent="Ajoyib! Qorbolamiz rosa katta bo'ldi!";mehr.classList.add("celebrating");window.setTimeout(()=>mehr.classList.remove("celebrating"),1800)}
  function dropBall(ball,x,y){ball.classList.remove("dragging");if(snowman.classList.contains("two-ball")&&!snowman.classList.contains("three-ball")){const r=snowman.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(Math.hypot(x-cx,y-cy)<Math.max(r.width,r.height)*.72){ball.hidden=true;growSnowman();return}}const other=balls.find(b=>b!==ball&&!b.hidden&&b.classList.contains("placed")&&Math.hypot(x-Number(b.dataset.x),y-Number(b.dataset.y))<((ball.offsetWidth+b.offsetWidth)/2+30));if(other){const cx=(x+Number(other.dataset.x))/2,cy=(y+Number(other.dataset.y))/2;other.hidden=true;ball.hidden=true;makeSnowman(cx,cy);return}placeBall(ball,x,y)}
  function throwSnowball(ball,fromX,fromY,x,y){const projectile=document.createElement("i");projectile.className="snow-projectile";projectile.style.left=fromX+"px";projectile.style.top=fromY+"px";projectile.style.setProperty("--throw-x",(x-fromX)+"px");projectile.style.setProperty("--throw-y",(y-fromY)+"px");layer.append(projectile);ball.classList.remove("placed","dragging");ball.style.left="";ball.style.top="";ball.style.position="";ball.style.zIndex="";delete ball.dataset.x;delete ball.dataset.y;window.setTimeout(()=>{projectile.remove();const puff=document.createElement("i");puff.className="snow-impact";puff.style.left=x+"px";puff.style.top=y+"px";layer.append(puff);window.setTimeout(()=>puff.remove(),900);ground=Math.min(76,ground+8);for(const flake of flakes){const dx=flake.x-x,dy=flake.y-y,d=Math.hypot(dx,dy);if(d<130&&d>0){flake.px+=(dx/d)*2.8;flake.py+=(dy/d)*2.4}}const target=mehr.getBoundingClientRect(),hit=(x>target.left-25&&x<target.right+25&&y>target.top-25&&y<target.bottom+25)||(!snowman.hidden&&(()=>{const r=snowman.getBoundingClientRect();return x>r.left-20&&x<r.right+20&&y>r.top-20&&y<r.bottom+20})());if(hit){throwScore+=1;document.getElementById("snow-throw-score").textContent=String(throwScore);mehr.classList.add("excited");document.getElementById("world-speech").textContent="Qor tegdi! Yaxshi nishon olding!";window.setTimeout(()=>mehr.classList.remove("excited"),850)}hint.textContent=hit?"Nishonga tegdi! Hisob: "+throwScore:"Qor sachradi! Mehrga qarab uloqtirib ko'ring."},410)}
  document.getElementById("snow-throw-toggle").addEventListener("click",event=>{throwMode=!throwMode;event.currentTarget.setAttribute("aria-pressed",String(throwMode));event.currentTarget.textContent=throwMode?"Qor otish yoqildi · o'chirish":"Qor otish o'yinini boshlash";hint.textContent=throwMode?"Qor sharini sudrab, Mehr tomonga qarab qo'yib yuboring":"Birinchi sharni joylashtiring; ikkinchisini yoniga sudrab qorbola yasang"});  window.addEventListener("resize",()=>{if(!enabled)return;resize();if(reduceMotion.matches)drawStatic()},{passive:true});window.addEventListener("pointermove",event=>{if(!enabled||event.pointerType==="touch")return;for(const f of flakes){const dx=f.x-event.clientX,dy=f.y-event.clientY,d=Math.hypot(dx,dy);if(d<82&&d>0){const force=(82-d)/82;f.px+=(dx/d)*force*3.2;f.py+=(dy/d)*force*2.5}}},{passive:true});
  balls.forEach(ball=>{ball.addEventListener("pointerdown",event=>{event.preventDefault();const r=ball.getBoundingClientRect();dragging={ball,dx:event.clientX-r.left,dy:event.clientY-r.top,startX:r.left+r.width/2,startY:r.top+r.height/2};ball.classList.add("dragging");ball.style.position="fixed";ball.style.left=r.left+"px";ball.style.top=r.top+"px";ball.style.zIndex="110";ball.setPointerCapture(event.pointerId)});ball.addEventListener("pointermove",event=>{if(!dragging||dragging.ball!==ball)return;ball.style.left=(event.clientX-dragging.dx)+"px";ball.style.top=(event.clientY-dragging.dy)+"px"});ball.addEventListener("pointerup",event=>{if(!dragging||dragging.ball!==ball)return;const r=ball.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;if(throwMode&&Math.hypot(x-dragging.startX,y-dragging.startY)>22)throwSnowball(ball,dragging.startX,dragging.startY,x,y);else dropBall(ball,x,y);dragging=null});ball.addEventListener("pointercancel",()=>{if(dragging&&dragging.ball===ball){dragging=null;ball.classList.remove("dragging")}})});
  function wave(){snowman.classList.remove("waving");void snowman.offsetWidth;snowman.classList.add("waving");window.setTimeout(()=>snowman.classList.remove("waving"),950)}snowman.addEventListener("click",wave);snowman.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();wave()}});document.getElementById("snow-reset").addEventListener("click",resetBuild);
  // Oyna va tugmalar extra.js da.
  window.Snow={MODES,state:()=>({enabled,mode,game}),
    setMode(id){if(!MODES.some(m=>m.id===id))return;mode=id;store.set(MODE_KEY,id);setEnabled(true)},
    setGame(value){game=value;store.set(GAME_KEY,value?"1":"0");resetBuild();if(value&&!enabled)setEnabled(true);else layer.hidden=!(enabled&&game)},
    off(){setEnabled(false)}};
  mode=(MODES.find(m=>m.id===store.get(MODE_KEY))||MODES[0]).id;game=store.get(GAME_KEY)==="1";
  setEnabled(store.get(KEY)==="1");
})();


/* Mehr's clear, playable 20-second star-catching mini game. */
let mehrGameTimer=null,mehrGameScore=0,mehrGameRemaining=20,mehrGameActive=false;
function placeGameStar(){const arena=$("mehr-game-arena"),star=$("mehr-star-target");const maxX=Math.max(12,arena.clientWidth-star.offsetWidth-12),maxY=Math.max(12,arena.clientHeight-star.offsetHeight-12);star.style.left=(12+Math.random()*maxX)+"px";star.style.top=(12+Math.random()*maxY)+"px";star.hidden=false;}
function finishMehrGame(){clearInterval(mehrGameTimer);mehrGameTimer=null;mehrGameActive=false;$("mehr-star-target").hidden=true;$("mehr-game-start").textContent="Yana o'ynash";$("mehr-game-message").textContent=mehrGameScore?"Ajoyib! Mehr bilan bir oz quvvat yig'dingiz. Yana urinib ko'rasizmi?":"Hechqisi yo'q — dam olish ham foydali. Yana urinib ko'rasizmi?";$("mehr-world").classList.add(mehrGameScore>3?"celebrating":"happy");window.setTimeout(()=>$("mehr-world").classList.remove("celebrating","happy"),1300);}
function openMehrGame(){if(!$("mehr-game-dialog").open)$("mehr-game-dialog").showModal();updateBackButton();$("mehr-game-message").textContent="20 soniyada iloji boricha ko'p yulduz tuting. Har biri +3 energiya.";$("mehr-game-start").focus();}
$("mehr-game-start").addEventListener("click",()=>{if(mehrGameActive){finishMehrGame();return}clearInterval(mehrGameTimer);mehrGameScore=0;mehrGameRemaining=20;mehrGameActive=true;$("mehr-game-score").textContent="0";$("mehr-game-time").textContent="20";$("mehr-game-message").textContent="Boshladik! Yulduzlarni bosing!";$("mehr-game-start").textContent="To'xtatish";placeGameStar();mehrGameTimer=window.setInterval(()=>{mehrGameRemaining-=1;$("mehr-game-time").textContent=String(mehrGameRemaining);if(mehrGameRemaining<=0)finishMehrGame()},1000)});
$("mehr-star-target").addEventListener("click",()=>{if(!mehrGameActive)return;mehrGameScore+=1;$("mehr-game-score").textContent=String(mehrGameScore);mehrEnergy=Math.min(100,mehrEnergy+3);try{store.set(MEHR_ENERGY_KEY,String(mehrEnergy))}catch{}paintMehrEnergy();$("mehr-world").classList.add("excited");window.setTimeout(()=>$("mehr-world").classList.remove("excited"),250);placeGameStar()});
$("mehr-game-close").addEventListener("click",()=>$("mehr-game-dialog").close());$("mehr-game-dialog").addEventListener("close",()=>{clearInterval(mehrGameTimer);mehrGameTimer=null;mehrGameActive=false;$("mehr-star-target").hidden=true;$("mehr-game-start").textContent="O'yinni boshlash"});$("mehr-game-dialog").addEventListener("click",event=>{if(event.target===$("mehr-game-dialog"))$("mehr-game-dialog").close()});




/* Seven-day starter path uses independent per-day completion records. */
const CHALLENGE_KEY="sh-seven-day-challenge-v1";
const challengeTasks=["Bugun bir stakan suv ichib, qayd qiling.","5–10 daqiqa piyoda yuring.","Bir mahal ovqatga meva yoki sabzavot qo'shing.","Uzoq o'tirganda turib, 2 daqiqa cho'ziling.","1 daqiqa sokin nafas mashqini qiling.","Yotishdan oldin 10 daqiqa ekrandan tanaffus qiling.","Sizga yoqqan bitta foydali odatni takrorlang."];
function readChallenge(){try{let state=JSON.parse(store.get(CHALLENGE_KEY)||"null");if(!state||typeof state.start!=="string"||!state.done||typeof state.done!=="object"){state={start:dayKey(today),done:{}}}return state}catch{return{start:dayKey(today),done:{}}}}
function challengeDayIndex(state){const parts=state.start.replace("yaxshi-odat-","").split("-").map(Number);const start=new Date(parts[0],parts[1]-1,parts[2]);return Math.max(0,Math.floor((new Date(today.getFullYear(),today.getMonth(),today.getDate())-start)/86400000))}
function renderChallenge(){const state=readChallenge(),index=challengeDayIndex(state),doneCount=Object.keys(state.done).filter(key=>state.done[key]).length;const day=Math.min(index,6),complete=Boolean(state.done[dayKey(today)]);$("challenge-count").textContent=Math.min(index+1,7)+" / 7";$("challenge-task").textContent=index>=7?(doneCount>=7?"Yetti kunlik yo'l yakunlandi — ajoyib izchillik!":`7 kunlik yo'l tugadi: ${doneCount} kun bajarildi. Yangisini boshlaymizmi?`):""+(day+1)+"-kun: "+challengeTasks[day];$("challenge-progress-fill").style.width=Math.min(100,doneCount/7*100)+"%";$("challenge-dots").innerHTML=challengeTasks.map((_,i)=>`<i class="${i<doneCount?"done":""}" aria-label="${i+1}-kun"></i>`).join("");$("challenge-complete").disabled=index<7&&complete;$("challenge-complete").textContent=index>=7?"Yangi yo'lni boshlash":complete?"Bugungi qadam bajarildi":"Bugungi qadamni bajardim";}
$("challenge-complete").addEventListener("click",()=>{refreshDate();const state=readChallenge(),index=challengeDayIndex(state);if(index>=7){save(CHALLENGE_KEY,JSON.stringify({start:dayKey(today),done:{}}));renderChallenge();toast("Yangi 7 kunlik yo'l boshlandi!");return}state.done[dayKey(today)]=true;try{save(CHALLENGE_KEY,JSON.stringify(state));renderChallenge();toast("7 kunlik yo'lda yana bir qadam! Mehr sizni olqishlaydi.");$("mehr-world").classList.add("celebrating");window.setTimeout(()=>$("mehr-world").classList.remove("celebrating"),1100)}catch{toast("Qadamni saqlab bo'lmadi.")}});
function shareCard(canvas, name, title, text) {
  canvas.toBlob(async (blob) => {
    if (!blob) { toast("Kartani tayyorlab bo'lmadi."); return; }
    const file = new File([blob], name, { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title, text }); return; }
    } catch (error) { if (error && error.name === "AbortError") return; }
    if (insideTelegram && versionAtLeast("6.1")) {
      tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(botUsername ? `https://t.me/${botUsername}` : location.origin)}&text=${encodeURIComponent(text)}`);
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Rasm yuklab olindi.");
  }, "image/png");
}
function weeklyShareText(){const days=Array.from({length:7},(_,i)=>shiftDay(today,i-6));const habits=days.reduce((sum,date)=>sum+countHabits(readHabits(date)),0);const waterTotal=days.reduce((sum,date)=>sum+readWater(date),0);return{habits,waterTotal,streak:streakLength()}}
$("weekly-share").addEventListener("click",async()=>{const stats=weeklyShareText(),canvas=document.createElement("canvas");canvas.width=1200;canvas.height=720;const ctx=canvas.getContext("2d"),gradient=ctx.createLinearGradient(0,0,1200,720);gradient.addColorStop(0,"#102c25");gradient.addColorStop(1,"#071512");ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,720);ctx.fillStyle="#c6f36a";ctx.font="700 24px system-ui";ctx.fillText("SOG'LOM HAYOT · HAFTALIK QADAMLAR",72,90);ctx.fillStyle="#f1f8ed";ctx.font="700 64px system-ui";ctx.fillText("Kichik qadamlar — katta o'zgarish.",72,205);ctx.fillStyle="#a9c0b0";ctx.font="400 26px system-ui";ctx.fillText("Oxirgi 7 kun · shaxsiy qaydlarim",72,252);const cards=[[String(stats.habits),"bajarilgan odat"],[String(stats.waterTotal),"stakan suv"],[String(stats.streak),"kunlik zanjir"]];cards.forEach((item,i)=>{const x=72+i*365;ctx.fillStyle="rgba(255,255,255,.07)";ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,330,320,210,22);else ctx.rect(x,330,320,210);/* eski WebView */ctx.fill();ctx.fillStyle="#c6f36a";ctx.font="700 58px system-ui";ctx.fillText(item[0],x+28,420);ctx.fillStyle="#d8e8dc";ctx.font="400 23px system-ui";ctx.fillText(item[1],x+28,466)});ctx.fillStyle="#8da797";ctx.font="400 18px system-ui";ctx.fillText("Sog'lom Hayot · har kuni bitta foydali qadam",72,650);shareCard(canvas,"soglom-hayot-haftalik.png","Mening haftalik qadamlarim",`Haftalik natijam: ${stats.habits} ta odat, ${stats.waterTotal} stakan suv, ${stats.streak} kunlik zanjir. Sog'lom Hayot`)});
renderChallenge();

/* ---------- Boshqa eslatmalar, ma'lumotlarni o'chirish ---------- */

if (botUsername) document.querySelector(".nav-bot-link").href = `https://t.me/${botUsername}`;
$("more-reminders").hidden = !(insideTelegram && botUsername && versionAtLeast("6.1"));
$("more-reminders").addEventListener("click", () => tg.openTelegramLink(`https://t.me/${botUsername}?start=eslatma`));

async function deleteAllData() {
  $("delete-data").disabled = true;
  try {
    if (cloudSyncSupported) {
      await cloudQueue;
      const keys = await cloud("getKeys");
      for (let i = 0; i < keys.length; i += 100) await cloud("removeItems", keys.slice(i, i + 100));
    }
  } catch (error) {
    console.error("CloudStorage delete failed", error);
    $("delete-data").disabled = false;
    toast("O'chirib bo'lmadi. Internetni tekshirib, qayta urining.");
    return;
  }
  store.keys().filter((key) => /^(yaxshi-|sh-)/.test(key)).forEach((key) => store.remove(key));
  window.location.reload();
}
$("delete-data").addEventListener("click", () => {
  const question = "Barcha odat, suv, uyqu, kayfiyat va maqsad qaydlari butunlay o'chadi. Davom etasizmi?";
  if (versionAtLeast("6.2")) tg.showConfirm(question, (yes) => { if (yes) deleteAllData(); });
  else if (window.confirm(question)) deleteAllData();
});

/* ---------- Bot xabaridagi tugmadan ochilganda ---------- */

function handleLaunch() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");
  if (tab && document.querySelector(`[data-view="${CSS.escape(tab)}"]`)) openTab(tab);
  const habit = HABITS.find((item) => item.id === params.get("done"));
  // Havola bir marta ishlaydi: sahifa yangilansa, odat qayta belgilanib qolmasin.
  const date = params.get("date");
  if (tab || params.has("done")) {
    ["tab", "done", "date"].forEach((name) => params.delete(name));
    const query = params.toString();
    try { window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash); } catch { /* manzil o'zgarmasa ham ishlayveradi */ }
  }
  if (!habit) return;
  refreshDate();
  const pad = (value) => String(value).padStart(2, "0");
  if (date !== `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`) {
    toast("Bu eslatma boshqa kunniki edi. Bugungi odatlarni shu yerda belgilang.");
    return;
  }
  if (!day[habit.id]) commitDay(() => { day[habit.id] = true; saveDay(); });
  toast(`Barakalla! «${habit.name}» belgilandi.`);
}

booted = true;
renderExtras();
restoreCloud().then(handleLaunch);
