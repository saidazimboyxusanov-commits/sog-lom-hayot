// Oltita bo'lim: Bugun, Mashq, Ovqat, Mehr (asbob.js), Dam (dam.js), Natija.
const BOLIMLAR = [["bugun", "Bugun", "uy"], ["mashq", "Mashq", "yugur"], ["ovqat", "Ovqat", "kosa"], ["mehr", "Mehr", "gap"], ["dam", "Dam", "barg"], ["natija", "Natija", "ustun"]];
const menyu = document.querySelector("nav");
menyu.insertAdjacentHTML("beforeend", BOLIMLAR.map(([id, nom, b]) => `<button type="button" data-ot="${id}"><span>${gulSvg(0, GULLAR[0])}${belgi(b)}</span>${nom}</button>`).join(""));
let bolim = "bugun";
function ot(id) {
  if (!BOLIMLAR.some(([b]) => b === id)) return;
  bolim = id;
  for (const [b] of BOLIMLAR) $(b).hidden = b !== id;
  menyu.querySelectorAll("button").forEach((t) => (t.dataset.ot === id ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current")));
  kursorniSur();
  hammasiniChiz();
  if (id === "mehr") $("gaplar").scrollTop = $("gaplar").scrollHeight; else $(id).scrollTop = 0;
  orqaTugma();
}
function kursorniSur() {
  const t = menyu.querySelector("[aria-current]");
  if (t) $("kursor").style.transform = `translateX(${t.offsetLeft + t.offsetWidth / 2 - 17}px)`;
}
menyu.addEventListener("click", (e) => { const t = e.target.closest("[data-ot]"); if (t) { titra(); ot(t.dataset.ot); } });
document.querySelectorAll(".ich").forEach((q) => [...q.children].forEach((n, i) => n.style.setProperty("--i", Math.min(i, 8))));
const yukla = (id, b) => { $(id).innerHTML = belgi(b); };
yukla("sozla", "soz"); yukla("suv-kam", "minus"); yukla("suv-kop", "plus"); yukla("oyna-yop", "yop");
document.querySelector("#odat-yoz button").innerHTML = belgi("plus");
document.querySelector("#yoz button").innerHTML = belgi("yubor");
document.querySelector("#harakat .belgi").innerHTML = belgi("yugur");
document.querySelector("#uyqu .belgi").innerHTML = belgi("oy");
$("quyosh").innerHTML = mehrRasm();
$("katta-gul").innerHTML = kattaGul();
$("bezak").innerHTML = `${burchak("b1")}${burchak("b2")}${uchqun(sokin.matches ? 0 : 12)}${gajak}`;
["mashq", "ovqat", "dam", "natija"].forEach((id, i) => { const h = $(id).querySelector("h1"); h.className = "bet"; h.insertAdjacentHTML("beforeend", gulSvg(i + 1, GULLAR[i], "chap") + gulSvg((i + 3) % 6, GULLAR[(i + 2) % 6], "ong")); });
document.querySelectorAll("#suv,#harakat,#uyqu,.oq").forEach((q, i) => q.insertAdjacentHTML("beforeend", gulSvg(i % 6, GULLAR[(i + 2) % 6], "fon-gul")));
$("mehr-yuz").innerHTML = mehrRasm();

/* ---------- Bugun ---------- */

const YUZLAR = [["Yomon", "#e2371f", "M15 33Q24 24 33 33"], ["Horg'in", "#ff8a3d", "M16 32Q24 28 32 32"], ["O'rtacha", "#ffb917", "M16 31H32"], ["Yaxshi", "#4bb56b", "M16 29Q24 36 32 29"], ["A'lo", "#0f9d63", "M14 27Q24 42 34 27Z"]];
$("kayfiyat").innerHTML = YUZLAR.map(([nom, rang, ogiz], i) => `<button type="button" data-m="${i + 1}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${rang}"/><g fill="#11162d"><circle cx="17" cy="20" r="2.600"/><circle cx="31" cy="20" r="2.600"/></g><path d="${ogiz}" fill="${i === 4 ? "#11162d" : "none"}" stroke="#11162d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${nom}</button>`).join("");
function keyingiVazifa() {
  const n = H.profile.n || 0;
  const bajarildi = H.profile.d === kunKalit();
  return { n, bajarildi, tugadi: n >= 21, joriy: bajarildi ? n - 1 : n };
}
function bugunniChiz() {
  const d = kun();
  const m = maqsad();
  const soat = new Date().getHours();
  const ism = store.get("shb-ism") || tg?.initDataUnsafe?.user?.first_name || "";
  $("sana").textContent = formatDay(new Date()).replace(/^./, (c) => c.toUpperCase());
  $("salom").textContent = `${soat < 5 ? "Xayrli tun" : soat < 11 ? "Xayrli tong" : soat < 18 ? "Salom" : "Xayrli kech"}${ism ? `, ${ism}` : ""}!`;
  const ball = kunBali(d);
  sana($("ball"), ball);
  $("quyosh").classList.toggle("uyquchan", ball < 15 && (soat >= 22 || soat < 6));
  const yonadi = Math.floor(ball / 5);
  document.querySelectorAll("#katta-gul .yap").forEach((y, i) => y.classList.toggle("yon", i < yonadi));
  $("ball-gap").textContent = ball >= 95 ? "Gulingiz to'liq ochildi!" : ball >= 70 ? "Juda yaxshi, oz qoldi" : ball >= 35 ? "Yaxshi ketyapsiz" : ball > 0 ? "Boshladik, davom etamiz" : "Bir stakan suv iching, birinchi barg ochilsin";

  const w = d.w || 0;
  sana($("suv-son"), w);
  $("suv-maqsad").textContent = ` / ${m.w} stakan`;
  $("suv-gap").textContent = w >= m.w ? "Maqsad bajarildi!" : w ? `Yana ${m.w - w} stakan qoldi` : "Bugun hali suv yozilmadi";
  $("suv").style.setProperty("--d", Math.min(100, (w / m.w) * 62));
  $("suv-kam").disabled = !w;
  $("suv-kam").style.opacity = w ? 1 : 0;
  sana($("har-son"), d.v || 0);
  document.querySelector("#harakat .yuruvchi").style.opacity = d.v ? 1 : 0;
  document.querySelector("#harakat .yuruvchi").style.strokeDasharray = `${Math.min(100, ((d.v || 0) / m.v) * 100)} 200`;
  sana($("uyq-son"), d.s || 0, 1);
  document.querySelector("#uyqu .yuruvchi").style.opacity = d.s ? 1 : 0;
  document.querySelector("#uyqu .yuruvchi").style.strokeDasharray = `${Math.min(100, ((d.s || 0) / m.s) * 100)} 200`;
  $("kayfiyat").classList.toggle("bor", Boolean(d.m));
  $("kayfiyat").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.m) === d.m)));

  const v = keyingiVazifa();
  const [nom, nega, vazifa] = DASTUR21[Math.min(20, Math.max(0, v.joriy))];
  const yangi = `<p>21 kunlik dastur, ${Math.min(21, v.joriy + 1)}-kun</p><h2>${nom}</h2><p>${nega}</p><p class="vazifa">${vazifa}</p><div id="kunlar" aria-hidden="true">${DASTUR21.map((_, i) => `<i class="${i < v.n ? "ha" : i === v.n && !v.bajarildi ? "shu" : ""}"></i>`).join("")}</div><button id="vazifa" class="tugma" type="button"${v.bajarildi && !v.tugadi ? " disabled" : ""}>${v.tugadi ? "Qaytadan boshlash" : v.bajarildi ? "Bugungisi bajarildi, ertaga davomi" : "Bajardim"}</button>`;
  if ($("dastur").dataset.h !== yangi) { $("dastur").dataset.h = yangi; $("dastur").innerHTML = yangi; }

  const bor = new Set(d.h || []);
  const list = odatlar();
  $("odat-son").textContent = `${list.filter((o) => bor.has(o.id)).length}/${list.length}`;
  const ids = list.map((o) => o.id + o.n).join();
  if ($("odatlar").dataset.ids !== ids) {
    $("odatlar").dataset.ids = ids;
    $("odatlar").innerHTML = list.map((o) => `<div class="odat-q"><button type="button" class="odat" data-odat="${esc(o.id)}"><i class="quti"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i><span>${esc(o.n)}</span></button>${o.id.startsWith("oz-") ? `<button type="button" class="dumaloq" data-odat-och="${esc(o.id)}" aria-label="${esc(o.n)} odatini o'chirish">${belgi("yop")}</button>` : ""}</div>`).join("");
  }
  $("odatlar").querySelectorAll(".odat").forEach((b) => b.setAttribute("aria-pressed", String(bor.has(b.dataset.odat))));
  chaqiriqniChiz();
  $("odat-yoz").hidden = (H.profile.oh || []).length >= 8;
}
function suvQosh(n) {
  const oldin = kun().w || 0;
  kunniYoz((d) => { d.w = Math.min(30, Math.max(0, (d.w || 0) + n)); });
  if (oldin < maqsad().w && kun().w >= maqsad().w) { konfetti(); titra("ok"); xabar("Suv maqsadi bajarildi!"); }
}
function harakatQosh(daq) {
  const oldin = kun().v || 0;
  kunniYoz((d) => { d.v = Math.min(600, (d.v || 0) + daq); });
  if (oldin < maqsad().v && kun().v >= maqsad().v) { konfetti(); titra("ok"); xabar("Harakat maqsadi bajarildi!"); }
}
$("suv-kop").addEventListener("click", () => {
  titra("medium");
  suvQosh(1);
  if (sokin.matches) return;
  for (let i = 0; i < 7; i += 1) {
    const t = document.createElement("i");
    t.className = "tomchi";
    t.style.cssText = `right:${34 + Math.random() * 24}px;top:20px;--x:${(Math.random() - 0.5) * 90}px;animation-delay:${i * 35}ms`;
    t.onanimationend = () => t.remove();
    $("suv").append(t);
  }
});
$("suv-kam").addEventListener("click", () => { titra(); suvQosh(-1); });
$("kayfiyat").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; titra(); kunniYoz((d) => { d.m = Number(b.dataset.m); }); if (d1past()) xabar("Yozib qo'ydim. Mehr bilan gaplashib ko'ring."); });
const d1past = () => kun().m <= 2;
$("dastur").addEventListener("click", (e) => {
  if (!e.target.closest("#vazifa")) return;
  const v = keyingiVazifa();
  if (v.tugadi) { profilniYoz((p) => { p.n = 0; delete p.d; }); return; }
  if (v.bajarildi) return;
  titra("ok");
  H.profile = { ...H.profile, n: v.n + 1, d: kunKalit(), u: Math.max(Date.now(), (H.profile.u || 0) + 1, H.nol + 1) };
  kunniYoz((d) => { d.p = v.n + 1; });
  konfetti();
});
$("odatlar").addEventListener("click", (e) => {
  const och = e.target.closest("[data-odat-och]");
  if (och) { titra(); profilniYoz((p) => { p.oh = (p.oh || []).filter((o) => o.id !== och.dataset.odatOch); }); return; }
  const b = e.target.closest("[data-odat]");
  if (!b) return;
  titra();
  const id = b.dataset.odat;
  kunniYoz((d) => { d.h = (d.h || []).includes(id) ? d.h.filter((x) => x !== id) : [...(d.h || []), id]; });
});
$("odat-yoz").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = $("odat-nom").value.replace(/[<>]/g, "").trim();
  if (!n) return;
  profilniYoz((p) => { p.oh = [...(p.oh || []), { id: `oz-${Date.now().toString(36)}`, n: n.slice(0, 40) }].slice(0, 8); });
  $("odat-nom").value = "";
  $("odat-nom").blur();
});

