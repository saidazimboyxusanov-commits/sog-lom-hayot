// "Dam" bo'limi: tinchlik, o'yin va salomatlik asboblari. So'zana, chaqiriq va kun hikmati ham shu yerda.
const DAM = [
  ["Tinchlik", [["nafas", "Nafas mashqi", "Mehr bilan birga"], ["tovush", "Tinch tovush", "Yomg'ir, dengiz, soy"], ["yotish", "Uyqu vaqti", "Qachon yotish kerak"], ["shukr", "Shukronalik", "Uchta yaxshi narsa"]]],
  ["O'yinlar", [["xotira", "Gul juftlari", "Xotira o'yini"], ["reaksiya", "Tezkor gul", "Reaksiyani o'lchang"], ["gildirak", "Baxt g'ildiragi", "Kichik vazifa chiqadi"], ["test", "Bilim testi", "5 ta savol"]]],
  ["Salomatlik", [["tana", "Tana xaritasi", "Qayer charchadi?"], ["puls", "Puls o'lchash", "Barmoq bilan"], ["koz", "Ko'zga dam", "40 soniya"], ["vazn", "Vazn indeksi", "Bo'y va vazn"]]],
  ["Bilim va ijod", [["sozana", "So'zanam", "Har kun bitta gul"], ["maqola", "Maqolalar", "Qisqa va foydali"]]],
];
const DAM_BELGI = { nafas: "shamol", tovush: "nota", yotish: "oy", shukr: "yurak", xotira: "kosa2", reaksiya: "olov", gildirak: "gildirak", test: "test", tana: "yugur", puls: "yurak", koz: "koz", vazn: "tarozi", sozana: "gulcha", maqola: "kitob" };
Object.assign(BELGI, { gildirak: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400"/>', kosa2: '<rect x="3" y="5" width="8" height="12" rx="2"/><rect x="13" y="7" width="8" height="12" rx="2"/>', gulcha: '<circle cx="12" cy="12" r="2.500"/><path d="M12 9.500C9 7 10 3 12 3s3 4 0 6.500M14.500 12c2.500-3 6.500-2 6.500 0s-4 3-6.500 0M12 14.500c3 2.500 2 6.500 0 6.500s-3-4 0-6.500M9.500 12C7 15 3 14 3 12s4-3 6.500 0"/>', savat: '<path d="M12 3v3M12 18v3"/>' });
$("dam-list").innerHTML = DAM.map(([nom, list], q) => `<h2 class="bosh">${nom}</h2><div class="tokchalar">${list.map(([id, n, izoh], i) => `<button type="button" class="tokcha r${(q * 2 + i) % 6}" data-asbob="${id}">${gulSvg((q + i) % 6, GULLAR[(q * 2 + i + 3) % 6])}<span class="medal">${belgi(DAM_BELGI[id])}</span><strong>${n}</strong><small>${izoh}</small></button>`).join("")}</div>`).join("");
$("tezkor").innerHTML = [["nafas", "Nafas"], ["gildirak", "G'ildirak"], ["tana", "Tana"], ["sozana", "So'zanam"]].map(([id, n], i) => `<button type="button" data-asbob="${id}"><span>${gulSvg(i + 1, GULLAR[i])}<b>${belgi(DAM_BELGI[id])}</b></span>${n}</button>`).join("");

const bajar = (id) => kunniYoz((d) => { d.x = [...new Set([...(d.x || []), id])]; });

/* ---------- Kun hikmati ---------- */

const HIKMAT = ["Suv idishini ko'z oldingizga qo'ying. Ko'ringan narsa esda turadi.", "Ovqatdan keyin 10 daqiqa yurish qondagi shakarni tekislaydi.", "Uyqu uchun eng yaxshi dori: har kuni bir vaqtda turish.", "Likopchada nechta rang bo'lsa, shuncha xil vitamin bor.", "Yelkangizni hozir bo'shating. Ko'pincha tarangligini sezmaymiz.", "Kichik odat har kuni bajarilsa, katta rejadan kuchliroq.", "Tushdan keyingi qahva kechki uyquni o'g'irlashi mumkin.", "Yaqin odam bilan suhbat ham sog'liqqa foydali.", "Zinadan chiqish bepul sport zal.", "Sekin ovqatlaning: to'yganlik 20 daqiqada seziladi.", "Quyosh nuri ertalab ichki soatni to'g'rilaydi.", "Dam olish dangasalik emas, tananing ta'mirlash vaqti.", "Bir hovuch yong'oq shirinlikdan yaxshiroq tamaddi.", "Chuqur nafas chiqarish yurak urishini sekinlatadi."];
$("hikmat").innerHTML = `${gulSvg(3, GULLAR[5])}<p>${HIKMAT[Math.floor(kunOldin(0).getTime() / 864e5) % HIKMAT.length]}</p>`;

/* ---------- Chaqiriq: 7 kunlik maqsad, kunlar o'zi hisoblanadi ---------- */

const CHAQIRIQ = {
  suv: ["Suv haftasi", "7 kun suv maqsadiga yeting", (d) => (d.w || 0) >= maqsad().w],
  sayr: ["Harakat haftasi", "7 kun harakat maqsadiga yeting", (d) => (d.v || 0) >= maqsad().v],
  tun: ["Tinch tunlar", "7 kecha kamida 7 soat uxlang", (d) => (d.s || 0) >= 7],
  yashil: ["Yashil hafta", "7 kun sabzavot yeng", (d) => (d.h || []).includes("sabzavot") || (d.f?.sabzavot || 0) >= 1],
  shirin: ["Shirinliksiz", "7 kun shirinlikni kamaytiring", (d) => (d.h || []).includes("shirinlik")],
  gul: ["To'la gul", "7 kun 60 ball va undan ko'p", (d) => kunBali(d) >= 60],
};
function chaqiriqniChiz() {
  const ch = H.profile.ch;
  const c = ch && CHAQIRIQ[ch.id];
  let html;
  if (!c) html = `<h2>7 kunlik chaqiriq</h2><p>Bittasini tanlang, kunlarni o'zim sanayman.</p><div class="ch-tanlov">${Object.entries(CHAQIRIQ).map(([id, [n]], i) => `<button type="button" data-ch="${id}">${gulSvg(i, GULLAR[i])}${n}</button>`).join("")}</div>`;
  else {
    const n = Math.min(7, Object.entries(H.days).filter(([k, d]) => k >= ch.d && c[2](d)).length);
    html = `<h2>${c[0]}</h2><p>${n >= 7 ? "Chaqiriq bajarildi, barakalla!" : c[1]}</p><div class="ch-yol">${Array.from({ length: 7 }, (_, i) => `<span class="${i < n ? "ha" : ""}">${gulSvg(i % 6, GULLAR[i % 6])}</span>`).join("")}</div><button type="button" class="tugma och" data-ch="">${n >= 7 ? "Yangi chaqiriq" : "Boshqasini tanlash"}</button>`;
  }
  if ($("chaqiriq").dataset.h !== html) { $("chaqiriq").dataset.h = html; $("chaqiriq").innerHTML = html; }
}
$("chaqiriq").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ch]");
  if (!b) return;
  titra("medium");
  profilniYoz((p) => { if (b.dataset.ch) p.ch = { id: b.dataset.ch, d: kunKalit() }; else delete p.ch; });
});

