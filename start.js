// Kirish sahnasi, ilovani telefonga o'rnatish va internetsiz ishlash.
(function () {
  /* ---------- Kunning birinchi kirishi ---------- */

  const SEEN_KEY = "sh-welcome-seen-v1";
  const DAY_KEY = "sh-welcome-day-v1";
  const screen = $("welcome-screen");
  const first = store.get(SEEN_KEY) !== "yes";

  function greetAgain() {
    const hour = new Date().getHours();
    const name = store.get("sh-mehr-name-v1");
    const streak = streakLength();
    const hello = hour < 5 ? "Xayrli tun" : hour < 11 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";
    const title = $("welcome-title");
    const line = document.createElement("em");
    line.textContent = name ? `${name}!` : "yana birgamiz!";
    title.replaceChildren(`${hello},`, document.createElement("br"), line);
    screen.querySelector(".welcome-eyebrow").textContent = formatDay(today).toUpperCase();
    screen.querySelector(".welcome-copy").textContent = streak
      ? `Zanjiringiz ${streak} kun. Bugun bog'ingizga yangi daraxt ekamiz.`
      : "Bugun yangi urug' ekamiz. Bitta kichik odat yetarli.";
    screen.querySelector(".welcome-privacy").hidden = true;
  }
  // Bot tugmasidan kelgan odam kerakli bo'limga to'g'ridan-to'g'ri tushadi.
  if (first) screen.hidden = false;
  else if (!launchedByLink && store.get(DAY_KEY) !== dayKey(today)) { greetAgain(); screen.hidden = false; }
  if (!screen.hidden) document.body.classList.add("welcoming");

  /* ---------- "Bugunni boshlash": urug' tushadi, daraxt o'sadi, sayt ochiladi ---------- */

  const CROWNS = [[128, 176, 40, "#f3bd68"], [168, 112, 46, "#f28e78"], [236, 108, 48, "#5fd3bd"], [276, 172, 40, "#a5b8ff"], [202, 156, 44, "#c6f36a"]];
  const flower = (x, y, delay) => `<g transform="translate(${x} ${y})"><g class="enter-flower" style="--d:${delay}ms">${[0, 72, 144, 216, 288].map((angle) => `<ellipse cy="-8" rx="5.500" ry="8" transform="rotate(${angle})"/>`).join("")}<circle r="4.500"/></g></g>`;
  const SCENE = `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs><radialGradient id="enter-glow"><stop offset="0" stop-color="#c6f36a" stop-opacity=".5"/><stop offset="1" stop-color="#c6f36a" stop-opacity="0"/></radialGradient></defs>
    <circle class="enter-glow" cx="202" cy="180" r="190" fill="url(#enter-glow)"/>
    ${[0, 1, 2].map((i) => `<ellipse class="enter-ring" style="--i:${i}" cx="202" cy="330" rx="120" ry="24"/>`).join("")}
    <ellipse class="enter-soil" cx="202" cy="332" rx="92" ry="15"/>
    <g fill="none" stroke="#b98d63" stroke-linecap="round">
      <path class="enter-limb" pathLength="1" style="--d:520ms" stroke-width="17" d="M202 330C198 286 206 244 202 178"/>
      <path class="enter-limb" pathLength="1" style="--d:850ms" stroke-width="9" d="M203 262C178 246 150 226 132 186"/>
      <path class="enter-limb" pathLength="1" style="--d:850ms" stroke-width="9" d="M203 254C230 240 258 220 272 184"/>
      <path class="enter-limb" pathLength="1" style="--d:980ms" stroke-width="7" d="M202 208C192 176 180 150 170 122M203 200C212 170 224 146 234 118"/>
    </g>
    ${CROWNS.map(([x, y, r, color], i) => `<g transform="translate(${x} ${y})"><g class="enter-crown" style="--d:${1080 + i * 90}ms" fill="${color}"><circle r="${r}"/><circle cx="${-r * 0.6}" cy="${r * 0.25}" r="${r * 0.62}"/><circle cx="${r * 0.6}" cy="${r * 0.2}" r="${r * 0.62}"/><circle cx="${-r * 0.3}" cy="${-r * 0.35}" r="${r * 0.3}" fill="#fff" opacity=".35"/></g></g>`).join("")}
    ${[[122, 170], [172, 100], [238, 96], [282, 166], [204, 152], [150, 146], [256, 142]].map(([x, y], i) => flower(x, y, 1520 + i * 60)).join("")}
  </svg><strong></strong>`;

  let leaving = false;
  function finish() {
    screen.hidden = true;
    screen.classList.remove("entering", "opening");
    screen.querySelector(".enter-stage")?.remove();
    document.body.classList.remove("welcoming");
  }
  function open() {
    screen.classList.add("opening");
    document.body.classList.add("arriving");
    window.setTimeout(finish, 850);
    window.setTimeout(() => document.body.classList.remove("arriving"), 1500);
  }
  $("welcome-start").addEventListener("click", (event) => {
    if (leaving) return;
    leaving = true;
    store.set(SEEN_KEY, "yes");
    store.set(DAY_KEY, dayKey(today));
    haptic("medium");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }

    const stage = document.createElement("div");
    stage.className = "enter-stage";
    stage.innerHTML = SCENE;
    stage.querySelector("strong").textContent = first ? "Birinchi daraxtingiz ekildi" : "Bugungi daraxt ekildi";
    screen.append(stage);
    // Urug' aynan bosilgan tugmadan uchib chiqadi.
    const from = event.currentTarget.getBoundingClientRect();
    const box = stage.querySelector("svg").getBoundingClientRect();
    const to = { x: box.left + box.width * 0.505, y: box.top + box.height * 0.82 };
    const seed = document.createElement("i");
    seed.className = "enter-seed";
    seed.style.left = `${to.x}px`;
    seed.style.top = `${to.y}px`;
    stage.append(seed);
    const dx = from.left + from.width / 2 - to.x;
    const dy = from.top + from.height / 2 - to.y;
    seed.animate?.([
      { transform: `translate(${dx}px,${dy}px) scale(4)`, opacity: 0 },
      { transform: `translate(${dx * 0.6}px,${Math.min(dy, 0) - 150}px) scale(1.7) rotate(160deg)`, opacity: 1, offset: 0.5 },
      { transform: "translate(0,0) scale(1) rotate(360deg)", opacity: 1, offset: 0.92 },
      { transform: "translate(0,8px) scale(.2) rotate(360deg)", opacity: 0 },
    ], { duration: 640, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
    screen.classList.add("entering");

    const timer = window.setTimeout(next, 2700);
    let opened = false;
    function next() {
      if (opened) return;
      opened = true;
      window.clearTimeout(timer);
      haptic("success");
      open();
    }
    window.setTimeout(() => screen.addEventListener("click", next, { once: true }), 300); // Bosilsa, kutmasdan ochiladi.
  });

  /* ---------- Telefonga o'rnatish ---------- */

  const button = $("install-app");
  const note = $("install-note");
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  let prompt = null;
  const canTelegram = versionAtLeast("8.0") && typeof tg.addToHomeScreen === "function";
  function paintInstall() {
    button.hidden = standalone || !(prompt || canTelegram);
    if (standalone) note.textContent = "Ilova o'rnatilgan. Internetsiz ham ochiladi.";
    else if (prompt || canTelegram) note.textContent = "Bosh ekranga qo'shiladi, internetsiz ham ochiladi.";
    else if (/iPhone|iPad/.test(navigator.userAgent)) note.textContent = "Safari'da ochib, «Ulashish» tugmasini, keyin «Bosh ekranga qo'shish»ni bosing.";
    else note.textContent = "Brauzer menyusini oching va «Ilovani o'rnatish» yoki «Bosh ekranga qo'shish»ni tanlang.";
  }
  window.addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); prompt = event; paintInstall(); });
  window.addEventListener("appinstalled", () => { prompt = null; paintInstall(); toast("Ilova o'rnatildi!"); });
  button.addEventListener("click", async () => {
    if (canTelegram) { tg.addToHomeScreen(); return; }
    if (!prompt) return;
    const request = prompt;
    prompt = null; // Brauzer bitta so'rovni faqat bir marta ko'rsatadi.
    await request.prompt();
    paintInstall();
  });
  paintInstall();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Oflayn rejim yoqilmadi", error));
  }
}());
