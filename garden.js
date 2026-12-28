// Bog'im: har bir kun bitta daraxt. Oy sahnasi, yil ko'rinishi, zanjir himoyasi va oylik karta.
(function () {
  // Har oyning gullash rangi: yil davomida bog' o'zgarib boradi.
  const SEASONS = ["#bcd9ff", "#c9c6ff", "#ffb3c9", "#ff9fb8", "#ffd1dc", "#c6f36a", "#ffd35c", "#f3bd68", "#ffb07a", "#f28e78", "#e8a06b", "#bfe6ff"];
  const LEAVES = ["#7fb7a4", "#7fb7a4", "#7fd08a", "#6fcf86", "#5fc778", "#4dbb6e", "#4fb46a", "#66b661", "#a5b552", "#d99a4b", "#c98552", "#7fb7a4"];
  const Title = (text) => text[0].toUpperCase() + text.slice(1);
  let shown = null; // ochiq turgan oyning birinchi kuni

  const SYMBOLS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <symbol id="g0" viewBox="0 0 40 48"><ellipse cx="20" cy="43" rx="6" ry="2.500" fill="currentColor" opacity=".28"/></symbol>
    <symbol id="g1" viewBox="0 0 40 48"><ellipse cx="20" cy="44" rx="8" ry="2.500" opacity=".2"/><path d="M20 44V34" stroke="#8a6a4a" stroke-width="2.500" stroke-linecap="round"/><path fill="var(--leaf)" d="M20 36C13 36 10 32 10 27C16 27 20 30 20 36ZM20 34C20 28 24 25 30 25C30 31 26 34 20 34Z"/></symbol>
    <symbol id="g2" viewBox="0 0 40 48"><ellipse cx="20" cy="44" rx="10" ry="2.500" opacity=".2"/><path d="M20 44V28" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="24" r="9" fill="var(--leaf)"/><circle cx="14" cy="28" r="6" fill="var(--leaf)"/><circle cx="17" cy="21" r="2.500" fill="#fff" opacity=".35"/></symbol>
    <symbol id="g3" viewBox="0 0 40 48"><ellipse cx="20" cy="44" rx="12" ry="2.500" opacity=".2"/><path d="M20 44V24M20 34l-6-6M20 32l6-6" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="15" r="10" fill="var(--leaf)"/><circle cx="11" cy="23" r="8" fill="var(--leaf)"/><circle cx="29" cy="23" r="8" fill="var(--leaf)"/><circle cx="16" cy="12" r="3" fill="#fff" opacity=".35"/><circle cx="25" cy="19" r="2.500" fill="var(--bloom)"/></symbol>
    <symbol id="g4" viewBox="0 0 40 48"><ellipse cx="20" cy="44" rx="13" ry="2.500" opacity=".2"/><path d="M20 44V22M20 34l-7-7M20 32l7-7" stroke="#8a6a4a" stroke-width="3.500" stroke-linecap="round"/><circle cx="20" cy="13" r="11" fill="var(--bloom)"/><circle cx="10" cy="22" r="9" fill="var(--bloom)"/><circle cx="30" cy="22" r="9" fill="var(--bloom)"/><circle cx="20" cy="24" r="8" fill="var(--leaf)"/><g fill="#fff"><circle cx="14" cy="11" r="2"/><circle cx="25" cy="9" r="1.700"/><circle cx="7" cy="21" r="1.700"/><circle cx="32" cy="20" r="2"/><circle cx="20" cy="17" r="1.700"/></g></symbol>
  </defs></svg>`;
  document.body.insertAdjacentHTML("beforeend", SYMBOLS);

  const isFuture = (date) => date > today && dayKey(date) !== dayKey(today);
  const daysIn = (year, month) => new Date(year, month + 1, 0).getDate();
  function monthData(year, month) {
    const list = Array.from({ length: daysIn(year, month) }, (_, i) => {
      const date = new Date(year, month, i + 1);
      const future = isFuture(date);
      return { date, future, stage: future ? 0 : countHabits(readHabits(date)), water: future ? 0 : readWater(date) };
    });
    return {
      list,
      trees: list.filter((item) => item.stage).length,
      full: list.filter((item) => item.stage === HABITS.length).length,
      habits: list.reduce((sum, item) => sum + item.stage, 0),
      water: list.reduce((sum, item) => sum + item.water, 0),
    };
  }
  const colors = (month) => `--leaf:${LEAVES[month]};--bloom:${SEASONS[month]}`;

  function renderMonth() {
    const year = shown.getFullYear();
    const month = shown.getMonth();
    const data = monthData(year, month);
    $("garden-month").textContent = `${Title(MONTHS[month])} ${year}`;
    $("garden-next").disabled = isFuture(new Date(year, month + 1, 1));
    const offset = (shown.getDay() + 6) % 7;
    $("garden-field").style.cssText = colors(month);
    $("garden-field").innerHTML = `${"<span></span>".repeat(offset)}${data.list.map((item, i) => {
      const now = dayKey(item.date) === dayKey(today);
      const label = item.future ? "hali kelmagan" : `${item.stage} ta odat, ${item.water} stakan suv`;
      return `<button type="button" class="garden-day${now ? " now" : ""}" data-garden-day="${i + 1}" ${item.future ? "disabled" : ""} aria-label="${i + 1}-${MONTHS[month]}: ${label}" style="--i:${i}"><svg aria-hidden="true"><use href="#g${item.stage}"/></svg><small>${i + 1}</small></button>`;
    }).join("")}`;
    $("garden-trees").textContent = data.trees;
    $("garden-full").textContent = data.full;
    $("garden-water").textContent = data.water;
    $("garden-detail").textContent = data.trees ? "Kunni bosing: nima qilganingiz chiqadi." : "Bu oyda hali daraxt yo'q. Bitta odat belgilansa, nihol chiqadi.";
    $("garden-share").disabled = !data.trees;
  }
  function renderYear() {
    const year = shown.getFullYear();
    let total = 0;
    $("garden-year").innerHTML = MONTHS.map((name, month) => {
      const data = monthData(year, month);
      total += data.trees;
      const cells = data.list.map((item, i) => `<i data-stage="${item.future ? "x" : item.stage}"></i>`).join("");
      return `<button type="button" data-garden-month="${month}" aria-pressed="${month === shown.getMonth()}" aria-label="${name}: ${data.trees} ta daraxt" ${isFuture(new Date(year, month, 1)) ? "disabled" : ""} style="${colors(month)}"><strong>${name.slice(0, 3)}</strong><span>${cells}</span></button>`;
    }).join("");
    $("garden-year-title").textContent = `${year}-yil bog'i`;
    $("garden-year-count").textContent = `${total} daraxt`;
  }
  function renderShield() {
    const { length, shield } = streakInfo();
    const active = Boolean(shield) && today - shield < 8 * 86400000;
    $("shield-card").dataset.state = active ? "used" : length >= 3 ? "ready" : "off";
    $("shield-title").textContent = active ? "Himoya ishladi" : length >= 3 ? "Himoya tayyor" : "Himoya hali yopiq";
    $("shield-text").textContent = active
      ? `${formatDay(shield)} kuni o'tkazib yuborilgan, lekin ${length} kunlik zanjiringiz saqlandi.`
      : length >= 3 ? "Bir kun o'tkazib yuborsangiz ham, zanjir uzilmaydi. Haftasiga bir marta ishlaydi."
        : "Uch kun ketma-ket odat belgilang, keyin himoya o'zi yoqiladi.";
  }
  window.renderGarden = () => {
    if (!shown) shown = new Date(today.getFullYear(), today.getMonth(), 1);
    renderMonth();
    renderYear();
    renderShield();
  };
  function go(year, month) {
    const target = new Date(year, month, 1);
    if (isFuture(target)) return;
    haptic("select");
    shown = target;
    renderMonth();
    renderYear();
  }
  $("garden-prev").addEventListener("click", () => go(shown.getFullYear(), shown.getMonth() - 1));
  $("garden-next").addEventListener("click", () => go(shown.getFullYear(), shown.getMonth() + 1));
  $("garden-year").addEventListener("click", (event) => {
    const button = event.target.closest("[data-garden-month]");
    if (button) go(shown.getFullYear(), Number(button.dataset.gardenMonth));
  });
  $("garden-field").addEventListener("click", (event) => {
    const button = event.target.closest("[data-garden-day]");
    if (!button) return;
    const date = new Date(shown.getFullYear(), shown.getMonth(), Number(button.dataset.gardenDay));
    const habits = readHabits(date);
    const done = HABITS.filter((habit) => habits[habit.id]).map((habit) => habit.name.toLowerCase());
    document.querySelectorAll(".garden-day.picked").forEach((node) => node.classList.remove("picked"));
    button.classList.add("picked");
    haptic("select");
    $("garden-detail").textContent = `${Title(formatDay(date))}: ${done.length ? done.join(", ") : "odat belgilanmagan"}. Suv: ${readWater(date)} stakan.`;
  });

  /* ---------- Oylik karta ---------- */

  function drawTree(ctx, x, y, size, stage, leaf, bloom) {
    const u = size / 40;
    const dot = (cx, cy, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + (cx - 20) * u, y + (cy - 44) * u, r * u, 0, Math.PI * 2); ctx.fill(); };
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ctx.beginPath(); ctx.ellipse(x, y, (4 + stage * 2.4) * u, 2.4 * u, 0, 0, Math.PI * 2); ctx.fill();
    if (!stage) return;
    ctx.strokeStyle = "#8a6a4a"; ctx.lineCap = "round"; ctx.lineWidth = (2 + stage * 0.4) * u;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - (6 + stage * 4) * u); ctx.stroke();
    if (stage === 1) { dot(15.5, 32, 4.5, leaf); dot(24.5, 30, 4.5, leaf); return; }
    if (stage === 2) { dot(20, 24, 9, leaf); dot(14, 28, 6, leaf); return; }
    const color = stage === 4 ? bloom : leaf;
    dot(20, 14, 11, color); dot(10, 23, 8.5, color); dot(30, 23, 8.5, color); dot(20, 24, 8, leaf);
    if (stage === 4) [[14, 11], [25, 9], [7, 21], [32, 20], [20, 17]].forEach(([a, b]) => dot(a, b, 1.9, "#fff"));
  }
  $("garden-share").addEventListener("click", () => {
    const year = shown.getFullYear();
    const month = shown.getMonth();
    const data = monthData(year, month);
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    const font = "Onest, system-ui, sans-serif";
    const fill = (stops, x0, y0, x1, y1) => { const paint = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, color]) => paint.addColorStop(at, color)); return paint; };
    ctx.fillStyle = fill([[0, "#0b2a2c"], [0.55, "#134238"], [1, "#071512"]], 0, 0, 300, 1350);
    ctx.fillRect(0, 0, 1080, 1350);
    const glow = ctx.createRadialGradient(880, 150, 10, 880, 150, 420);
    glow.addColorStop(0, `${SEASONS[month]}66`); glow.addColorStop(1, `${SEASONS[month]}00`);
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 700);
    ctx.fillStyle = SEASONS[month]; ctx.beginPath(); ctx.arc(880, 150, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c6f36a"; ctx.font = `700 28px ${font}`; ctx.fillText("MENING BOG'IM", 72, 112);
    ctx.fillStyle = "#f4fbf0"; ctx.font = `800 92px ${font}`; ctx.fillText(Title(MONTHS[month]), 68, 212);
    ctx.fillStyle = "#a9c6b8"; ctx.font = `500 34px ${font}`; ctx.fillText(String(year), 72, 266);
    ctx.fillStyle = fill([[0, "#2c7056"], [1, "#143c31"]], 0, 330, 0, 1080);
    ctx.beginPath(); ctx.moveTo(0, 390); ctx.quadraticCurveTo(300, 300, 620, 352); ctx.quadraticCurveTo(880, 392, 1080, 330); ctx.lineTo(1080, 1090); ctx.quadraticCurveTo(540, 1150, 0, 1090); ctx.fill();
    const offset = (shown.getDay() + 6) % 7;
    const rows = Math.ceil((offset + data.list.length) / 7);
    const step = 640 / rows;
    data.list.forEach((item, i) => {
      const cell = offset + i;
      drawTree(ctx, 126 + (cell % 7) * 138, 452 + Math.floor(cell / 7) * step + 30, Math.min(118, step * 0.95), item.stage, LEAVES[month], SEASONS[month]);
    });
    [[data.trees, "daraxt"], [data.habits, "odat"], [data.water, "stakan suv"]].forEach(([value, label], i) => {
      const x = 72 + i * 320;
      ctx.fillStyle = "#f4fbf0"; ctx.font = `800 72px ${font}`; ctx.fillText(String(value), x, 1210);
      ctx.fillStyle = "#a9c6b8"; ctx.font = `500 28px ${font}`; ctx.fillText(label, x, 1252);
    });
    ctx.fillStyle = "#c6f36a"; ctx.font = `700 26px ${font}`; ctx.fillText("Sog'lom Hayot", 72, 1312);
    shareCard(canvas, `bogim-${year}-${month + 1}.png`, "Mening bog'im", `${Title(MONTHS[month])}: ${data.trees} ta daraxt, ${data.habits} ta odat, ${data.water} stakan suv. Sog'lom Hayot`);
  });

  // Himoya kecha ishlagan bo'lsa, bir marta xabar beriladi.
  const { length, shield } = streakInfo();
  const NOTICE_KEY = "sh-shield-notice-v1";
  if (shield && dayKey(shield) === dayKey(shiftDay(today, -1)) && store.get(NOTICE_KEY) !== dayKey(today)) {
    store.set(NOTICE_KEY, dayKey(today));
    window.setTimeout(() => toast(`Kecha o'tkazib yuborildi, himoya ${length} kunlik zanjirni saqladi!`), 3600);
  }
  const { onAppRender, onDayCommit } = window;
  const refresh = () => { if (currentTab === "garden") window.renderGarden(); };
  window.onAppRender = () => { onAppRender(); refresh(); };
  window.onDayCommit = () => { onDayCommit(); refresh(); };
}());
