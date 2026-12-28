// O'yinlar bo'limi: daraja, omad g'ildiragi, kunlik viktorina, xotira o'yini, tezkor menyu, tovush.
// app.js dan keyin yuklanadi va uning funksiyalaridan foydalanadi.
(function () {
  const LEVELS = ["Urug'", "Nihol", "Kurtak", "G'uncha", "Gul", "Bog'bon", "Bog' ustasi", "Daraxt posboni", "Hosil ustasi", "Sog'lom hayot elchisi"];
  const WHEEL = [
    { icon: "water", short: "Suv", task: "Hozir bir stakan suv iching." },
    { icon: "walk", short: "Yurish", task: "5 daqiqa piyoda yuring." },
    { icon: "apple", short: "Meva", task: "Bitta meva yoki sabzavot yeng." },
    { icon: "wind", short: "Nafas", task: "1 daqiqa sekin nafas oling." },
    { icon: "stretch", short: "Cho'zilish", task: "Yelka va bo'yningizni 2 daqiqa cho'zing." },
    { icon: "nophone", short: "Ekransiz", task: "15 daqiqa telefonsiz dam oling." },
    { icon: "phone", short: "Yaqinlar", task: "Yaqin odamingizga qo'ng'iroq qiling." },
    { icon: "smile", short: "Rahmat", task: "Bugungi bitta yaxshi narsani eslang." },
  ];
  const QUIZ = [
    ["JSST kattalarga haftasiga kamida necha daqiqa o'rtacha harakat tavsiya qiladi?", ["30 daqiqa", "150 daqiqa", "600 daqiqa"], 1, "Bu haftasiga 5 kun, kuniga 30 daqiqa degani. Bo'lib-bo'lib qilsa ham bo'ladi."],
    ["Kattalar uchun kuniga kamida qancha meva va sabzavot tavsiya etiladi?", ["100 gramm", "200 gramm", "400 gramm"], 2, "JSST tavsiyasi: kuniga kamida 400 gramm, ya'ni taxminan 5 porsiya."],
    ["Kattalar uchun kunlik tuz miqdori qanchadan oshmagani ma'qul?", ["5 gramm", "15 gramm", "25 gramm"], 0, "JSST 5 grammdan kam tavsiya qiladi: bu bir choy qoshiqqa yaqin. Non va tayyor taomdagi tuz ham hisobga kiradi."],
    ["Ko'pchilik kattalarga bir kechada kamida necha soat uyqu kerak?", ["5 soat", "7 soat", "12 soat"], 1, "Ko'p tavsiyalarda kattalar uchun 7 soat va undan ko'p deyiladi. O'smirlarga ko'proq kerak: 8–10 soat."],
    ["Bolalar va o'smirlarga kuniga o'rtacha qancha faol harakat tavsiya qilinadi?", ["10 daqiqa", "60 daqiqa", "4 soat"], 1, "JSST 5–17 yosh uchun kuniga o'rtacha 60 daqiqa tavsiya qiladi. O'yin va yurish ham hisob."],
    ["Qo'lni sovunlab kamida qancha vaqt yuvish kerak?", ["5 soniya", "20 soniya", "2 daqiqa"], 1, "Taxminan 20 soniya. Barmoq oralari va tirnoq ostini ham unutmang."],
    ["Ekranda ishlaganda ko'z uchun «20-20-20» qoidasi nima?", ["20 daqiqada 20 soniya uzoqqa qarash", "20 marta pirpiratish", "Ekrandan 20 metr uzoqda o'tirish"], 0, "Har 20 daqiqada taxminan 6 metr (20 fut) uzoqdagi narsaga 20 soniya qarang."],
    ["Kofein qachon uyquga xalaqit berishi mumkin?", ["Faqat ertalab ichilsa", "Kechga yaqin ichilsa", "Hech qachon"], 1, "Kofein tanada soatlab qoladi. Shuning uchun kunning ikkinchi yarmida kamaytirgan yaxshi."],
    ["Qaysi biri ko'proq tola (kletchatka) beradi?", ["Loviya", "Shakar", "O'simlik yog'i"], 0, "Loviya, sabzavot, meva va butun don tolaga boy."],
    ["Uzoq o'tirib ishlaganda nima foydali?", ["Qimirlamaslik", "Vaqti-vaqti bilan turib yurish", "Faqat kechqurun harakat qilish"], 1, "Qisqa tanaffus ham yaxshi. Har qanday harakat umuman harakatsizlikdan afzal."],
    ["Tishni kuniga necha marta yuvish tavsiya qilinadi?", ["1 marta", "2 marta", "Haftada 3 marta"], 1, "Kuniga 2 marta, ftorli pasta bilan, taxminan 2 daqiqa."],
    ["Issiq kunda suv haqida qaysi gap to'g'ri?", ["Hammaga bir xil miqdor kerak", "Odatdagidan ko'proq suyuqlik kerak bo'lishi mumkin", "Suv ichmaslik kerak"], 1, "Issiq va harakat terlashni oshiradi. Shifokor suyuqlikni cheklagan bo'lsa, uning aytganiga amal qiling."],
    ["Yaxshi uxlash uchun xona qanday bo'lgani ma'qul?", ["Salqin, qorong'i va tinch", "Issiq va yorug'", "Televizor yoniq"], 0, "Salqin, qorong'i va tinch xona uyquga yordam beradi."],
    ["Yangi odatni qanday boshlagan osonroq?", ["Hammasini birdan", "Kichik va aniq qadamdan", "Faqat yangi yildan"], 1, "Kichik qadamni takrorlash osonroq, odat ham shundan shakllanadi."],
    ["Qaysi ichimlikda odatda qo'shilgan shakar ko'p?", ["Gazlangan shirin ichimlik", "Suv", "Shakarsiz ko'k choy"], 0, "Shirin gazli ichimlikning bitta idishida bir necha choy qoshiq shakar bo'lishi mumkin."],
  ];
  const QUIZ_SIZE = 5;
  const NAMES = { apple: "olma", carrot: "sabzi", broccoli: "brokkoli", grape: "uzum", fish: "baliq", egg: "tuxum", water: "suv", walnut: "yong'oq" };
  const PAIRS = Object.keys(NAMES);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Kunlik holat ---------- */

  const playKey = () => `sh-play-${dayKey(today)}`;
  const read = () => {
    const data = store.json(playKey());
    return {
      quiz: Array.isArray(data.quiz) ? data.quiz.slice(0, QUIZ_SIZE) : [],
      correct: Number(data.correct) || 0,
      spins: Number(data.spins) || 0,
      wheel: Number.isInteger(data.wheel) && WHEEL[data.wheel] ? data.wheel : null,
      wheelDone: data.wheelDone === true,
      memory: data.memory === true,
      missions: data.missions === true,
    };
  };
  function write(change) {
    save(playKey(), JSON.stringify(Object.assign(read(), change)));
    renderLevel(true);
  }

  /* ---------- Tovush ---------- */

  const SOUND_KEY = "yaxshi-sound";
  let audio = null;
  const soundOn = () => store.get(SOUND_KEY) !== "off";
  function sound(kind) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!soundOn() || !Audio) return;
    try {
      audio = audio || new Audio();
      if (audio.state === "suspended") audio.resume();
      const notes = { tap: [520], good: [523, 659], bad: [220], water: [420, 610], win: [523, 659, 784, 1047] }[kind] || [520];
      notes.forEach((frequency, i) => {
        const start = audio.currentTime + i * 0.09;
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.07, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.22);
      });
    } catch { /* tovush ishlamasa ham ilova ishlayveradi */ }
  }
  $("sound-enabled").checked = soundOn();
  $("sound-enabled").addEventListener("change", (event) => {
    store.set(SOUND_KEY, event.target.checked ? "on" : "off");
    sound("good");
  });

  /* ---------- Daraja ---------- */

  const threshold = (level) => 50 * level * (level - 1); // 1: 0, 2: 100, 3: 300, 4: 600…
  function levelOf(xp) {
    let level = 1;
    while (xp >= threshold(level + 1)) level += 1;
    return level;
  }
  window.playLevel = () => levelOf(xpTotal()); // mehr.js uchun
  window.savePlay = write;
  let lastLevel = null;
  function renderLevel(announce) {
    const xp = xpTotal();
    const level = levelOf(xp);
    const from = threshold(level);
    const to = threshold(level + 1);
    $("level-number").textContent = level;
    $("level-name").textContent = LEVELS[Math.min(level, LEVELS.length) - 1];
    $("level-text").textContent = `${xp} XP · keyingi darajaga ${to - xp} XP`;
    $("level-fill").style.width = `${((xp - from) / (to - from)) * 100}%`;
    if (announce && lastLevel !== null && level > lastLevel) {
      sound("win");
      if (window.showLevelUp) window.showLevelUp(level, LEVELS[Math.min(level, LEVELS.length) - 1]); else celebrateProgress();
      toast(`${level}-daraja! Endi siz «${LEVELS[Math.min(level, LEVELS.length) - 1]}»siz.`);
    }
    lastLevel = level;
  }

  /* ---------- Omad g'ildiragi ---------- */

  const SLICE = 360 / WHEEL.length;
  const SPINS = 2;
  let spinning = false;
  let angle = 0;
  function buildWheel() {
    const point = (degrees, radius) => {
      const radians = ((degrees - 90) * Math.PI) / 180;
      return `${(150 + radius * Math.cos(radians)).toFixed(2)} ${(150 + radius * Math.sin(radians)).toFixed(2)}`;
    };
    $("wheel").innerHTML = `<svg viewBox="0 0 300 300" aria-hidden="true">${WHEEL.map((item, i) => {
      const middle = i * SLICE;
      return `<path class="slice s${i % 4}" d="M150 150L${point(middle - SLICE / 2, 144)}A144 144 0 0 1 ${point(middle + SLICE / 2, 144)}Z"/>
        <g transform="rotate(${middle} 150 150)"><circle class="wheel-dot" cx="150" cy="36" r="21"/>${Art(item.icon, 'x="136" y="22" width="28" height="28"')}<text class="wheel-label" x="150" y="76">${item.short}</text></g>`;
    }).join("")}<circle class="wheel-hub" cx="150" cy="150" r="25"/></svg>`;
  }
  function renderWheel() {
    if (spinning) return;
    const state = read();
    const item = state.wheel === null ? null : WHEEL[state.wheel];
    $("wheel-result").textContent = !item ? "Aylantiring, bugungi kichik topshirig'ingiz chiqadi."
      : state.wheelDone ? `Bajarildi! Ertaga yangi topshiriq kutadi.` : item.task;
    if (item) { angle = Math.floor(angle / 360) * 360 - state.wheel * SLICE; $("wheel").style.transform = `rotate(${angle}deg)`; }
    $("wheel-spin").hidden = state.wheelDone;
    $("wheel-spin").disabled = state.spins >= SPINS;
    $("wheel-spin").textContent = !item ? "Aylantirish" : state.spins < SPINS ? "Boshqasini tanlash" : "Bugun boshqa aylanmaydi";
    $("wheel-done").hidden = !item || state.wheelDone;
  }
  $("wheel-spin").addEventListener("click", () => {
    refreshDate();
    const state = read();
    if (spinning || state.wheelDone || state.spins >= SPINS) return;
    let pick = Math.floor(Math.random() * WHEEL.length);
    if (pick === state.wheel) pick = (pick + 1) % WHEEL.length;
    spinning = true;
    haptic("medium");
    sound("tap");
    write({ spins: state.spins + 1, wheel: pick });
    $("wheel-spin").disabled = true;
    $("wheel-done").hidden = true;
    $("wheel-result").textContent = "Aylanyapti…";
    const turns = calm.matches ? 0 : 5;
    angle = (Math.floor(angle / 360) + turns) * 360 - pick * SLICE;
    $("wheel").classList.toggle("spin", turns > 0);
    $("wheel").style.transform = `rotate(${angle}deg)`;
    window.setTimeout(() => {
      spinning = false;
      $("wheel").classList.remove("spin");
      renderWheel();
      haptic("success");
      sound("good");
    }, turns ? 3300 : 50);
  });
  $("wheel-done").addEventListener("click", () => {
    refreshDate();
    const state = read();
    if (state.wheel === null || state.wheelDone) { renderWheel(); return; }
    toast("Barakalla! +15 XP");
    haptic("success");
    sound("win");
    celebrateProgress();
    write({ wheelDone: true });
    renderWheel();
  });

  /* ---------- Kunlik viktorina ---------- */

  // Har kuni ro'yxatdan navbatdagi 5 ta savol olinadi.
  function questions() {
    const number = Math.round(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
    const start = (number * QUIZ_SIZE) % QUIZ.length;
    return Array.from({ length: QUIZ_SIZE }, (_, i) => {
      const [text, options, right, why] = QUIZ[(start + i) % QUIZ.length];
      // To'g'ri javob doim o'rtada turmasligi uchun variantlar suriladi.
      const shift = (number + i * 2) % options.length;
      return [text, options.map((_option, k) => options[(k + shift) % options.length]), (right - shift + options.length) % options.length, why];
    });
  }
  let shown = null; // Javobi ko'rsatilayotgan savol raqami
  function renderQuiz() {
    const state = read();
    const list = questions();
    const index = shown === null ? state.quiz.length : shown;
    $("quiz-count").textContent = `${Math.min(index + 1, QUIZ_SIZE)} / ${QUIZ_SIZE}`;
    $("quiz-dots").innerHTML = list.map((item, i) => `<i class="${i < state.quiz.length ? (state.quiz[i] === item[2] ? "right" : "wrong") : ""}"></i>`).join("");
    if (index >= QUIZ_SIZE) {
      const words = state.correct === QUIZ_SIZE ? "Hammasi to'g'ri! Ajoyib." : state.correct >= 3 ? "Yaxshi natija!" : "Bugun yangi narsa bilib oldingiz.";
      $("quiz-body").innerHTML = `<div class="quiz-score"><strong>${state.correct} / ${QUIZ_SIZE}</strong><p>${words} Ertaga yangi savollar bo'ladi.</p></div>`;
      return;
    }
    const [question, options, right, why] = list[index];
    const answered = shown !== null;
    $("quiz-body").innerHTML = `<p class="quiz-question">${question}</p><div class="quiz-options">${options.map((option, i) => {
      const mark = answered && i === right ? "right" : answered && i === state.quiz[index] ? "wrong" : "";
      return `<button type="button" class="quiz-option ${mark}" data-quiz="${i}" ${answered ? "disabled" : ""}>${option}<b aria-hidden="true">${mark ? Art(mark === "right" ? "check" : "cross") : ""}</b></button>`;
    }).join("")}</div>${answered ? `<p class="quiz-why"><strong>${state.quiz[index] === right ? "To'g'ri! +5 XP." : "Unchalik emas."}</strong> ${why}</p><button class="btn primary wide" type="button" data-quiz-next>${index + 1 < QUIZ_SIZE ? "Keyingi savol" : "Natijani ko'rish"}</button>` : ""}`;
  }
  $("quiz-body").addEventListener("click", (event) => {
    const option = event.target.closest("[data-quiz]");
    if (option && shown === null) {
      const before = dayKey(today);
      refreshDate();
      if (dayKey(today) !== before) return; // Yarim tunda savollar almashdi.
      const state = read();
      const index = state.quiz.length;
      if (index >= QUIZ_SIZE) return;
      const choice = Number(option.dataset.quiz);
      const right = choice === questions()[index][2];
      shown = index;
      write({ quiz: [...state.quiz, choice], correct: state.correct + (right ? 1 : 0) });
      haptic(right ? "success" : "light");
      sound(right ? "good" : "bad");
      renderQuiz();
      $("quiz-body").querySelector("[data-quiz-next]").focus({ preventScroll: true });
    } else if (event.target.closest("[data-quiz-next]")) {
      shown = null;
      renderQuiz();
      if (read().quiz.length === QUIZ_SIZE && read().correct === QUIZ_SIZE) { celebrateProgress(); sound("win"); }
    }
  });

  /* ---------- Xotira o'yini ---------- */

  const BEST_KEY = "sh-memory-best-v1";
  let cards = [];
  let open = [];
  let moves = 0;
  let round = 0;
  function renderMemoryInfo() {
    const best = Number(store.get(BEST_KEY)) || 0;
    $("memory-moves").textContent = moves;
    $("memory-best").textContent = best || "—";
  }
  function startMemory() {
    round += 1;
    cards = [...PAIRS, ...PAIRS].map((face) => ({ face, done: false }));
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    open = [];
    moves = 0;
    $("memory-grid").innerHTML = cards.map((card, i) => `<button type="button" class="memory-card" data-card="${i}" aria-label="${i + 1}-karta, yopiq"><span class="memory-face" aria-hidden="true">${Art(card.face)}</span></button>`).join("");
    $("memory-note").textContent = "Ikkita bir xil rasmni toping.";
    renderMemoryInfo();
  }
  function paintCard(index) {
    const element = $("memory-grid").children[index];
    const visible = cards[index].done || open.includes(index);
    element.classList.toggle("open", visible);
    element.classList.toggle("done", cards[index].done);
    element.setAttribute("aria-label", `${index + 1}-karta, ${visible ? NAMES[cards[index].face] : "yopiq"}`);
  }
  $("memory-grid").addEventListener("click", (event) => {
    const element = event.target.closest("[data-card]");
    if (!element) return;
    const index = Number(element.dataset.card);
    if (open.length === 2 || cards[index].done || open.includes(index)) return;
    haptic("light");
    sound("tap");
    open.push(index);
    paintCard(index);
    if (open.length < 2) return;
    moves += 1;
    renderMemoryInfo();
    const pair = open;
    if (cards[pair[0]].face === cards[pair[1]].face) {
      pair.forEach((i) => { cards[i].done = true; });
      open = [];
      pair.forEach(paintCard);
      sound("good");
      if (cards.every((card) => card.done)) finishMemory();
      return;
    }
    const current = round;
    window.setTimeout(() => {
      if (current !== round) return;
      open = [];
      pair.forEach(paintCard);
    }, 800);
  });
  function finishMemory() {
    refreshDate();
    const best = Number(store.get(BEST_KEY)) || 0;
    const record = !best || moves < best;
    if (record) save(BEST_KEY, String(moves));
    const first = !read().memory;
    $("memory-note").textContent = `${moves} yurishda topdingiz!${record ? " Bu yangi rekord." : ""}${first ? " +10 XP" : ""}`;
    haptic("success");
    sound("win");
    celebrateProgress();
    if (first) write({ memory: true });
    renderMemoryInfo();
  }
  $("memory-new").addEventListener("click", startMemory);

  /* ---------- Tezkor menyu ---------- */

  function renderQuick() {
    $("quick-water-count").textContent = `${water} / ${settings.waterGoal} stakan`;
    document.querySelectorAll("#quick-habits [data-habit]").forEach((button) => {
      button.setAttribute("aria-pressed", String(Boolean(day[button.dataset.habit])));
    });
  }
  $("quick-habits").innerHTML = HABITS.map((habit) => `<button type="button" class="quick-habit" data-habit="${habit.id}" aria-pressed="false" style="--tone:var(--${habit.tone})"><span class="icon">${icon(habit.icon)}</span><span>${habit.name}</span></button>`).join("");
  $("dock-add").addEventListener("click", () => {
    haptic("medium");
    renderQuick();
    $("quick-sheet").showModal();
    updateBackButton();
  });
  $("quick-sheet").addEventListener("close", updateBackButton);
  $("quick-sheet").addEventListener("click", (event) => {
    if (event.target === $("quick-sheet") || event.target.closest("[data-quick-close]")) $("quick-sheet").close();
  });
  $("quick-water").addEventListener("click", () => changeWater(1));
  $("quick-breath").addEventListener("click", () => { $("quick-sheet").close(); startSession(PROGRAMS[0]); });
  $("quick-chat").addEventListener("click", () => { $("quick-sheet").close(); openMehrChat(); });

  // Stakanning o'zini bossa ham suv qo'shiladi.
  const glass = document.querySelector(".water .glass");
  glass.addEventListener("click", () => changeWater(1));

  /* ---------- app.js bilan bog'lanish ---------- */

  let previous = { habits: 0, water: 0 };
  function snapshot() { previous = { habits: countHabits(day), water }; }
  function renderPlay() {
    shown = null;
    renderLevel(false);
    renderWheel();
    renderQuiz();
    renderMemoryInfo();
    renderQuick();
    snapshot();
  }
  window.onAppRender = renderPlay;
  window.onDayCommit = () => {
    if (water > previous.water) {
      sound("water");
      glass.classList.remove("splash");
      void glass.offsetWidth;
      glass.classList.add("splash");
    } else if (countHabits(day) > previous.habits) sound("good");
    renderLevel(true);
    renderQuick();
    snapshot();
  };

  buildWheel();
  startMemory();
  renderPlay();
}());
