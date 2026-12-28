// Animatsiyalar. Faqat transform va opacity ishlatiladi: telefonda ham silliq.
// Tizimda "harakatni kamaytirish" yoqilgan bo'lsa, hech biri ishlamaydi.
(function () {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canMove = () => !calm.matches && typeof document.body.animate === "function";
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const center = (element) => { const box = element.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2, seen: box.width > 0 && box.bottom > 0 && box.top < window.innerHeight }; };
  const layer = document.createElement("div");
  layer.className = "motion-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  function sprite(className, x, y, color) {
    const node = document.createElement("i");
    node.className = className;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    if (color) node.style.setProperty("--c", color);
    // Ochiq oyna (dialog) hamma narsadan ustun turadi, shuning uchun uchqun uning ichiga qo'yiladi.
    (document.querySelector("dialog[open]") || layer).append(node);
    return node;
  }
  function fly(node, frames, options) {
    const animation = node.animate(frames, options);
    animation.onfinish = () => node.remove();
    animation.oncancel = () => node.remove();
  }

  /* ---------- Bo'limlar navbat bilan paydo bo'ladi ---------- */

  const seen = new WeakSet();
  const reveal = new IntersectionObserver((entries) => {
    let order = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      reveal.unobserve(entry.target);
      if (!canMove()) return;
      entry.target.animate(
        [{ opacity: 0, transform: "translateY(26px) scale(.97)" }, { opacity: 1, transform: "none" }],
        { duration: 620, delay: Math.min(order, 7) * 65, easing: EASE, fill: "backwards" },
      );
      order += 1;
    });
  }, { rootMargin: "0px 0px -5% 0px" });
  const PARTS = ".level-card, .shortcuts > *, .missions, .stack > section, .stack > .stats > *, .stack > .card, .program, .sound-tile, .recipe, .achievement-card, .journal-entry, .goal-template-grid > *";
  function watch(name) {
    document.querySelectorAll(`[data-view="${name}"]`).forEach((view) => view.querySelectorAll(PARTS).forEach((part) => { seen.delete(part); reveal.unobserve(part); reveal.observe(part); }));
  }

  /* ---------- Raqamlar noldan sanab chiqadi ---------- */

  function countUp(element) {
    const target = Number(element.textContent);
    if (!canMove() || !Number.isInteger(target) || target < 2) return;
    const start = performance.now();
    let last = element.textContent;
    const step = (now) => {
      if (element.textContent !== last) return; // Boshqa kod yangi qiymat yozdi.
      const share = Math.min(1, Math.max(0, now - start) / 800);
      last = String(Math.round(target * (1 - (1 - share) ** 3)));
      element.textContent = last;
      if (share < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Pastki menyudagi sirg'aluvchi belgi ---------- */

  const dock = document.querySelector(".dock");
  const pill = document.createElement("i");
  pill.className = "dock-pill";
  pill.setAttribute("aria-hidden", "true");
  dock.prepend(pill);
  function movePill() {
    const active = dock.querySelector("[aria-current]");
    pill.style.opacity = active ? 1 : 0;
    if (active) pill.style.transform = `translateX(${active.offsetLeft + active.offsetWidth / 2 - 30}px)`;
  }
  window.addEventListener("resize", movePill);

  window.onTabOpen = (name) => {
    movePill();
    watch(name);
    document.querySelectorAll(`[data-view="${name}"] .stats strong`).forEach(countUp);
  };

  /* ---------- Uchqunlar, uchuvchi gulbarg, suv tomchisi ---------- */

  function burst(x, y, color, count = 12) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const distance = 26 + Math.random() * 34;
      const node = sprite(i % 3 ? "spark" : "petal", x, y, color);
      fly(node, [
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(1) rotate(${angle * 90}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * distance * 1.25}px), calc(-50% + ${Math.sin(angle) * distance * 1.25 + 24}px)) scale(0)`, opacity: 0 },
      ], { duration: 620 + Math.random() * 260, easing: "cubic-bezier(.15,.7,.3,1)" });
    }
  }
  function floatText(x, y, text) {
    const node = sprite("float-text", x, y);
    node.textContent = text;
    fly(node, [
      { transform: "translate(-50%,-50%) scale(.6)", opacity: 0 },
      { transform: "translate(-50%,-130%) scale(1.08)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%,-290%) scale(1)", opacity: 0 },
    ], { duration: 1200, easing: "ease-out" });
  }
  function travel(from, to, className, color, done) {
    const node = sprite(className, from.x, from.y, color);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const animation = node.animate([
      { transform: "translate(-50%,-50%) scale(.7) rotate(0)" },
      { transform: `translate(calc(-50% + ${dx * 0.45 - 40}px), calc(-50% + ${dy * 0.55 - 50}px)) scale(1.5) rotate(200deg)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.8) rotate(380deg)` },
    ], { duration: 760, easing: "cubic-bezier(.4,.1,.3,1)" });
    animation.onfinish = () => { node.remove(); done(); };
    animation.oncancel = () => node.remove();
  }

  // app.js o'z ishini bajarib bo'lgach ishlaydi, shuning uchun aria-pressed yangi holatda.
  document.addEventListener("click", (event) => {
    if (!canMove()) return;
    const habit = event.target.closest("button[data-habit]");
    if (habit && habit.getAttribute("aria-pressed") === "true") {
      const from = center(habit.querySelector(".tick") || habit.querySelector(".icon") || habit);
      const color = getComputedStyle(habit).getPropertyValue("--tone");
      burst(from.x, from.y, color);
      floatText(from.x - 20, from.y - 8, "+10 XP");
      const branch = document.querySelector(`#plate [data-plate-habit="${habit.dataset.habit}"] .crown`);
      const to = branch && center(branch);
      if (to && to.seen && !document.querySelector("dialog[open]")) travel(from, to, "petal big", color, () => burst(to.x, to.y, color, 8));
      return;
    }
    const drop = event.target.closest("#water-add, #quick-water, .water .glass");
    if (drop) {
      const from = center(drop);
      const glass = center(document.querySelector(".water .glass"));
      floatText(from.x, from.y - 18, "+1");
      if (glass.seen && !document.querySelector("dialog[open]")) {
        fly(sprite("drop", glass.x, glass.y - 74), [
          { transform: "translate(-50%,0) scale(.4)", opacity: 0 },
          { transform: "translate(-50%,8px) scale(1)", opacity: 1, offset: 0.3 },
          { transform: "translate(-50%,72px) scale(.9,1.15)", opacity: 1, offset: 0.92 },
          { transform: "translate(-50%,76px) scale(1.7,.2)", opacity: 0 },
        ], { duration: 560, easing: "cubic-bezier(.5,0,.9,.6)" });
      }
      return;
    }
    const check = event.target.closest("[data-task], [data-goal-toggle], [data-mood]");
    if (check) {
      const point = event.clientX ? { x: event.clientX, y: event.clientY } : center(check); // Klaviatura bilan bosilsa, koordinata yo'q.
      // Ro'yxat qayta chizilgani uchun yangi holat saqlangan elementdan emas, sahifadan o'qiladi.
      const fresh = check.dataset.task ? document.querySelector(`[data-task="${check.dataset.task}"]`)
        : check.dataset.goalToggle ? document.querySelector(`[data-goal-toggle="${CSS.escape(check.dataset.goalToggle)}"]`) : check;
      if (fresh && fresh.getAttribute("aria-pressed") === "true") burst(point.x, point.y, "var(--glow)", 9);
    }
  });

  /* ---------- Bosilganda to'lqin ---------- */

  document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".btn, .chip, .shortcuts button, .sound-tile, .snow-mode-tile, .wear-tile");
    if (!button || button.disabled || !canMove()) return;
    const box = button.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2.2;
    const wave = document.createElement("i");
    wave.className = "ripple";
    wave.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
    button.append(wave);
    fly(wave, [{ transform: "scale(0)", opacity: 0.35 }, { transform: "scale(1)", opacity: 0 }], { duration: 650, easing: "ease-out" });
  }, { passive: true });

  /* ---------- Gulbarg yomg'iri va yangi daraja ---------- */

  window.petalRain = () => {
    if (!canMove()) return;
    const colors = ["#f3bd68", "#f28e78", "#5fd3bd", "#a5b8ff", "#ffb3c4", "#c6f36a"];
    for (let i = 0; i < 34; i += 1) {
      const node = sprite("petal rain", Math.random() * window.innerWidth, -20, colors[i % colors.length]);
      const drift = (Math.random() - 0.5) * 180;
      const turn = (Math.random() - 0.5) * 900;
      fly(node, [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${drift}px,${window.innerHeight * 0.55}px) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${drift * 0.3}px,${window.innerHeight + 50}px) rotate(${turn}deg)`, opacity: 0.6 },
      ], { duration: 2400 + Math.random() * 1900, delay: Math.random() * 650, fill: "backwards", easing: "linear" });
    }
  };
  window.showLevelUp = (level, name) => {
    if (!canMove()) return;
    const node = document.createElement("div");
    node.className = "level-up";
    node.innerHTML = `<div class="level-rays"></div><div class="level-medal">${Art("medal")}<b>${level}</b></div><strong>Yangi daraja!</strong><span>${name}</span>`;
    (document.querySelector("dialog[open]") || layer).append(node);
    fly(node, [
      { opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.14 },
      { opacity: 1, transform: "scale(1)", offset: 0.85 }, { opacity: 0, transform: "scale(1.08)" },
    ], { duration: 2900, easing: "ease-out" });
    window.petalRain();
  };

  /* ---------- Mavzu bosilgan joydan doira bo'lib ochiladi ---------- */

  let last = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  document.addEventListener("pointerdown", (event) => { last = { x: event.clientX, y: event.clientY }; }, { passive: true, capture: true });
  window.smoothChange = (change) => {
    if (!canMove() || !document.startViewTransition || document.hidden) { change(); return; }
    const radius = Math.hypot(Math.max(last.x, window.innerWidth - last.x), Math.max(last.y, window.innerHeight - last.y));
    document.startViewTransition(change).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${last.x}px ${last.y}px)`, `circle(${radius}px at ${last.x}px ${last.y}px)`] },
        { duration: 620, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => { /* o'tish bekor qilindi, mavzu baribir almashgan */ });
  };

  document.documentElement.classList.add("motion");
  window.onTabOpen(currentTab);
}());
