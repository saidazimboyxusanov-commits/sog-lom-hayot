// Qo'shimcha bo'limlar: sokin tovushlar, foydali taomlar, kundalik. app.js dan keyin yuklanadi.
(function () {
  /* ---------- Sokin tovushlar (internet kerak emas, brauzerning o'zi hosil qiladi) ---------- */

  const SOUNDS = [
    { id: "rain", icon: "rain", name: "Yomg'ir", hint: "Bir maromda", type: "highpass", freq: 900, gain: 0.16 },
    { id: "sea", icon: "sea", name: "Dengiz", hint: "Sekin to'lqin", type: "lowpass", freq: 520, gain: 0.55, wave: 0.1 },
    { id: "wind", icon: "wind", name: "Shamol", hint: "Yumshoq esadi", type: "bandpass", freq: 420, gain: 0.7, wave: 0.07, sweep: 220 },
    { id: "snow", icon: "snow", name: "Qorli kecha", hint: "Chuqur va tinch", type: "lowpass", freq: 210, gain: 0.95, wave: 0.05 },
    { id: "fire", icon: "fire", name: "Gulxan", hint: "Chirsillagan olov", type: "lowpass", freq: 300, gain: 0.6, crackle: true },
    { id: "stream", icon: "stream", name: "Soy", hint: "Oqayotgan suv", type: "bandpass", freq: 1500, gain: 0.35, wave: 0.45, sweep: 500 },
  ];
  let audio = null;
  let noise = null;
  let current = null; // { id, master, stop }
  let volume = 0.6;
  let timer = null;
  let endsAt = 0;
  let minutes = 0;

  function noiseBuffer() {
    if (noise) return noise;
    const length = audio.sampleRate * 6;
    noise = audio.createBuffer(1, length, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    // Takrorlanish joyi eshitilmasligi uchun oxiri boshiga silliq ulanadi.
    const fade = Math.floor(audio.sampleRate * 0.2);
    for (let i = 0; i < fade; i += 1) data[length - fade + i] = data[length - fade + i] * (1 - i / fade) + data[i] * (i / fade);
    return noise;
  }

  function play(item) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { toast("Bu qurilmada tovush chiqarib bo'lmadi."); return; }
    audio = audio || new Audio();
    if (audio.state === "suspended") audio.resume();
    stop();
    const master = audio.createGain();
    master.gain.setValueAtTime(0.0001, audio.currentTime);
    master.gain.linearRampToValueAtTime(volume, audio.currentTime + 1.2);
    master.connect(audio.destination);
    const source = audio.createBufferSource();
    source.buffer = noiseBuffer();
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = item.type;
    filter.frequency.value = item.freq;
    const level = audio.createGain();
    level.gain.value = item.gain;
    source.connect(filter).connect(level).connect(master);
    source.start();
    const nodes = [source];
    if (item.wave) {
      const lfo = audio.createOscillator();
      const depth = audio.createGain();
      lfo.frequency.value = item.wave;
      depth.gain.value = item.gain * 0.55;
      lfo.connect(depth).connect(level.gain);
      if (item.sweep) {
        const sweep = audio.createGain();
        sweep.gain.value = item.sweep;
        lfo.connect(sweep).connect(filter.frequency);
      }
      lfo.start();
      nodes.push(lfo);
    }
    let crackle = null;
    if (item.crackle) {
      crackle = window.setInterval(() => {
        if (Math.random() > 0.55) return;
        const pop = audio.createBufferSource();
        const tone = audio.createBiquadFilter();
        const gain = audio.createGain();
        pop.buffer = noiseBuffer();
        tone.type = "bandpass";
        tone.frequency.value = 1200 + Math.random() * 2600;
        gain.gain.setValueAtTime(0.1 + Math.random() * 0.35, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.05);
        pop.connect(tone).connect(gain).connect(master);
        pop.start(0, Math.random() * 5, 0.06);
      }, 130);
    }
    current = {
      id: item.id,
      master,
      stop() {
        window.clearInterval(crackle);
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(0, audio.currentTime, 0.15);
        nodes.forEach((node) => node.stop(audio.currentTime + 0.9));
      },
    };
    startTimer();
    render();
  }

  function stop() {
    if (current) current.stop();
    current = null;
    window.clearInterval(timer);
    timer = null;
    render();
  }

  function startTimer() {
    window.clearInterval(timer);
    timer = null;
    if (!minutes || !current) return;
    endsAt = Date.now() + minutes * 60000;
    timer = window.setInterval(() => {
      if (Date.now() >= endsAt) { stop(); toast("Taymer tugadi. Yaxshi dam oling."); } else renderStatus();
    }, 1000);
  }

  function renderStatus() {
    const item = current && SOUNDS.find((sound) => sound.id === current.id);
    let text = "Tovushni tanlang. Boshqa bo'limga o'tsangiz ham davom etadi.";
    if (item) {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      text = `${item.name} yangrayapti${timer ? ` · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} qoldi` : ""}`;
    }
    $("relax-status").textContent = text;
  }

  function render() {
    document.querySelectorAll("[data-sound]").forEach((button) => {
      button.setAttribute("aria-pressed", String(Boolean(current && current.id === button.dataset.sound)));
    });
    document.querySelectorAll("[data-sound-timer]").forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.soundTimer) === minutes));
    });
    $("relax-stop").hidden = !current;
    renderStatus();
  }

  $("sound-grid").innerHTML = SOUNDS.map((item) => `<button class="sound-tile" type="button" data-sound="${item.id}" aria-pressed="false">
    <span class="sound-icon" aria-hidden="true">${Art(item.icon)}</span><strong>${item.name}</strong><small>${item.hint}</small><span class="sound-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>`).join("");
  $("sound-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-sound]");
    if (!button) return;
    haptic("light");
    if (current && current.id === button.dataset.sound) stop();
    else play(SOUNDS.find((item) => item.id === button.dataset.sound));
  });
  $("sound-timers").addEventListener("click", (event) => {
    const button = event.target.closest("[data-sound-timer]");
    if (!button) return;
    haptic("select");
    minutes = Number(button.dataset.soundTimer);
    startTimer();
    render();
  });
  $("sound-volume").addEventListener("input", (event) => {
    volume = Number(event.target.value) / 100;
    event.target.style.setProperty("--fill", `${event.target.value}%`);
    if (current) {
      current.master.gain.cancelScheduledValues(audio.currentTime);
      current.master.gain.setTargetAtTime(volume, audio.currentTime, 0.05);
    }
  });
  $("sound-volume").style.setProperty("--fill", "60%");
  $("relax-stop").addEventListener("click", stop);
  window.Relax = { play: (id) => play(SOUNDS.find((item) => item.id === id)), stop }; // mehr.js uchun
  render();

  /* ---------- Foydali taomlar ---------- */

  const RECIPES = [
    { kind: "morning", icon: "porridge", name: "Olmali suli bo'tqasi", time: 10, items: ["4 osh qoshiq suli yormasi", "1 stakan sut yoki suv", "yarimta olma", "bir chimdim dolchin"], steps: ["Sulini sut yoki suvda 5–7 daqiqa past olovda pishiring.", "To'g'ralgan olma va dolchin qo'shing."] },
    { kind: "morning", icon: "egg", name: "Sabzavotli quymoq", time: 12, items: ["2 ta tuxum", "1 ta pomidor", "yarimta bulg'or qalampiri", "ko'katlar"], steps: ["Sabzavotni ozroq yog'da 3 daqiqa qovuring.", "Tuxumni quyib, to'liq qotguncha pishiring. Ko'kat seping."] },
    { kind: "lunch", icon: "soup", name: "Moshxo'rda", time: 50, items: ["1 stakan mosh", "yarim stakan guruch", "1 ta sabzi, 1 ta piyoz", "qatiq va ko'kat"], steps: ["Piyoz va sabzini yengil qovurib, suv va moshni soling.", "Mosh yorilgach, guruchni qo'shib yumshaguncha pishiring.", "Qatiq va ko'kat bilan torting."] },
    { kind: "lunch", icon: "chickpea", name: "No'xatli salat", time: 10, items: ["1 stakan pishgan no'xat", "2 ta bodring, 2 ta pomidor", "piyoz va ko'kat", "limon sharbati, 1 osh qoshiq yog'"], steps: ["Hammasini to'g'rab, no'xat bilan aralashtiring.", "Limon va yog' quyib torting."] },
    { kind: "dinner", icon: "fish", name: "Pechda baliq va sabzavot", time: 35, items: ["2 bo'lak baliq filesi", "2 ta kartoshka, 1 ta sabzi", "limon, ozroq tuz"], steps: ["Sabzavotni to'g'rab, 200° pechda 15 daqiqa pishiring.", "Ustiga baliq va limon qo'yib, yana 15–18 daqiqa, baliq oson ajraladigan bo'lguncha pishiring."] },
    { kind: "dinner", icon: "chicken", name: "Tovuqli grechka", time: 30, items: ["1 stakan grechka", "200 gramm tovuq filesi", "1 ta sabzi, 1 ta piyoz"], steps: ["Tovuq va sabzavotni ozroq yog'da qovuring.", "Grechka va 2 stakan suv qo'shib, qopqoq ostida 18–20 daqiqa dimlang. Tovuq ichi oqarib pishganini tekshiring."] },
    { kind: "snack", icon: "yogurt", name: "Mevali qatiq", time: 3, items: ["1 piyola qatiq", "mavsumiy meva", "1 choy qoshiq maydalangan yong'oq"], steps: ["Mevani to'g'rab, qatiqqa aralashtiring.", "Ustiga yong'oq seping. Yong'oqqa allergiya bo'lsa, qo'shmang."] },
    { kind: "snack", icon: "carrot", name: "Sabzi va no'xat pastasi", time: 8, items: ["1 stakan pishgan no'xat", "1 osh qoshiq yog', limon sharbati", "2 ta sabzi"], steps: ["No'xatni yog' va limon bilan ezib, pasta qiling.", "Sabzini tayoqcha qilib to'g'rab, pastaga botirib yeng."] },
  ];
  const KINDS = [["all", "Hammasi"], ["morning", "Nonushta"], ["lunch", "Tushlik"], ["dinner", "Kechki"], ["snack", "Tamaddi"]];
  let kind = "all";
  function renderRecipes() {
    $("recipe-filter").innerHTML = KINDS.map(([id, label]) => `<button class="chip" type="button" data-recipe-kind="${id}" aria-pressed="${id === kind}">${label}</button>`).join("");
    $("recipe-list").innerHTML = RECIPES.map((item, index) => (kind === "all" || item.kind === kind ? `<details class="card recipe">
      <summary><span class="recipe-icon" aria-hidden="true">${Art(item.icon)}</span><span><strong>${item.name}</strong><small>${KINDS.find(([id]) => id === item.kind)[1]} · ${item.time} daqiqa</small></span><svg class="chev" aria-hidden="true"><use href="#i-right"/></svg></summary>
      <h3>Kerak bo'ladi</h3><ul>${item.items.map((text) => `<li>${text}</li>`).join("")}</ul>
      <h3>Tayyorlash</h3><ol>${item.steps.map((text) => `<li>${text}</li>`).join("")}</ol>
      <button class="btn primary wide" type="button" data-recipe-goal="${index}">Maqsadlarimga qo'shish</button>
    </details>` : "")).join("");
  }
  $("recipe-filter").addEventListener("click", (event) => {
    const button = event.target.closest("[data-recipe-kind]");
    if (!button) return;
    haptic("select");
    kind = button.dataset.recipeKind;
    renderRecipes();
    $("recipe-filter").querySelector(`[data-recipe-kind="${kind}"]`).focus({ preventScroll: true });
  });
  $("recipe-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-recipe-goal]");
    if (button) addCustomGoal(`${RECIPES[button.dataset.recipeGoal].name} tayyorlash`);
  });
  renderRecipes();

  /* ---------- Kundalik: faqat shu qurilmada ---------- */

  const JOURNAL_KEY = "sh-journal-v1";
  const MAX_ENTRIES = 200;
  const PROMPTS = [
    "Bugun nimadan xursand bo'ldingiz?", "Kimga rahmat aytgingiz keladi?", "Bugun o'zingiz uchun nima qildingiz?",
    "Qaysi kichik ish yaxshi chiqdi?", "Ertaga nimani osonroq qilmoqchisiz?", "Bugun nima sizni tinchlantirdi?", "Shu haftadan nimani eslab qolasiz?",
  ];
  function entries() {
    try {
      const list = JSON.parse(store.get(JOURNAL_KEY) || "[]");
      return Array.isArray(list) ? list.filter((item) => item && typeof item.id === "string" && typeof item.text === "string" && Number.isFinite(item.at)) : [];
    } catch { return []; }
  }
  function renderJournal() {
    $("journal-prompt").textContent = PROMPTS[new Date().getDay()];
    const list = entries();
    $("journal-count").textContent = `${list.length} ta`;
    $("journal-list").innerHTML = list.length ? list.map((item) => `<article class="card journal-entry"><time>${formatDay(new Date(item.at))}</time><p>${escapeText(item.text)}</p>
      <button class="goal-delete" type="button" data-journal-delete="${escapeText(item.id)}" aria-label="Yozuvni o'chirish">×</button></article>`).join("")
      : '<div class="empty-state">Hali yozuv yo\'q. Bir gap ham yetarli.</div>';
  }
  $("journal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = $("journal-text").value.trim();
    if (!text) return;
    const list = entries();
    if (list.length >= MAX_ENTRIES) { toast(`Ko'pi bilan ${MAX_ENTRIES} ta yozuv. Eskisini o'chirib, qayta urining.`); return; }
    const saved = store.set(JOURNAL_KEY, JSON.stringify([{ id: `${Date.now()}`, at: Date.now(), text }, ...list]));
    $("journal-text").value = "";
    haptic("success");
    renderJournal();
    toast(saved ? "Yozuv saqlandi." : "Qurilma xotirasi yopiq: yozuv faqat ilova yopilguncha turadi.");
  });
  $("journal-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-journal-delete]");
    if (!button) return;
    const remove = () => {
      store.set(JOURNAL_KEY, JSON.stringify(entries().filter((item) => item.id !== button.dataset.journalDelete)));
      renderJournal();
    };
    const question = "Bu yozuv o'chirilsinmi?";
    if (versionAtLeast("6.2")) tg.showConfirm(question, (yes) => { if (yes) remove(); });
    else if (window.confirm(question)) remove();
  });
  renderJournal();

  /* ---------- Qor rejimlari oynasi ---------- */

  const sheet = $("snow-sheet");
  function renderSnow() {
    const state = Snow.state();
    $("snow-modes").innerHTML = Snow.MODES.map((mode) => `<button class="snow-mode-tile" type="button" data-snow-mode="${mode.id}" aria-pressed="${state.enabled && state.mode === mode.id}"><span aria-hidden="true">${Art(mode.icon)}</span><strong>${mode.name}</strong><small>${mode.hint}</small></button>`).join("");
    $("snow-game").checked = state.game;
    $("snow-off").hidden = !state.enabled;
  }
  const openSnow = () => { haptic("light"); renderSnow(); sheet.showModal(); updateBackButton(); };
  $("snow-toggle").addEventListener("click", openSnow);
  $("open-snow").addEventListener("click", openSnow);
  $("snow-modes").addEventListener("click", (event) => {
    const button = event.target.closest("[data-snow-mode]");
    if (!button) return;
    haptic("select");
    Snow.setMode(button.dataset.snowMode);
    renderSnow();
  });
  $("snow-game").addEventListener("change", (event) => { Snow.setGame(event.target.checked); renderSnow(); });
  $("snow-off").addEventListener("click", () => { Snow.off(); renderSnow(); });
  $("snow-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (event) => { if (event.target === sheet) sheet.close(); });
  sheet.addEventListener("close", updateBackButton);
}());