/* ---------- Mashq ---------- */

const uzunlik = (p) => Math.max(1, Math.round(p.qadam.reduce((a, [, s]) => a + s + 10, 0) / 60));
function mashqniChiz() {
  const soat = new Date().getHours();
  const tavsiya = DASTURLAR.find((p) => p.id === (soat < 11 ? "tong" : soat >= 20 ? "kech" : ["yurak", "tana", "oyoq", "qorin", "bel", "ofis", "yurak"][new Date().getDay()]));
  if ($("mashq").dataset.t === tavsiya.id) return;
  $("mashq").dataset.t = tavsiya.id;
  $("kun-mashqi").dataset.dastur = tavsiya.id;
  $("kun-mashqi").innerHTML = `<div><p>Hozir uchun mos</p><h2>${tavsiya.nom}</h2><p>${uzunlik(tavsiya)} daqiqa, ${tavsiya.daraja.toLowerCase()}</p></div><span class="yur">${belgi("play")}Boshlash</span>${gulSvg(0, GULLAR[5], "orqa-gul")}${odamcha(tavsiya.qadam[2][0])}`;
  $("dasturlar").innerHTML = DASTURLAR.map((p) => `<button type="button" class="mash" data-dastur="${p.id}"><i class="f-${p.rang}">${odamcha(p.qadam[Math.min(1, p.qadam.length - 1)][0])}</i><div><h2>${p.nom}</h2><p>${p.izoh}</p><p>${uzunlik(p)} daqiqa, ${p.qadam.length} mashq</p></div>${belgi("ong")}</button>`).join("");
  $("kutubxona").innerHTML = Object.entries(MASHQLAR).map(([id, m]) => `<button type="button" data-mashq-och="${id}">${odamcha(id)}<strong>${m.nom}</strong><small>${m.joy}</small></button>`).join("");
  odamlarniYoq($("mashq"));
}