/* ---------- So'zanam ---------- */

const kunGuli = (k) => { const s = Number(k.slice(8)) + Number(k.slice(5, 7)); return gul(s % 6, GULLAR[(s * 5 + Math.floor(s / 6)) % 6]); };

const GILDIRAK = ["10 marta o'tirib-turing", "Bir stakan suv iching", "Yaqiningizga yaxshi gap yozing", "1 daqiqa bir oyoqda turing", "20 soniya planka", "Oynani ochib, 5 marta nafas oling", "Bitta meva yeng", "Yelkani 10 marta aylantiring"];
const TANA = [["Bo'yin", 100, 56, ["boyin"]], ["Yelka", 76, 68, ["qollar", "boyin"]], ["Ko'krak", 104, 78, ["otjimaniya"]], ["Qorin", 100, 100, ["qorin", "planka"]], ["Bel", 124, 104, ["mushuk", "kopri", "egilish"]], ["Son", 86, 134, ["otirish", "hamla"]], ["Boldir", 114, 164, ["oyoquchi"]]];
const DAM_ASBOB = {
  sozana() {
    const kunlar = Array.from({ length: 42 }, (_, i) => { const k = kunKalit(kunOldin(41 - i)); return [k, kunBali(kun(k))]; });
    const soni = kunlar.filter(([, b]) => b).length;
    och(`<h1>So'zanam</h1><p>${soni ? `${soni} ta gul tikildi. Ball qancha ko'p bo'lsa, gul shuncha katta.` : "Bugun birinchi belgini qo'ying, birinchi gulingiz tikiladi."}</p><svg id="sozana" viewBox="0 0 360 420" role="img" aria-label="Oxirgi 42 kun, ${soni} ta gul"><rect x="4" y="4" width="352" height="412" rx="20" class="s-mato"/><rect x="13" y="13" width="334" height="394" rx="14" fill="none" stroke="${IPAK.zar}" stroke-width="2" stroke-dasharray="7 5"/>${[0, 90, 180, 270].map((r) => `<g opacity=".55" transform="${{ 0: "translate(14 14)", 90: "translate(346 14) scale(-1 1)", 180: "translate(346 406) scale(-1 -1)", 270: "translate(14 406) scale(1 -1)" }[r]} scale(.42)">${novda}</g>`).join("")}${kunlar.map(([k, b], i) => { const x = 54 + (i % 6) * 50.4; const y = 50 + Math.floor(i / 6) * 53.4; return b ? `<g transform="translate(${x} ${y})"><g class="ochil" style="--i:${i}"><g transform="scale(${(0.2 + b / 290).toFixed(2)})">${kunGuli(k)}</g></g></g>` : `<path d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8" stroke="${IPAK.zar}" stroke-opacity=".45" stroke-width="1.800" stroke-linecap="round"/>`; }).join("")}</svg><p>Oxirgi 42 kun. Oxirgi gul bugungi kun.</p>`);
  },
  shukr() {
    const kalitS = `shb-shukr-${uid}`;
    const hammasi = store.json(kalitS);
    const bugun = hammasi[kunKalit()] || ["", "", ""];
    const oldingi = Object.entries(hammasi).filter(([k]) => k !== kunKalit()).sort().reverse().slice(0, 7);
    och(`<h1>Bugun nimaga shukr?</h1><p>Uchta kichik narsa ham yetadi. Faqat shu telefonda saqlanadi.</p><form id="sh-yoz">${bugun.map((v, i) => `<label class="sh">${gulSvg(i + 1, GULLAR[i])}<input maxlength="80" autocomplete="off" value="${esc(v)}" placeholder="${["Masalan: issiq non", "Kim yordam berdi?", "Nima kuldirdi?"][i]}" aria-label="${i + 1}-narsa"></label>`).join("")}<button class="tugma" type="submit">Saqlash</button></form>${oldingi.length ? `<h2 class="bosh">Oldingi kunlar</h2><dl id="sh-list">${oldingi.map(([k, v]) => `<div><dt>${formatDay(new Date(`${k}T00:00`))}</dt><dd>${v.filter(Boolean).map(esc).join(", ")}</dd></div>`).join("")}</dl>` : ""}`, (q) => {
      $("sh-yoz").onsubmit = (e) => {
        e.preventDefault();
        const v = [...q.querySelectorAll(".sh input")].map((x) => x.value.trim());
        if (!v.some(Boolean)) { q.querySelector(".sh input").focus(); return; }
        store.set(kalitS, JSON.stringify(Object.fromEntries(Object.entries({ ...hammasi, [kunKalit()]: v }).sort().slice(-60))));
        titra("ok"); yop(); bajar("shukr"); konfetti(); xabar("Saqlandi. Yaxshi narsalar ko'paysin!");
      };
    });
  },
  xotira() {
    const kartalar = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
    och(`<h1>Gul juftlari</h1><p id="x-gap">Bir xil ikki gulni toping</p><div id="xotira">${kartalar.map((g, i) => `<button type="button" data-x="${i}" aria-label="${i + 1}-karta, yopiq"><span><i>${gulSvg(0, ["#7c1a30", "#a8283f", "#7c1a30"])}</i><b>${gulSvg(g, GULLAR[g])}</b></span></button>`).join("")}</div><button class="tugma och" id="x-yana" type="button">Qaytadan</button>`, () => {
      let ochiq = []; let topildi = 0; let yurish = 0; let taymer = null;
      const tugma = (i) => $("xotira").children[i];
      const holat = (i, s) => { tugma(i).className = s; tugma(i).setAttribute("aria-label", `${i + 1}-karta, ${s ? `${kartalar[i] + 1}-gul` : "yopiq"}`); };
      $("x-yana").onclick = () => { titra(); DAM_ASBOB.xotira(); };
      $("xotira").onclick = (e) => {
        const b = e.target.closest("[data-x]");
        if (!b || b.className || ochiq.length === 2) return;
        const i = Number(b.dataset.x);
        titra(); holat(i, "ochiq"); ochiq.push(i);
        if (ochiq.length < 2) return;
        yurish += 1;
        const [p, q] = ochiq;
        if (kartalar[p] === kartalar[q]) {
          holat(p, "ochiq topildi"); holat(q, "ochiq topildi"); ochiq = []; topildi += 1; titra("medium");
          $("x-gap").textContent = topildi === 6 ? `Barakalla! ${yurish} ta urinishda topdingiz.` : `${topildi} / 6 juft`;
          if (topildi === 6) { konfetti(); titra("ok"); bajar("xotira"); }
        } else taymer = setTimeout(() => { holat(p, ""); holat(q, ""); ochiq = []; }, 850);
      };
      return () => clearTimeout(taymer);
    });
  },
  reaksiya() {
    och(`<h1>Tezkor gul</h1><p id="r-gap">Gul ochilishi bilan bosing. 5 marta.</p><button type="button" id="r-maydon" aria-label="Boshlash yoki bosish">${gulSvg(0, GULLAR[0])}<span id="r-son">Boshlash</span></button>`, () => {
      const m = $("r-maydon"); let holat = "bosh"; let vaqt = 0; let natija = []; let taymer = null;
      const kut = () => { holat = "kut"; m.className = "kut"; $("r-son").textContent = "Kuting"; taymer = setTimeout(() => { holat = "bos"; m.className = "gulladi"; $("r-son").textContent = "Bosing!"; vaqt = performance.now(); }, 1200 + Math.random() * 2200); };
      m.onpointerdown = () => bos();
      m.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); bos(); } };
      function bos() {
        if (holat === "dam") return;
        if (holat === "bosh") { natija = []; titra(); kut(); return; }
        if (holat === "kut") { clearTimeout(taymer); titra("heavy"); $("r-gap").textContent = "Shoshildingiz! Gul ochilishini kuting."; kut(); return; }
        natija.push(Math.round(performance.now() - vaqt)); titra("medium");
        holat = "dam"; m.className = "";
        $("r-son").textContent = `${natija.at(-1)} ms`;
        $("r-gap").textContent = `${natija.length} / 5`;
        if (natija.length < 5) { taymer = setTimeout(kut, 900); return; }
        const orta = Math.round(natija.reduce((a, b) => a + b) / 5);
        const eng = Math.min(orta, Number(store.get("shb-reaksiya")) || 9999);
        store.set("shb-reaksiya", String(eng));
        taymer = setTimeout(() => { holat = "bosh"; $("r-son").textContent = `${orta} ms`; $("r-gap").textContent = `O'rtacha ${orta} ms, eng yaxshingiz ${eng} ms. Uyqusiz kunlarda bu son oshadi. Yana bosib boshlang.`; bajar("reaksiya"); }, 900);
      }
      return () => clearTimeout(taymer);
    });
  },
  gildirak() {
    const rang = Object.values(IPAK);
    och(`<h1>Baxt g'ildiragi</h1><div id="gildirak"><i></i><svg viewBox="-110 -110 220 220" aria-hidden="true"><g id="g-ayl"><circle r="106" fill="${IPAK.zar}"/>${GILDIRAK.map((_, i) => `<path transform="rotate(${i * 45})" d="M0 0L-38.300-92.400A100 100 0 0 1 38.300-92.400Z" fill="${rang[i]}"/><g transform="rotate(${i * 45}) translate(0 -66) scale(.42)">${gul(i, GULLAR[(i + 2) % 6], false)}</g>`).join("")}<circle r="24" fill="${IPAK.sut}"/></g></svg><div class="g-mehr">${mehrRasm()}</div></div><p id="g-gap" class="markaz" aria-live="polite">Aylantiring, bitta kichik vazifa chiqadi</p><button class="tugma" id="g-ok" type="button">Aylantirish</button>`, () => {
      let burchakG = 0; let taymer = null; let tayyor = false;
      $("g-ok").onclick = () => {
        if (tayyor) { titra("ok"); yop(); bajar("gildirak"); konfetti(); xabar("Barakalla! Bitta gul qo'shildi."); return; }
        const i = Math.floor(Math.random() * 8);
        burchakG += 1800 + ((360 - i * 45 - (burchakG % 360)) + 360) % 360;
        $("g-ayl").style.transform = `rotate(${burchakG}deg)`;
        $("g-ok").disabled = true; titra("heavy");
        taymer = setTimeout(() => { tayyor = true; $("g-gap").innerHTML = `<strong class="katta">${GILDIRAK[i]}</strong>`; $("g-ok").disabled = false; $("g-ok").textContent = "Bajardim"; titra("ok"); }, sokin.matches ? 50 : 3300);
      };
      return () => clearTimeout(taymer);
    });
  },
  tana() {
    och(`<h1>Qayer charchadi?</h1><p>Nuqtani yoki nomini bosing, mos mashqni ko'rsataman.</p><div id="tana"><div class="t-odam">${gulSvg(2, GULLAR[2])}${odamcha("otirish").replace('class="odam', 'class="tik odam')}${TANA.map(([n, x, y], i) => `<button type="button" data-t="${i}" aria-label="${n}" style="left:${x / 2}%;top:${(y + 4) / 2}%"></button>`).join("")}</div><div class="t-nom">${TANA.map(([n], i) => `<button type="button" data-t="${i}">${n}</button>`).join("")}</div></div><div id="t-mashq"></div><p>Og'riq kuchli bo'lsa yoki o'tmasa, mashq qilmang, shifokorga ko'rining.</p>`, (q) => {
      const tik = q.querySelector(".tik"); koruvchi.unobserve(tik); odamlar.delete(tik); odamniChiz(tik, 0);
      $("tana").onclick = (e) => {
        const b = e.target.closest("[data-t]");
        if (!b) return;
        titra();
        q.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.t === b.dataset.t)));
        $("t-mashq").innerHTML = TANA[b.dataset.t][3].map((id) => `<div class="mash"><i class="f-qizil">${odamcha(id)}</i><div><h2>${MASHQLAR[id].nom}</h2><p>${MASHQLAR[id].qoida}</p></div></div>`).join("");
        odamlarniYoq($("t-mashq"));
        $("t-mashq").scrollIntoView({ block: "nearest", behavior: sokin.matches ? "auto" : "smooth" });
      };
    });
  },
};
