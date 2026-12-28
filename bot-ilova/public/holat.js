// Ma'lumot: telefonda saqlanadi, bot bergan kalit bo'lsa server orqali chat bilan birlashadi.
const tg = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null;
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const sokin = matchMedia("(prefers-reduced-motion: reduce)");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const titra = (tur = "light") => { try { if (tur === "ok") tg?.HapticFeedback?.notificationOccurred("success"); else tg?.HapticFeedback?.impactOccurred(tur); } catch { /* eski Telegram */ } };

const BELGI = {
  uy: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', yugur: '<circle cx="15" cy="4.500" r="1.800"/><path d="M6 11l4-3 4 2-3 5 4 3v4M11 15l-2 3H5M14 10l2 2h3"/>', kosa: '<path d="M3 11h18a9 9 0 0 1-6 8.500V21H9v-1.500A9 9 0 0 1 3 11zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>', gap: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>', ustun: '<path d="M5 20v-7M12 20V5M19 20v-11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', yop: '<path d="M6 6l12 12M18 6L6 18"/>', ong: '<path d="M9 5l7 7-7 7"/>', yubor: '<path d="M12 20V5M5 12l7-7 7 7"/>', play: '<path d="M8 5l11 7-11 7z"/>', pauza: '<path d="M8 5v14M16 5v14"/>', keyingi: '<path d="M6 5l9 7-9 7zM19 5v14"/>', oldingi: '<path d="M18 5l-9 7 9 7zM5 5v14"/>', soz: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
  oy: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>', tomchi: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', shamol: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>', nota: '<path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/>', koz: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', yurak: '<path d="M12 20S3 14 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14 12 20 12 20z"/>', tarozi: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 10a5 5 0 0 1 8 0M12 12l2-3"/>', test: '<path d="M9 9a3 3 0 1 1 4 3c-1 .500-1 1-1 2M12 18v.010"/><circle cx="12" cy="12" r="10"/>', kitob: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>', olov: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8z"/>', kubok: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v5M8 20h8"/>', barg: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8"/>', kun: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
};
const belgi = (nom) => `<svg class="b" viewBox="0 0 24 24" aria-hidden="true">${BELGI[nom]}</svg>`;

/* ---------- Kunlar ---------- */

const kunKalit = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const kunOldin = (n) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); };
const uid = String(tg?.initDataUnsafe?.user?.id || "ochiq");
const havolaKalit = /^[\w-]{32,64}$/.test(params.get("k") || "") ? params.get("k") : "";
// Chatdagi eski xabarning havolasi yangisining o'rnini bosmasligi uchun vaqti (v) solishtiriladi.
const kalit = (havolaKalit && Number(params.get("v") || 0) >= Number(store.get(`shb-kalit-v-${uid}`) || 0) ? havolaKalit : store.get(`shb-kalit-${uid}`)) || havolaKalit;
const JOY = `shb-holat-${uid}`;
let H = (() => { const h = store.json(JOY); return { days: h.days || {}, profile: h.profile || {}, nol: h.nol || 0 }; })();
{
  // Botda ma'lumot o'chirilib, yangi kalit berilgan bo'lsa, eski belgilar yangi kalitga o'tmaydi.
  const eskiKalit = store.get(`shb-kalit-${uid}`);
  if (eskiKalit && havolaKalit && eskiKalit !== havolaKalit && Number(params.get("v") || 0) >= Number(store.get(`shb-kalit-v-${uid}`) || 0)) { H = { days: {}, profile: {}, nol: 0 }; store.set(JOY, JSON.stringify(H)); }
  if (havolaKalit && kalit === havolaKalit) { store.set(`shb-kalit-${uid}`, kalit); store.set(`shb-kalit-v-${uid}`, params.get("v") || "0"); }
}
const maqsad = () => ({ w: H.profile.gw || 8, v: H.profile.gv || 30, s: 8 });
const kun = (k = kunKalit()) => H.days[k] || {};
const odatlar = () => [...ODATLAR.map(([id, n]) => ({ id, n })), ...(H.profile.oh || [])];