/* ---------- Ovqat ---------- */

const uyda = new Set();
const IDISHLAR = [...new Set(TAOMLAR.flatMap((t) => t.k))].sort((a, b) => a.localeCompare(b));
$("muzlatgich").innerHTML = IDISHLAR.map((n) => `<button type="button" aria-pressed="false">${n[0].toUpperCase()}${n.slice(1)}</button>`).join("");
$("guruhlar").innerHTML = GURUHLAR.map((g) => `<div class="guruh"><i style="background:${g.rang}"></i><div>${g.nom}<small>1 ulush: ${g.misol}</small></div><button type="button" class="dumaloq" data-guruh="${g.id}" data-n="-1" aria-label="${g.nom}: bitta kam">${belgi("minus")}</button><b id="g-${g.id}">0</b><button type="button" class="dumaloq" data-guruh="${g.id}" data-n="1" aria-label="${g.nom}: bitta qo'shish">${belgi("plus")}</button></div>`).join("");
const JAMI_ULUSH = GURUHLAR.reduce((a, g) => a + g.maqsad, 0);
{
  let bosh = 0;
  $("likop").innerHTML = `<svg viewBox="0 0 200 200" role="img" aria-label="Bugungi likopcha">${GURUHLAR.map((g) => { const uz = (g.maqsad / JAMI_ULUSH) * 100; const s = `<g transform="rotate(${(bosh * 3.6 - 90).toFixed(1)} 100 100)"><circle cx="100" cy="100" r="80" pathLength="100" fill="none" stroke="${g.rang}" stroke-opacity=".18" stroke-width="26" stroke-dasharray="${uz - 1.5} 200"/><circle class="bolak" id="b-${g.id}" cx="100" cy="100" r="80" pathLength="100" stroke="${g.rang}" stroke-dasharray="0 200"/></g>`; bosh += uz; return s; }).join("")}<text x="100" y="106" id="likop-son">0%</text><text x="100" y="126" class="kichik">muvozanat</text></svg>`;
}
function ovqatniChiz() {
  const f = kun().f || {};
  let toldi = 0;
  for (const g of GURUHLAR) {
    const n = f[g.id] || 0;
    const ulush = Math.min(1, n / g.maqsad);
    toldi += ulush * g.maqsad;
    $(`g-${g.id}`).textContent = `${n}/${g.maqsad}`;
    const uz = Math.max(0, ulush * (g.maqsad / JAMI_ULUSH) * 100 - 1.5);
    $(`b-${g.id}`).style.strokeDasharray = `${uz} 200`;
  }
  const foiz = Math.round((toldi / JAMI_ULUSH) * 100);
  $("likop-son").textContent = `${foiz}%`;
  const kam = GURUHLAR.filter((g) => (f[g.id] || 0) < g.maqsad).sort((a, b) => (f[a.id] || 0) / a.maqsad - (f[b.id] || 0) / b.maqsad)[0];
  $("likop-gap").textContent = !kam ? "Likopcha to'ldi, juda muvozanatli kun!" : ovqatSoni(kun()) ? `Endi ${kam.nom.toLowerCase()} qo'shsangiz, muvozanat yaxshilanadi.` : "Bugun nima yedingiz? Pastdan qo'shing.";
  const list = TAOMLAR.map((t, i) => ({ t, i, bor: t.k.filter((k) => uyda.has(k)).length })).filter((x) => !uyda.size || x.bor).sort((a, b) => b.bor / b.t.k.length - a.bor / a.t.k.length || a.i - b.i);
  $("taom-nom").textContent = uyda.size ? `Shulardan ${list.length} ta taom chiqadi` : "Retseptlar";
  const RANG = { Nonushta: "sariq", Tushlik: "qizil", Kechki: "binafsha", Tamaddi: "yashil" };
  $("taomlar").innerHTML = list.map(({ t, i, bor }) => `<button type="button" class="mash taom" data-taom="${i}"><i class="f-${RANG[t.payt]}">${belgi("kosa")}</i><div><h2>${t.nom}</h2><p>${t.payt}, ${t.vaqt} daqiqa</p><p>${uyda.size ? (bor === t.k.length ? "Hammasi bor" : `Yetmaydi: ${t.k.filter((k) => !uyda.has(k)).join(", ")}`) : t.foyda}</p></div></button>`).join("");
}
$("guruhlar").addEventListener("click", (e) => { const b = e.target.closest("[data-guruh]"); if (!b) return; titra(); kunniYoz((d) => { d.f = { ...(d.f || {}) }; d.f[b.dataset.guruh] = Math.min(20, Math.max(0, (d.f[b.dataset.guruh] || 0) + Number(b.dataset.n))); }); });
$("muzlatgich").addEventListener("click", (e) => { if (!e.target.matches("button")) return; titra(); const n = e.target.textContent.toLowerCase(); if (!uyda.delete(n)) uyda.add(n); e.target.setAttribute("aria-pressed", String(uyda.has(n))); ovqatniChiz(); });
function mahsulotlarniChiz() {
  const q = $("qidir").value.toLowerCase().replace(/[\u02bb\u02bc\u2018\u2019`]/g, "'").trim();
  const list = MAHSULOTLAR.filter(([n]) => n.toLowerCase().includes(q));
  $("mahsulotlar").innerHTML = (q ? list : list.slice(0, 6)).map(([n, f]) => `<div><dt>${n}</dt><dd>${f}</dd></div>`).join("") || "<div><dt>Topilmadi</dt><dd>Boshqa mahsulot nomini yozing, masalan: sabzi.</dd></div>";
}
$("qidir").addEventListener("input", mahsulotlarniChiz);
mahsulotlarniChiz();

/* ---------- Natija ---------- */

const KORSATKICH = [["w", "Suv", "var(--suv)", "stakan"], ["v", "Harakat", "var(--qizil)", "daqiqa"], ["s", "Uyqu", "var(--binafsha)", "soat"], ["b", "Ball", "var(--sariq)", "ball"]];
let korsat = "b";
$("korsatkich").innerHTML = KORSATKICH.map(([id, n]) => `<button type="button" data-kor="${id}">${n}</button>`).join("");
$("korsatkich").addEventListener("click", (e) => { const b = e.target.closest("[data-kor]"); if (b) { titra(); korsat = b.dataset.kor; natijaniChiz(); } });
function natijaniChiz() {
  const xp = jamiXp();
  const n = daraja(xp);
  const [dan, gacha] = [darajaXp(n), darajaXp(n + 1)];
  if (!$("daraja").innerHTML) $("daraja").innerHTML = '<h2>Daraja</h2><p class="katta" id="dar-son"></p><div class="yol"><i id="dar-yol" style="width:0"></i></div><p id="dar-gap"></p>' + gulSvg(1, GULLAR[1], "orqa-gul");
  $("dar-son").textContent = n;
  requestAnimationFrame(() => { $("dar-yol").style.width = `${((xp - dan) / (gacha - dan)) * 100}%`; });
  $("dar-gap").textContent = `${xp} ball yig'dingiz, keyingi darajaga ${gacha - xp} qoldi`;
  $("korsatkich").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kor === korsat)));
  const [, nom, rang, birlik] = KORSATKICH.find(([id]) => id === korsat);
  const m = { ...maqsad(), b: 100 }[korsat];
  const qiymat = (d) => (korsat === "b" ? kunBali(d) : d[korsat] || 0);
  const hafta = [6, 5, 4, 3, 2, 1, 0].map((i) => ({ sana: kunOldin(i), q: qiymat(kun(kunKalit(kunOldin(i)))) }));
  const eng = Math.max(m, ...hafta.map((h) => h.q));
  const imzo = korsat + hafta.map((h) => h.q).join();
  if ($("ustunlar").dataset.i !== imzo) {
    $("ustunlar").dataset.i = imzo;
    $("ustunlar").innerHTML = hafta.map((h, i) => `<div class="${i === 6 ? "shu" : ""} ${h.q < m * 0.8 ? "kam" : ""}" style="--i:${i}"><b>${h.q ? String(h.q).replace(".", ",") : ""}</b><i style="--b:${(h.q / eng) * 100};--r:${rang}"></i><span>${["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][h.sana.getDay()]}</span></div>`).join("");
  }
  const bor = hafta.filter((h) => h.q);
  const orta = bor.length ? bor.reduce((a, h) => a + h.q, 0) / bor.length : 0;
  const zor = bor.length ? bor.reduce((a, h) => (h.q > a.q ? h : a)) : null;
  $("hafta-gap").textContent = !bor.length ? `${nom} bo'yicha hali yozuv yo'q. Bugun sahifasida belgilang, shu yerda chiqadi.` : `Belgilangan kunlarda o'rtacha ${String(Math.round(orta * 10) / 10).replace(".", ",")} ${birlik}. Eng yaxshi kun: ${HAFTA[zor.sana.getDay()]}.`;
  const z = zanjir();
  $("zanjir").textContent = z ? `${z} kun ketma-ket` : "";
  const bugunHafta = (new Date().getDay() + 6) % 7;
  $("taqvim").innerHTML = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"].map((h) => `<span>${h}</span>`).join("") + Array.from({ length: 28 + bugunHafta + 1 }, (_, i) => { const s = kunOldin(27 + bugunHafta + 1 - i); const b = kunBali(kun(kunKalit(s))); return `<i class="${b >= 50 ? "toq" : ""} ${kunKalit(s) === kunKalit() ? "shu" : ""}" style="--b:${b ? Math.max(14, b) : 0}" title="${formatDay(s)}: ${b} ball">${b ? `<svg viewBox="-52 -52 104 104" style="--o:${(0.5 + b / 200).toFixed(2)}" aria-hidden="true">${kunGuli(kunKalit(s))}</svg>` : s.getDate()}</i>`; }).join("");
  const nish = new Set(H.profile.r || []);
  $("nishon-son").textContent = `${NISHONLAR.filter(([id]) => nish.has(id)).length}/${NISHONLAR.length}`;
  $("nishonlar").innerHTML = NISHONLAR.map(([id, nm, shart, b]) => `<div class="nishon ${nish.has(id) ? "bor" : ""}"><i>${gulSvg(id.length % 6, GULLAR[id.length % 6])}<b>${belgi(b)}</b></i><strong>${nm}</strong><small>${nish.has(id) ? "Olindi" : shart}</small></div>`).join("");
}

function hammasiniChiz() {
  if (bolim === "bugun") bugunniChiz();
  else if (bolim === "mashq") mashqniChiz();
  else if (bolim === "ovqat") ovqatniChiz();
  else if (bolim === "natija") natijaniChiz();
}
