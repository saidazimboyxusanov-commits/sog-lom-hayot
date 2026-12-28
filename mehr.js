// Mehr: o'rmon ruhi. Ko'rinishi, kiyimlari, chatdagi amallari, kunlik missiyalar va rang mavzusi.
(function () {
  /* ---------- Ko'rinish ---------- */

  const COLORS = [
    { id: "mint", name: "Yalpiz", a: "#d9ffe9", b: "#6fd9b0", c: "#2f9f84" },
    { id: "sky", name: "Osmon", a: "#e2f4ff", b: "#82c3f7", c: "#3f7fd0" },
    { id: "peach", name: "Shaftoli", a: "#fff0e0", b: "#ffb58c", c: "#df7a5c" },
    { id: "lilac", name: "Siren", a: "#f6ecff", b: "#c3a2f7", c: "#8461d6" },
  ];
  const flower = (x, y, color, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-6" rx="4.600" ry="6.500" fill="${color}" transform="rotate(${a})"/>`).join("")}<circle r="4" fill="#ffd35c"/></g>`;
  const WEAR = [
    { id: "none", name: "Oddiy", level: 1, art: "" },
    { id: "scarf", name: "Sharf", level: 1, art: '<path fill="#e4576b" d="M52 162Q120 194 188 162L186 178Q120 210 55 178Z"/><path fill="#c63f56" d="m146 184 16-5 8 34-17 4Z"/><path d="M72 170l-2 13m24-7-1 14m52-14 2 13" stroke="#ffc1c9" stroke-width="3" stroke-linecap="round"/>' },
    { id: "doppi", name: "Do'ppi", level: 2, art: `<path fill="#17302c" d="M70 84C72 42 168 42 170 84Q120 100 70 84Z"/><path d="M71 82Q120 98 169 82" fill="none" stroke="#fff" stroke-width="3"/>${[-34, 0, 34].map((x) => `<path fill="#fff" d="M${120 + x} ${x ? 78 : 82}c-7-6-5-14 3-17 5 5 4 12-3 17Z"/>`).join("")}` },
    { id: "glasses", name: "Ko'zoynak", level: 3, art: '<g fill="rgba(255,255,255,.2)" stroke="#2b3c57" stroke-width="4.500"><circle cx="92" cy="118" r="21"/><circle cx="148" cy="118" r="21"/></g><path d="M113 116q7-5 14 0" fill="none" stroke="#2b3c57" stroke-width="4.500"/>' },
    { id: "crown", name: "Gulchambar", level: 4, art: `<path d="M68 88Q120 48 172 88" fill="none" stroke="#3f9b63" stroke-width="6" stroke-linecap="round"/>${flower(72, 84, "#ff9fb2", 1.1)}${flower(95, 71, "#fff", 1.2)}${flower(120, 66, "#a5b8ff", 1.35)}${flower(145, 71, "#fff", 1.2)}${flower(168, 84, "#ff9fb2", 1.1)}` },
    { id: "music", name: "Quloqchin", level: 5, art: '<path d="M50 118C46 24 194 24 190 118" fill="none" stroke="#33415f" stroke-width="9"/><rect x="38" y="98" width="24" height="42" rx="12" fill="#5f74ee"/><rect x="178" y="98" width="24" height="42" rx="12" fill="#5f74ee"/>' },
  ];
  const WINTER = '<g class="wear-winter"><path fill="#4f86e8" d="M68 80C70 34 170 34 172 80Z"/><path fill="#e8f4ff" d="M62 76Q120 62 178 76V90Q120 76 62 90Z"/><circle cx="120" cy="40" r="13" fill="#fff"/></g>';
  const LOOK_KEY = "sh-mehr-look-v1";
  let serial = 0;
  const level = () => window.playLevel();
  function look() {
    const saved = store.json(LOOK_KEY);
    return {
      wear: WEAR.find((item) => item.id === saved.wear && item.level <= level()) || WEAR[0],
      color: COLORS.find((item) => item.id === saved.color) || COLORS[0],
    };
  }

  function draw({ wear, color }, box = "0 0 240 240") {
    serial += 1;
    const id = `mehr${serial}`;
    const eye = (side, x) => `<g class="eye-${side}"><g class="m-blink"><ellipse cx="${x}" cy="118" rx="11.500" ry="15" fill="#14312c"/><circle cx="${x + 4}" cy="112" r="4.600" fill="#fff"/><circle cx="${x - 4}" cy="124" r="2.300" fill="#fff" opacity=".75"/></g></g>`;
    return `<svg class="mehr-art" viewBox="${box}" aria-hidden="true">
      <defs><radialGradient id="${id}" cx="36%" cy="24%" r="85%"><stop offset="0" stop-color="${color.a}"/><stop offset=".55" stop-color="${color.b}"/><stop offset="1" stop-color="${color.c}"/></radialGradient></defs>
      <ellipse class="m-shadow" cx="120" cy="219" rx="70" ry="10"/>
      <g class="m-all">
        <g class="m-sprout"><path d="M120 58C121 46 119 38 120 28" fill="none" stroke="#3f9b63" stroke-width="6" stroke-linecap="round"/><path fill="#7fd36d" d="M120 34C102 35 88 25 86 7C107 4 121 15 120 34Z"/><path fill="#56b868" d="M120 34C119 14 132 3 154 5C153 24 139 35 120 34Z"/><g class="m-bloom">${flower(120, 27, "#ffb3c4", 1.6)}</g></g>
        <ellipse cx="94" cy="206" rx="21" ry="12" fill="${color.c}"/><ellipse cx="146" cy="206" rx="21" ry="12" fill="${color.c}"/>
        <g class="m-arm left"><ellipse cx="45" cy="158" rx="13" ry="25" fill="${color.b}" transform="rotate(28 45 158)"/></g>
        <g class="m-arm right"><ellipse cx="195" cy="158" rx="13" ry="25" fill="${color.c}" transform="rotate(-28 195 158)"/></g>
        <path fill="url(#${id})" d="M120 50C173 50 192 98 192 142C192 186 162 208 120 208C78 208 48 186 48 142C48 98 67 50 120 50Z"/>
        <ellipse cx="120" cy="173" rx="42" ry="27" fill="#fff" opacity=".33"/>
        <path class="m-heart" fill="#fff" d="M120 188C101 176 106 160 114 162C118 163 120 167 120 167S122 163 126 162C134 160 139 176 120 188Z"/>
        <path d="M72 92C78 77 88 68 101 64" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>
        <ellipse cx="70" cy="140" rx="10" ry="6" fill="#ff8f9d" opacity=".55"/><ellipse cx="170" cy="140" rx="10" ry="6" fill="#ff8f9d" opacity=".55"/>
        ${eye("left", 92)}${eye("right", 148)}
        <path class="m-smile" d="M109 137Q120 148 131 137" fill="none" stroke="#14312c" stroke-width="4.500" stroke-linecap="round"/>
        <path class="m-laugh" d="M106 135Q120 139 134 135Q132 153 120 153Q108 153 106 135Z" fill="#14312c"/>
        ${wear.id === "none" ? WINTER : wear.art}
      </g></svg>`;
  }

  function paint() {
    const current = look();
    $("mehr-art").innerHTML = draw(current);
    document.querySelectorAll("[data-mehr-face]").forEach((node) => { node.innerHTML = draw(current, "30 0 180 180"); });
  }

  /* ---------- Kiyimlar oynasi ---------- */

  const wardrobe = $("mehr-wardrobe");
  function renderWardrobe() {
    const current = look();
    $("mehr-colors").innerHTML = COLORS.map((item) => `<button type="button" class="color-dot" data-mehr-color="${item.id}" aria-label="${item.name}" aria-pressed="${item.id === current.color.id}" style="--dot:${item.b}"></button>`).join("");
    $("mehr-wear").innerHTML = WEAR.map((item) => {
      const locked = item.level > level();
      return `<button type="button" class="wear-tile" data-mehr-wear="${item.id}" aria-pressed="${item.id === current.wear.id}" ${locked ? "disabled" : ""}>${draw({ wear: item, color: current.color })}<strong>${item.name}</strong><small>${locked ? `${item.level}-darajada ochiladi` : "Ochiq"}</small></button>`;
    }).join("");
  }
  function changeLook(change) {
    const current = look();
    store.set(LOOK_KEY, JSON.stringify(Object.assign({ wear: current.wear.id, color: current.color.id }, change)));
    haptic("select");
    paint();
    renderWardrobe();
  }
  $("mehr-dress").addEventListener("click", () => { haptic("light"); renderWardrobe(); wardrobe.showModal(); updateBackButton(); });
  wardrobe.addEventListener("click", (event) => {
    const color = event.target.closest("[data-mehr-color]");
    const wear = event.target.closest("[data-mehr-wear]");
    if (color) changeLook({ color: color.dataset.mehrColor });
    else if (wear) changeLook({ wear: wear.dataset.mehrWear });
    else if (event.target === wardrobe || event.target.closest("[data-wardrobe-close]")) wardrobe.close();
  });
  wardrobe.addEventListener("close", updateBackButton);

  /* ---------- Kunga qarab gapiradi ---------- */

  function speech() {
    const hour = new Date().getHours();
    const done = countHabits(day);
    if (score() >= 1) return "Daraxting to'liq gulladi! Men ham gulladim.";
    if (hour >= 22 || hour < 5) return "Kech bo'ldi. Sokin tovush qo'yib, dam olamizmi?";
    if (water === 0 && hour >= 9) return "Bugun hali suv yozilmadi. Bir stakan ichamizmi?";
    if (done === 0) return hour < 12 ? "Xayrli tong! Qaysi odatdan boshlaymiz?" : "Salom! Bitta kichik odatdan boshlaymizmi?";
    if (water < settings.waterGoal) return `${done} ta odat tayyor! Suvdan ${settings.waterGoal - water} stakan qoldi.`;
    return `Zo'r ketyapsan: ${done} ta odat bajarildi!`;
  }
  function renderMood() {
    $("world-speech").textContent = speech();
    $("mehr-world").classList.toggle("bloomed", score() >= 1);
  }

  /* ---------- Chatdagi amallar: Mehr gapirib qolmay, ishni ham bajaradi ---------- */

  const JOKES = [
    "Suv idishi nega xursand? Chunki uni hech kim unutmadi!",
    "Sabzi nega o'zini yaxshi ko'radi? Ildizi baquvvat-da!",
    "Divan menga qo'ng'iroq qildi: «Bugun ham kelasanmi?» dedi. «Avval yurib kelaman», dedim.",
  ];
  let joke = 0;
  const later = (action) => window.setTimeout(() => { $("coach-dialog").close(); action(); }, 1100);
  function mark(id, text) {
    if (day[id]) return "Bu odat bugun allaqachon belgilangan. Barakalla!";
    toggleHabit(id);
    return `${text} Belgilab qo'ydim: bugun ${countHabits(day)}/${HABITS.length} odat.`;
  }
  const ACTIONS = [
    [/(?:(\d+)\s*(?:ta\s+)?stakan\s+)?suv(?:ni)?\s+(?:ham\s+)?(?:ichdim|ichib oldim|qo'sh)/, (match) => {
      const amount = Math.min(5, Math.max(1, Number(match[1]) || 1));
      changeWater(amount);
      return `${amount} stakan qo'shdim. Bugun jami ${water}, maqsad ${settings.waterGoal}. ${water >= settings.waterGoal ? "Maqsadga yetdingiz!" : "Shoshilmasdan davom eting."}`;
    }],
    [/(?:^|\s)(?:yurdim|yugurdim|mashq qildim|harakat qildim|sayr qildim)/, () => mark("moved", "Zo'r, tana rahmat aytadi!")],
    [/(?:meva|sabzavot|salat|foydali taom)\S*\s+(?:ham\s+)?yedim/, () => mark("colorful-food", "Foydali tanlov!")],
    [/dam oldim/, () => mark("rested", "Dam olish ham muhim ish.")],
    [/nafas\s+mashq|nafas.*boshla/, () => { later(() => startSession(PROGRAMS[0])); return "Boshladik. Yelkalarni bo'shating, hozir ochaman."; }],
    [/cho'zil.*boshla/, () => { later(() => startSession(PROGRAMS[1])); return "Yengil cho'zilishni ochyapman."; }],
    [/(?:tovush|musiqa).*(?:o'chir|to'xtat)/, () => { Relax.stop(); return "Tovushni o'chirdim."; }],
    [/(yomg'ir|dengiz|shamol|gulxan|soy)\S*.*(?:tovush|qo'y|yoq)/, (match) => {
      Relax.play({ "yomg'ir": "rain", dengiz: "sea", shamol: "wind", gulxan: "fire", soy: "stream" }[match[1]]);
      return `${match[1][0].toUpperCase()}${match[1].slice(1)} tovushini qo'ydim. To'xtatish uchun «tovushni o'chir» deb yozing.`;
    }],
    [/(?:^|\s)qor(?:ni)?\s+(yoq|yog'dir|o'chir)/, (match) => { if (match[1] === "o'chir") { Snow.off(); return "Qorni o'chirdim."; } Snow.setMode(Snow.state().mode); return "Qor yog'dirdim. Rejimini qor parchasi tugmasidan tanlaysiz."; }],
    [/maqsad(?:im)?\s*(?:qo'sh)?\s*:\s*(.{2,64})/, (match) => { addCustomGoal(match[1]); return "Maqsadlarim bo'limiga qarang, o'sha yerda turadi."; }],
    [/bugungi (?:holat|natija|hisobot)|holatim(?! (?:yomon|og'ir))/, () => {
      const streak = streakLength();
      const left = HABITS.filter((habit) => !day[habit.id]).map((habit) => habit.name.toLowerCase());
      return `Bugun:\n• Odatlar: ${countHabits(day)}/${HABITS.length}\n• Suv: ${water}/${settings.waterGoal} stakan\n• Ketma-ket: ${streak} kun\n• Daraja: ${level()}\n${left.length ? `Qolgani: ${left.join(", ")}.` : "Hammasi bajarilgan. Barakalla!"}`;
    }],
    [/hazil|latifa|kuldir/, () => { joke += 1; return JOKES[joke % JOKES.length]; }],
  ];
  const PLACES = [["bog", "garden", "Bog'ingizni"], ["taqvim", "calendar", "Taqvimni"], ["retsept|taomlar", "recipes", "Taomlarni"], ["tovushlar", "relax", "Tovushlarni"], ["kundalik", "journal", "Kundalikni"], ["o'yin", "play", "O'yinlarni"], ["natija", "progress", "Natijalarni"], ["yutuq", "achievements", "Yutuqlarni"], ["sozlama", "settings", "Sozlamalarni"], ["maqsad", "goals", "Maqsadlarni"], ["mashqlar", "practice", "Mashqlarni"]];
  window.mehrAction = (clean) => {
    // "Bugun qancha suv ichdim?" savol, buyruq emas.
    if (/(?:qancha|nechta|necha)\s.*suv.*ichdim|suv.*(?:qancha|nechta|necha)\s.*ichdim/.test(clean)) return `Bugun ${water} stakan ichgansiz, maqsad ${settings.waterGoal}. ${water >= settings.waterGoal ? "Barakalla!" : `Yana ${settings.waterGoal - water} stakan qoldi.`}`;
    const place = /(?:^|\s)(?:och|ochib ber|ko'rsat|o'tkaz)\S*[.!]?$/.test(clean) && PLACES.find(([word]) => new RegExp(word).test(clean));
    if (place) { later(() => openTab(place[1])); return `${place[2]} ochyapman.`; }
    for (const [pattern, run] of ACTIONS) {
      const match = clean.match(pattern);
      if (match) return run(match);
    }
    return null;
  };

  /* ---------- Kunlik missiyalar ---------- */

  const playKey = () => `sh-play-${dayKey(today)}`;
  const planDone = () => Object.values(day.plan || {}).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
  const POOL = [
    { art: "water", text: "4 stakan suv iching", goal: 4, now: () => water, tab: "today" },
    { art: "leaf", text: "2 ta odatni bajaring", goal: 2, now: () => countHabits(day), tab: "today" },
    { art: "quiz", text: "Viktorinani yakunlang", goal: 5, now: () => (store.json(playKey()).quiz || []).length, tab: "play" },
    { art: "smile", text: "Kayfiyatingizni belgilang", goal: 1, now: () => Number(Boolean(store.get(moodKey()))), tab: "mood" },
    { art: "list", text: "Rejadan 2 ta ishni bajaring", goal: 2, now: planDone, tab: "today" },
    { art: "moon", text: "Uyquni qayd qiling", goal: 1, now: () => Number(Boolean(store.get(sleepKey()))), tab: "today" },
  ];
  function missions() {
    const number = Math.round(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
    return [0, 2, 3].map((step) => POOL[(number + step) % POOL.length]); // har kuni boshqa uchtasi
  }
  let painted = "";
  function renderMissions() {
    const list = missions().map((item) => ({ ...item, value: Math.min(item.goal, item.now()) }));
    const complete = list.filter((item) => item.value >= item.goal).length;
    const claimed = store.json(playKey()).missions === true;
    const state = JSON.stringify([list.map((item) => [item.text, item.value]), claimed]);
    if (state === painted) return;
    painted = state;
    $("mission-count").textContent = `${complete} / 3`;
    $("mission-list").innerHTML = list.map((item) => `<button type="button" class="mission ${item.value >= item.goal ? "done" : ""}" data-tab="${item.tab}">${Art(item.art)}<span><strong>${item.text}</strong><i class="mission-track"><b style="width:${(item.value / item.goal) * 100}%"></b></i></span><em>${item.value >= item.goal ? Art("check") : `${item.value}/${item.goal}`}</em></button>`).join("");
    $("mission-claim").disabled = claimed || complete < 3;
    $("mission-claim").textContent = claimed ? "Mukofot olindi" : complete < 3 ? "Uchalasini bajaring: +20 XP" : "Mukofotni olish: +20 XP";
  }
  $("mission-claim").addEventListener("click", () => {
    refreshDate();
    if (store.json(playKey()).missions === true || missions().some((item) => item.now() < item.goal)) { renderMissions(); return; }
    savePlay({ missions: true });
    haptic("success");
    celebrateProgress();
    toast("Missiyalar bajarildi! +20 XP");
    renderMissions();
  });
  // Kayfiyat, uyqu va viktorina alohida joylarda saqlanadi, shuning uchun bosishdan keyin tekshiriladi.
  ["click", "submit"].forEach((name) => document.addEventListener(name, () => window.setTimeout(renderMissions, 60)));

  /* ---------- Rang mavzusi ---------- */

  const TONES = [["lime", "Laym", "#c6f36a"], ["ocean", "Okean", "#6fd0ff"], ["violet", "Siren", "#cdb0ff"], ["sunrise", "Tong", "#ffb98a"]];
  const TONE_KEY = "yaxshi-tone";
  function applyTone() {
    const saved = store.get(TONE_KEY);
    const tone = TONES.some(([id]) => id === saved) ? saved : "lime";
    document.documentElement.dataset.tone = tone;
    $("tone-picker").innerHTML = TONES.map(([id, name, color]) => `<button type="button" class="color-dot" data-tone-choice="${id}" aria-label="${name}" title="${name}" aria-pressed="${id === tone}" style="--dot:${color}"></button>`).join("");
  }
  $("tone-picker").addEventListener("click", (event) => {
    const button = event.target.closest("[data-tone-choice]");
    if (!button) return;
    haptic("select");
    store.set(TONE_KEY, button.dataset.toneChoice);
    applyTone();
  });

  /* ---------- Bog'lanish ---------- */

  const { onAppRender, onDayCommit } = window; // play.js ulab qo'ygan
  window.onAppRender = () => { onAppRender(); renderMood(); renderMissions(); };
  window.onDayCommit = () => { onDayCommit(); renderMood(); renderMissions(); };
  applyTone();
  paint();
  renderMood();
  renderMissions();
}());