function kunniYoz(ozgar) {
  const k = kunKalit();
  const d = structuredClone(H.days[k] || {});
  ozgar(d);
  d.u = Math.max(Date.now(), (H.days[k]?.u || 0) + 1, H.nol + 1);
  H.days[k] = d;
  saqla();
}
function profilniYoz(ozgar) {
  const p = structuredClone(H.profile);
  ozgar(p);
  p.u = Math.max(Date.now(), (H.profile.u || 0) + 1, H.nol + 1);
  H.profile = p;
  saqla();
}
function saqla() {
  store.set(JOY, JSON.stringify(H));
  nishonlarniTekshir();
  hammasiniChiz();
  clearTimeout(saqla.t);
  saqla.t = setTimeout(sinxron, 700);
}
function qosh(yangi) {
  let bor = false;
  if ((yangi.nol || 0) > H.nol) { // chatda yoki boshqa qurilmada hammasi o'chirilgan
    H = { days: Object.fromEntries(Object.entries(H.days).filter(([, d]) => (d.u || 0) > yangi.nol)), profile: (H.profile.u || 0) > yangi.nol ? H.profile : {}, nol: yangi.nol };
    bor = true;
  }
  for (const [k, d] of Object.entries(yangi.days || {})) if ((d.u || 0) > (H.days[k]?.u || 0)) { H.days[k] = d; bor = true; }
  if ((yangi.profile?.u || 0) > (H.profile.u || 0)) { H.profile = yangi.profile; bor = true; }
  return bor;
}
let sinxronda = false;
let yana = false;
async function sinxron() {
  if (!kalit) return;
  if (sinxronda) { yana = true; return; }
  sinxronda = true;
  try {
    // Internet yo'q paytda belgilanganlar ham ketishi uchun oxirgi 40 kun yuboriladi, server yangirog'ini qoldiradi.
    const days = Object.fromEntries(Object.entries(H.days).sort().slice(-40));
    const r = await fetch("/api/holat", { method: "POST", body: JSON.stringify({ k: kalit, days, profile: H.profile }), signal: AbortSignal.timeout(12000) });
    if (r.ok && qosh(await r.json())) { store.set(JOY, JSON.stringify(H)); hammasiniChiz(); }
  } catch { /* internet yo'q: keyingi safar yuboriladi */ }
  sinxronda = false;
  if (yana) { yana = false; sinxron(); }
}

/* ---------- Hisob ---------- */

const ovqatSoni = (d) => Object.values(d.f || {}).reduce((a, b) => a + b, 0);
function kunBali(d) {
  const m = maqsad();
  const uyqu = !d.s ? 0 : d.s >= 7 && d.s <= 9.5 ? 1 : d.s < 7 ? d.s / 7 : 0.8;
  const odat = Math.min(1, (d.h || []).length / 5);
  return Math.round(25 * Math.min(1, (d.w || 0) / m.w) + 25 * Math.min(1, (d.v || 0) / m.v) + 25 * uyqu + 15 * odat + 10 * Math.min(1, ovqatSoni(d) / 8));
}
const kunXp = (d) => 5 * Math.min(12, d.w || 0) + Math.min(120, d.v || 0) + (d.s ? 10 : 0) + (d.m ? 5 : 0) + 5 * (d.h || []).length + 15 * (d.x || []).length + (d.p ? 20 : 0) + 3 * Math.min(20, d.z || 0) + 2 * Math.min(12, ovqatSoni(d));
const jamiXp = () => Object.values(H.days).reduce((a, d) => a + kunXp(d), 0);
const daraja = (xp) => Math.floor(Math.sqrt(xp / 60)) + 1;
const darajaXp = (n) => 60 * (n - 1) ** 2;
const faol = (k) => kunXp(kun(k)) >= 15;
function zanjir() {
  let n = faol(kunKalit()) ? 1 : 0;
  for (let i = 1; faol(kunKalit(kunOldin(i))); i += 1) n += 1;
  return n;
}
const yigindi = (f) => Object.values(H.days).reduce((a, d) => a + f(d), 0);
const mashgulot = (d) => (d.x || []).filter((id) => DASTURLAR.some((p) => p.id === id)).length;
const NISHONLAR = [
  ["birinchi", "Birinchi qadam", "Birinchi kunni belgilang", "yugur", () => yigindi((d) => kunXp(d) > 0) >= 1],
  ["suv", "Suv do'sti", "Bir kunda suv maqsadiga yeting", "tomchi", () => Object.values(H.days).some((d) => d.w >= maqsad().w)],
  ["suv50", "Buloq", "Jami 50 stakan suv", "tomchi", () => yigindi((d) => d.w || 0) >= 50],
  ["uyqu", "Tinch tun", "7 soat yoki ko'proq uxlang", "oy", () => Object.values(H.days).some((d) => d.s >= 7)],
  ["uyqu5", "Uyqu ustasi", "5 kecha 7 soatdan uxlang", "oy", () => yigindi((d) => d.s >= 7) >= 5],
  ["mashq", "Terladik", "Birinchi mashg'ulotni tugating", "olov", () => yigindi(mashgulot) >= 1],
  ["mashq10", "Chidamli", "10 ta mashg'ulot", "olov", () => yigindi(mashgulot) >= 10],
  ["harakat", "150 daqiqa", "Jami 150 daqiqa harakat", "yurak", () => yigindi((d) => d.v || 0) >= 150],
  ["likop", "Rangli likopcha", "Bir kunda 5 guruhdan yeng", "barg", () => Object.values(H.days).some((d) => GURUHLAR.every((g) => d.f?.[g.id]))],
  ["hafta", "Bir hafta", "7 kun ketma-ket", "kun", () => zanjir() >= 7],
  ["bilim", "Bilimdon", "Testda 20 ta to'g'ri javob", "kitob", () => yigindi((d) => d.z || 0) >= 20],
  ["chaqiriq", "So'zida turdi", "7 kunlik chaqiriqni tugating", "kubok", () => { const c = H.profile.ch; return Boolean(c && CHAQIRIQ[c.id]) && Object.entries(H.days).filter(([k, d]) => k >= c.d && CHAQIRIQ[c.id][2](d)).length >= 7; }],
  ["oyin", "O'yinqaroq", "Dam bo'limida 3 xil o'yin o'ynang", "gildirak", () => ["xotira", "reaksiya", "gildirak"].every((o) => Object.values(H.days).some((d) => (d.x || []).includes(o)))],
  ["shukr", "Shukrona", "Shukronalik daftarini oching", "yurak", () => Object.values(H.days).some((d) => (d.x || []).includes("shukr"))],
  ["dastur", "21 kun", "Dasturni oxiriga yetkazing", "kubok", () => (H.profile.n || 0) >= 21],
];
function nishonlarniTekshir() {
  const bor = new Set(H.profile.r || []);
  const yangi = NISHONLAR.filter(([id, , , , shart]) => !bor.has(id) && shart());
  if (!yangi.length) return;
  H.profile = { ...H.profile, r: [...bor, ...yangi.map(([id]) => id)], u: Math.max(Date.now(), (H.profile.u || 0) + 1, H.nol + 1) };
  store.set(JOY, JSON.stringify(H));
  setTimeout(() => { xabar(`Yangi nishon: ${yangi[0][1]}`); konfetti(); titra("ok"); }, 700);
}

/* ---------- Odamcha: ikki holat orasida harakatlanadi ---------- */

const YONDAN = new Set(["hamla", "otjimaniya", "planka", "qorin", "kopri", "egilish", "mushuk"]);
const odamlar = new Set();
function odamcha(id) {
  const oyoq = id === "otirish" || !["otjimaniya", "planka", "qorin", "kopri", "mushuk"].includes(id);
  return `<svg class="odam${YONDAN.has(id) ? "" : " old"}" data-mashq="${id}" viewBox="0 -4 200 200" aria-hidden="true"><path class="yer" d="M${oyoq ? "40 188H160" : "14 186H188"}"/><path class="o orqa"/><path class="q orqa"/><path class="t"/><path class="o"/><circle r="15"/><path class="soch" d="M-15-1A15 15 0 0 1 15-1Q0-9-15-1Z"/><path class="q"/></svg>`;
}
function odamniChiz(svg, t) {
  const m = MASHQLAR[svg.dataset.mashq];
  const a = { ...TIK, ...m.a };
  const b = { ...TIK, ...m.b };
  const faza = (1 - Math.cos((t / m.tezlik) * Math.PI * 2)) / 2;
  const P = (n) => [a[n][0] + (b[n][0] - a[n][0]) * faza, a[n][1] + (b[n][1] - a[n][1]) * faza].map((v) => v.toFixed(1)).join(" ");
  const orta = (o) => o.b || [(o.n[0] + o.p[0]) / 2, (o.n[1] + o.p[1]) / 2];
  const [A, B] = [orta(a), orta(b)];
  const bel = `${(A[0] + (B[0] - A[0]) * faza).toFixed(1)} ${(A[1] + (B[1] - A[1]) * faza).toFixed(1)}`;
  const [, o1, q1, t1, o2, bosh, soch, q2] = svg.children;
  // Oldindan ko'rinishda yelka va son ikki yonda, yondan ko'rinishda bitta nuqtada.
  const old = !YONDAN.has(svg.dataset.mashq);
  const sur = (nuqta, dx, dy) => { const [x, y] = nuqta.split(" ").map(Number); return old ? `${x + dx} ${y + dy}` : nuqta; };
  const h = P("h");
  o1.setAttribute("d", `M${sur(P("p"), -5, 0)}L${P("k1")}L${P("o1")}`);
  q1.setAttribute("d", `M${sur(P("n"), -12, 5)}L${P("e1")}L${P("q1")}`);
  t1.setAttribute("d", `M${P("n")}Q${bel} ${P("p")}`);
  o2.setAttribute("d", `M${sur(P("p"), 5, 0)}L${P("k2")}L${P("o2")}`);
  q2.setAttribute("d", `M${sur(P("n"), 12, 5)}L${P("e2")}L${P("q2")}`);
  const [hx, hy] = h.split(" ").map(Number);
  const [nx, ny] = P("n").split(" ").map(Number);
  bosh.setAttribute("transform", `translate(${h})`);
  soch.setAttribute("transform", `translate(${h}) rotate(${((Math.atan2(hx - nx, ny - hy) * 180) / Math.PI).toFixed(1)})`);
}
const koruvchi = new IntersectionObserver((list) => list.forEach((e) => (e.isIntersecting ? odamlar.add(e.target) : odamlar.delete(e.target))));
function odamlarniYoq(ildiz) { ildiz.querySelectorAll(".odam").forEach((svg) => { odamniChiz(svg, sokin.matches ? 99 : 0); koruvchi.observe(svg); }); }
(function yurit(ms) {
  if (!sokin.matches) { for (const svg of odamlar) { if (svg.isConnected) odamniChiz(svg, ms / 1000); else { odamlar.delete(svg); koruvchi.unobserve(svg); } } }
  requestAnimationFrame(yurit);
}(0));

/* ---------- Kichik effektlar ---------- */

function sana(node, son, xona = 0) {
  const dan = Number(node.dataset.son || 0);
  if (dan === son && node.dataset.son) return;
  node.dataset.son = son;
  const yoz = (v) => { node.textContent = v.toFixed(xona).replace(/\.0$/, "").replace(".", ","); };
  if (sokin.matches || document.hidden) { yoz(son); return; }
  const bosh = performance.now();
  (function qadam(hozir) {
    if (node.dataset.son !== String(son)) return;
    const t = Math.min(1, Math.max(0, (hozir - bosh) / 800));
    yoz(dan + (son - dan) * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(qadam);
  }(bosh));
}
function xabar(matn) {
  $("xabar").textContent = matn;
  $("xabar").classList.add("bor");
  clearTimeout(xabar.t);
  xabar.t = setTimeout(() => $("xabar").classList.remove("bor"), 2600);
}
function konfetti() {
  if (sokin.matches) return;
  const c = $("konfetti");
  const g = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const ranglar = ["#d8324a", "#ff7a52", "#f4c26b", "#38bdb6", "#f294ae", "#4a72e8"];
  const bolak = Array.from({ length: 110 }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * 0.62, a: Math.random() * 7, s: 4 + Math.random() * 6, vx: (Math.random() - 0.5) * 17, vy: -7 - Math.random() * 14, r: ranglar[i % 6] }));
  let n = 0;
  (function kadr() {
    g.clearRect(0, 0, c.width, c.height);
    if ((n += 1) > 130) return;
    g.globalAlpha = Math.min(1, (130 - n) / 30);
    for (const b of bolak) { b.x += b.vx; b.y += b.vy; b.vy += 0.42; b.vx *= 0.98; b.a += 0.15; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.r; g.beginPath(); g.ellipse(0, 0, b.s, b.s * 0.5, 0, 0, 7); g.fill(); g.restore(); }
    requestAnimationFrame(kadr);
  }());
}
