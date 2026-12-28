// Ochiladigan oynalar: asboblar, retsept, maqola, sozlama. Mashg'ulot pleyeri, Mehr suhbati va ilovaning ochilishi.
const oyna = $("oyna");
let tozala = null; // ochiq oynadagi taymerni to'xtatadi
function och(html, keyin) {
  yopIchki();
  $("oyna-ich").innerHTML = html;
  if (!oyna.open) oyna.showModal();
  oyna.scrollTop = 0;
  odamlarniYoq(oyna);
  tozala = keyin?.($("oyna-ich")) || null;
  orqaTugma();
}
function yopIchki() { tozala?.(); tozala = null; }
function yop() { yopIchki(); if (oyna.open) oyna.close(); orqaTugma(); }
$("oyna-yop").addEventListener("click", () => { titra(); yop(); });
oyna.addEventListener("cancel", (e) => { e.preventDefault(); yop(); });
oyna.addEventListener("click", (e) => { if (e.target === oyna) yop(); });
function orqaTugma() { try { if (oyna.open || $("pleyer").open || bolim !== "bugun") tg?.BackButton?.show(); else tg?.BackButton?.hide(); } catch { /* eski Telegram */ } }
function orqaga() { if ($("pleyer").open) pleyerYop(); else if (oyna.open) yop(); else ot("bugun"); }
const surgich = (id, min, max, qadam, v, rang) => `<input id="${id}" type="range" min="${min}" max="${max}" step="${qadam}" value="${v}" style="--rr:${rang};--f:${((v - min) / (max - min)) * 100}%">`;
oyna.addEventListener("input", (e) => { if (e.target.type === "range") e.target.style.setProperty("--f", `${((e.target.value - e.target.min) / (e.target.max - e.target.min)) * 100}%`); });
const vergul = (n) => String(n).replace(".", ",");

/* ---------- Uyqu va harakat ---------- */

$("uyqu").addEventListener("click", () => {
  titra();
  och(`<h1>Kecha necha soat uxladingiz?</h1><div class="markaz"><p class="katta"><span id="u-son"></span> soat</p><p id="u-gap"></p></div>${surgich("u-sur", 3, 12, 0.5, kun().s || 7.5, "var(--binafsha)")}<button class="tugma" id="u-ok" type="button">Saqlash</button><button class="tugma och" id="u-hisob" type="button">Qachon yotishni hisoblash</button>`, () => {
    const chiz = () => { const v = Number($("u-sur").value); $("u-son").textContent = vergul(v); $("u-gap").textContent = v < 6 ? "Kam. Bugun yarim soat ertaroq yoting." : v < 7 ? "Biroz kam, kattalarga 7–9 soat kerak." : v <= 9.5 ? "Ayni kerakli oraliq." : "Ko'p. Har kuni shunday bo'lsa, shifokorga ayting."; };
    $("u-sur").oninput = chiz; chiz();
    $("u-ok").onclick = () => { titra("ok"); const v = Number($("u-sur").value); yop(); kunniYoz((d) => { d.s = v; }); };
    $("u-hisob").onclick = () => ASBOB.yotish();
  });
});
$("harakat").addEventListener("click", () => {
  titra();
  och(`<h1>Qancha harakat qildingiz?</h1><p>Sayr, sport, velosiped, uy ishi ham hisob. Bugun: ${kun().v || 0} daqiqa.</p><div class="qator">${[5, 10, 15, 20, 30, 45].map((n) => `<button type="button" data-daq="${n}">+${n}</button>`).join("")}</div><button class="tugma" id="h-mashq" type="button">Mashg'ulotlarni ochish</button>${kun().v ? '<button class="tugma och" id="h-nol" type="button">Bugungisini nolga tushirish</button>' : ""}`, (q) => {
    q.querySelectorAll("[data-daq]").forEach((b) => { b.onclick = () => { titra("medium"); yop(); harakatQosh(Number(b.dataset.daq)); }; });
    $("h-mashq").onclick = () => { yop(); ot("mashq"); };
    if ($("h-nol")) $("h-nol").onclick = () => { yop(); kunniYoz((d) => { d.v = 0; }); };
  });
});

/* ---------- Tovush ---------- */

const TOVUSHLAR = {
  "yomg'ir": { nom: "Yomg'ir", type: "highpass", freq: 900, gain: 0.16 },
  dengiz: { nom: "Dengiz", type: "lowpass", freq: 520, gain: 0.55, wave: 0.1 },
  shamol: { nom: "Shamol", type: "bandpass", freq: 420, gain: 0.7, wave: 0.07, sweep: 220 },
  soy: { nom: "Soy", type: "bandpass", freq: 1500, gain: 0.35, wave: 0.45, sweep: 500 },
  shovqin: { nom: "Oq shovqin", type: "lowpass", freq: 2600, gain: 0.22 },
};
let audio = null;
let bufer = null;
let yangragan = null;
function audioOch() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  audio ||= new Audio();
  if (audio.state === "suspended") audio.resume();
  return audio;
}
function tovush(id) {
  const oldingi = yangragan?.id;
  yangragan?.toxtat();
  yangragan = null;
  if (!id || id === oldingi || !audioOch()) return;
  if (!bufer) {
    bufer = audio.createBuffer(1, audio.sampleRate * 6, audio.sampleRate);
    const data = bufer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const { type, freq, gain, wave, sweep } = TOVUSHLAR[id];
  const bosh = audio.createGain();
  bosh.gain.setValueAtTime(0.0001, audio.currentTime);
  bosh.gain.linearRampToValueAtTime(0.6, audio.currentTime + 1.2);
  bosh.connect(audio.destination);
  const manba = Object.assign(audio.createBufferSource(), { buffer: bufer, loop: true });
  const filtr = Object.assign(audio.createBiquadFilter(), { type });
  filtr.frequency.value = freq;
  const kuch = audio.createGain();
  kuch.gain.value = gain;
  manba.connect(filtr).connect(kuch).connect(bosh);
  manba.start();
  const tugun = [manba];
  if (wave) {
    const t = audio.createOscillator();
    const ch = audio.createGain();
    t.frequency.value = wave;
    ch.gain.value = gain * 0.55;
    t.connect(ch).connect(kuch.gain);
    if (sweep) { const s = audio.createGain(); s.gain.value = sweep; t.connect(s).connect(filtr.frequency); }
    t.start();
    tugun.push(t);
  }
  yangragan = { id, toxtat() { bosh.gain.cancelScheduledValues(audio.currentTime); bosh.gain.setTargetAtTime(0, audio.currentTime, 0.15); tugun.forEach((x) => x.stop(audio.currentTime + 0.9)); } };
}
function bip(freq = 880, uzun = 0.12) {
  if (!audioOch()) return;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.18, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + uzun);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + uzun);
}

/* ---------- Asboblar ---------- */

const MATOLAR = [["anor", "Anor"], ["lojuvard", "Lojuvard"], ["binafsha", "Binafsha"]];
function matoTanla(id) {
  if (!MATOLAR.some(([m]) => m === id)) return;
  document.body.dataset.mato = id;
  store.set("shb-mato", id);
  const rang = { anor: "#4a0d1f", lojuvard: "#142a72", binafsha: "#43196f" }[id];
  document.querySelector("meta[name=theme-color]").content = rang;
  try { tg?.setHeaderColor?.(rang); tg?.setBackgroundColor?.(rang); } catch { /* eski Telegram */ }
}
const ASBOB = {
  ...DAM_ASBOB,
  nafas(boshla) {
    och(`<h1>Nafas mashqi</h1><div class="markaz"><div class="nafas-doira"><div id="n-mehr">${mehrRasm()}</div></div><p class="katta" id="n-gap">Tayyormisiz?</p><p id="n-vaqt">Mehr kattalashsa nafas oling, kichraysa chiqaring</p></div><div class="qator" id="n-tur" role="group" aria-label="Uzunligi">${[1, 2, 3].map((n) => `<button type="button" data-n="${n}" aria-pressed="${n === 2}">${n} daqiqa</button>`).join("")}</div><button class="tugma" id="n-ok" type="button">Boshlash</button><p>Boshingiz aylansa, to'xtang va odatdagidek nafas oling.</p>`, () => {
      let soat = null;
      let daq = 2;
      const toxta = (gap) => { clearInterval(soat); soat = null; $("n-mehr").className = ""; $("n-mehr").style.removeProperty("--nv"); $("n-gap").textContent = gap; $("n-ok").textContent = "Boshlash"; $("n-tur").hidden = false; };
      $("n-tur").onclick = (e) => { const b = e.target.closest("[data-n]"); if (!b) return; daq = Number(b.dataset.n); $("n-tur").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
      $("n-ok").onclick = () => {
        titra("medium");
        if (soat) { toxta("To'xtatildi"); return; }
        const jami = daq * 60;
        let t = 0;
        $("n-ok").textContent = "To'xtatish";
        $("n-tur").hidden = true;
        const qadam = () => {
          if (t >= jami) { toxta("Barakalla!"); $("n-vaqt").textContent = "Yelkangiz bo'shashganini sezdingizmi?"; titra("ok"); konfetti(); kunniYoz((d) => { d.x = [...new Set([...(d.x || []), "nafas"])]; }); return; }
          if (t % 10 === 0 || t % 10 === 4) { const ol = t % 10 === 0; $("n-mehr").style.setProperty("--nv", ol ? "4s" : "6s"); $("n-mehr").className = ol ? "ol" : "chiqar"; $("n-gap").textContent = ol ? "Nafas oling" : "Sekin chiqaring"; titra("soft"); }
          $("n-vaqt").textContent = `${Math.floor((jami - t) / 60)}:${String((jami - t) % 60).padStart(2, "0")}`;
          t += 1;
        };
        soat = setInterval(qadam, 1000);
        qadam();
      };
      if (boshla === true) $("n-ok").click();
      return () => clearInterval(soat);
    });
  },
  puls() {
    och(`<h1>Puls o'lchash</h1><p>Ikki barmoqni bilak yoki bo'yindagi tomirga qo'ying. Har urishda yurakni bosing.</p><div class="markaz"><button class="puls" id="p-bos" type="button" aria-label="Yurak urishi">${belgi("yurak")}</button><p class="katta" id="p-son">0 / 15</p><p id="p-gap">Tinch o'tirib, bir maromda bosing</p></div>`, () => {
      let vaqtlar = [];
      $("p-bos").onclick = () => {
        const h = performance.now();
        if (vaqtlar.length && h - vaqtlar.at(-1) > 3000) vaqtlar = [];
        vaqtlar.push(h);
        titra("medium");
        $("p-bos").classList.remove("ur"); void $("p-bos").offsetWidth; $("p-bos").classList.add("ur");
        if (vaqtlar.length < 16) { $("p-son").textContent = `${vaqtlar.length} / 15`; $("p-gap").textContent = "Davom eting"; return; }
        const p = Math.round(60000 / ((vaqtlar.at(-1) - vaqtlar[0]) / (vaqtlar.length - 1)));
        vaqtlar = [];
        $("p-son").textContent = `${p} / daqiqa`;
        $("p-gap").textContent = p < 40 || p > 180 ? "Bu natija g'alati. Qaytadan, har urishda bir marta bosib ko'ring." : p < 60 ? "60 dan past. Sportchilarda oddiy, bosh aylansa shifokorga ko'rining." : p <= 100 ? "Tinch holatda kattalar uchun odatiy oraliq: 60–100." : "100 dan yuqori. Harakat yoki hayajondan keyin oddiy. Tinch holatda tez-tez shunday bo'lsa, shifokorga ko'rining.";
      };
    });
  },
  koz() {
    och(`<h1>Ko'zga dam</h1><p id="k-gap">Boshni qimirlatmang, nuqtani faqat ko'z bilan kuzating.</p><div id="koz-maydon"><i id="k-nuqta"></i></div><button class="tugma" id="k-ok" type="button">Boshlash, 40 soniya</button>`, () => {
      let faol1 = true;
      $("k-ok").onclick = () => {
        titra();
        $("k-ok").hidden = true;
        const bosh = performance.now();
        (function kadr(h) {
          if (!faol1) return;
          const t = Math.max(0, (h - bosh) / 1000);
          const W = $("koz-maydon").clientWidth / 2 - 26;
          let x = 0; let y = 0; let gap;
          if (t < 10) { x = Math.sin(t * 1.5) * W; gap = "O'ngga va chapga"; } else if (t < 20) { y = Math.sin(t * 1.5) * 120; gap = "Tepaga va pastga"; } else if (t < 30) { x = Math.sin(t * 1.3) * W; y = Math.sin(t * 2.6) * 100; gap = "Sakkiz shaklida"; } else gap = "Endi uzoqqa qarang va tez-tez pirpirating";
          $("k-nuqta").style.transform = `translate(${x}px,${y}px)`;
          if ($("k-gap").textContent !== gap) $("k-gap").textContent = gap;
          if (t < 40) requestAnimationFrame(kadr);
          else { $("k-gap").textContent = "Bo'ldi! Ko'zingiz rahmat aytadi."; $("k-ok").hidden = false; titra("ok"); kunniYoz((d) => { d.x = [...new Set([...(d.x || []), "koz"])]; }); }
        }(bosh));
      };
      return () => { faol1 = false; };
    });
  },
  tovush() {
    och(`<h1>Tinch tovush</h1><p>Uyqu yoki diqqat uchun. Oynani yopsangiz ham yangrayveradi.</p><div class="qator" id="t-list">${Object.entries(TOVUSHLAR).map(([id, t]) => `<button type="button" data-t="${id}">${t.nom}</button>`).join("")}</div>`, () => {
      const chiz = () => $("t-list").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === yangragan?.id)));
      $("t-list").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { titra(); tovush(b.dataset.t); chiz(); } };
      chiz();
    });
  },
  yotish() {
    och(`<h1>Qachon yotish kerak?</h1><label class="maydon">Ertaga turish vaqti<input id="y-vaqt" type="time" value="07:00"></label><div class="qator" id="y-list"></div><p>Bir uyqu davri taxminan 90 daqiqa, uxlab ketishga 15 daqiqa qo'shildi. Odamlarda bu farq qiladi, o'zingizga qulayini tanlang.</p>`, () => {
      const chiz = () => {
        const [s, d] = ($("y-vaqt").value || "07:00").split(":").map(Number);
        $("y-list").innerHTML = [6, 5].map((n) => { const m = (s * 60 + d - n * 90 - 15 + 1440) % 1440; return `<button type="button" disabled style="color:inherit"><span class="katta">${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}</span><br>${vergul(n * 1.5)} soat uyqu</button>`; }).join("");
      };
      $("y-vaqt").oninput = chiz; chiz();
    });
  },
  vazn() {
    och(`<h1>Vazn indeksi</h1><div class="qator"><label class="maydon">Bo'y, sm<input id="v-boy" type="number" inputmode="numeric" min="120" max="230" placeholder="170"></label><label class="maydon">Vazn, kg<input id="v-vazn" type="number" inputmode="decimal" min="30" max="250" placeholder="65"></label></div><div class="markaz"><p class="katta" id="v-son">–</p><p id="v-gap">Raqamlar hech qayerga yuborilmaydi va saqlanmaydi.</p></div><p>Faqat 18 yoshdan kattalar uchun. Homiladorlarda va mushagi ko'p odamlarda indeks to'g'ri ko'rsatmaydi.</p>`, (q) => {
      q.oninput = () => {
        const b = Number($("v-boy").value);
        const v = Number($("v-vazn").value);
        if (!(b >= 120 && b <= 230 && v >= 30 && v <= 250)) { $("v-son").textContent = "–"; $("v-gap").textContent = "Bo'y va vaznni to'liq yozing."; return; }
        const i = v / (b / 100) ** 2;
        $("v-son").textContent = vergul(i.toFixed(1));
        $("v-gap").textContent = i < 18.5 ? "Me'yordan past. To'yimli ovqatlaning va shifokor bilan maslahatlashing." : i < 25 ? "Kattalar uchun odatiy oraliq: 18,5–24,9." : i < 30 ? "Me'yordan biroz yuqori. Sayr va likopcha qoidasidan boshlang." : "Me'yordan yuqori. Rejani shifokor bilan tuzgan ma'qul.";
      };
    });
  },
  test() {
    let i = 0;
    let togri = 0;
    const savollar = VIKTORINA.slice().sort(() => Math.random() - 0.5).slice(0, 5);
    const savol = () => {
      if (i >= savollar.length) {
        och(`<h1>Test tugadi</h1><div class="markaz"><p class="katta">${togri} / 5</p><p>${togri === 5 ? "Hammasi to'g'ri, zo'r!" : togri >= 3 ? "Yaxshi natija. Yana bir marta urinib ko'ring." : "Bilmaslik ayb emas, endi bilib oldingiz."}</p></div><button class="tugma" id="s-yana" type="button">Yana 5 ta savol</button>`, () => { $("s-yana").onclick = () => ASBOB.test(); });
        if (togri === 5) konfetti();
        return;
      }
      const [s, ok, xato, izoh] = savollar[i];
      och(`<h1>${i + 1}/5. ${s}</h1><div class="tanlov">${[ok, ...xato].sort(() => Math.random() - 0.5).map((j) => `<button type="button">${j}</button>`).join("")}</div><p id="s-izoh" aria-live="polite"></p><button class="tugma" id="s-keyin" type="button" hidden>Davom etish</button>`, (q) => {
        const tanlov = q.querySelector(".tanlov");
        tanlov.onclick = (e) => {
          if (!e.target.matches("button") || !$("s-keyin").hidden) return;
          const yaxshi = e.target.textContent === ok;
          titra(yaxshi ? "ok" : "heavy");
          [...tanlov.children].forEach((b) => { if (b.textContent === ok) b.className = "togri"; });
          if (yaxshi) { togri += 1; kunniYoz((d) => { d.z = (d.z || 0) + 1; }); } else e.target.className = "xato";
          $("s-izoh").textContent = izoh;
          $("s-keyin").hidden = false;
        };
        $("s-keyin").onclick = () => { titra(); i += 1; savol(); };
      });
    };
    savol();
  },
  maqola() {
    och(`<h1>Maqolalar</h1><div style="display:grid;gap:10px">${MAQOLALAR.map((m, i) => `<button type="button" class="mash taom" data-maq="${i}"><i class="f-${m.rang}">${belgi("kitob")}</i><div><h2>${m.nom}</h2><p>${m.daq} daqiqa</p></div></button>`).join("")}</div>`, (q) => {
      q.querySelectorAll("[data-maq]").forEach((b) => { b.onclick = () => { titra(); const m = MAQOLALAR[b.dataset.maq]; och(`<h1>${m.nom}</h1><ol>${m.matn.map((x) => `<li>${x}</li>`).join("")}</ol><button class="tugma och" id="m-orqa" type="button">Boshqa maqolalar</button>`, () => { $("m-orqa").onclick = () => ASBOB.maqola(); }); }; });
    });
  },
  sozlama() {
    const m = maqsad();
    och(`<h1>Sozlamalar</h1><label class="maydon"><span>Kunlik suv: <b id="z-w">${m.w}</b> stakan</span>${surgich("z-suv", 4, 14, 1, m.w, "var(--suv)")}</label><label class="maydon"><span>Kunlik harakat: <b id="z-v">${m.v}</b> daqiqa</span>${surgich("z-har", 10, 90, 5, m.v, "var(--qizil)")}</label><button class="tugma" id="z-ok" type="button">Saqlash</button><div class="maydon"><span>Mato rangi</span><div class="matolar" id="z-mato">${MATOLAR.map(([id, n]) => `<button type="button" class="${id}" data-mato="${id}" aria-pressed="${(document.body.dataset.mato || "anor") === id}">${gulSvg(0, GULLAR[0])}${n}</button>`).join("")}</div></div><p>${kalit ? "Belgilaringiz bot chati bilan bog'langan. Eslatmalarni chatda /eslatma orqali yoqing." : "Belgilar faqat shu qurilmada. Chat bilan bog'lash uchun ilovani botdagi tugmadan oching."}</p><button class="tugma och" id="z-och" type="button">Hamma ma'lumotni o'chirish</button>`, () => {
      $("z-suv").addEventListener("input", (e) => { $("z-w").textContent = e.target.value; });
      $("z-har").addEventListener("input", (e) => { $("z-v").textContent = e.target.value; });
      $("z-ok").onclick = () => { const [gw, gv] = [Number($("z-suv").value), Number($("z-har").value)]; titra("ok"); yop(); profilniYoz((p) => { p.gw = gw; p.gv = gv; }); xabar("Saqlandi"); };
      $("z-mato").onclick = (e) => { const b = e.target.closest("[data-mato]"); if (!b) return; titra(); matoTanla(b.dataset.mato); $("z-mato").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
      let aniq = false;
      $("z-och").onclick = async () => {
        if (!aniq) { aniq = true; $("z-och").textContent = "Qaytarib bo'lmaydi. Rostdan o'chiraymi?"; return; }
        clearTimeout(saqla.t);
        try {
          let nol = H.nol;
          if (kalit) { const r = await fetch("/api/holat", { method: "POST", body: JSON.stringify({ k: kalit, ochir: true }) }); if (!r.ok) throw new Error(); nol = (await r.json()).nol || nol; }
          H = { days: {}, profile: {}, nol };
        } catch { $("z-och").textContent = "Internet yo'q, o'chirilmadi. Qayta bosing."; return; }
        store.set(JOY, JSON.stringify(H));
        store.set("shb-ism", ""); store.set(`shb-shukr-${uid}`, "{}"); store.set("shb-reaksiya", "");
        yop(); hammasiniChiz(); xabar("Hammasi o'chirildi");
      };
    });
  },
};
document.querySelector("main").addEventListener("click", (e) => { const b = e.target.closest("[data-asbob]"); if (b) { titra(); ASBOB[b.dataset.asbob](); } });
$("sozla").addEventListener("click", () => { titra(); ASBOB.sozlama(); });
$("taomlar").addEventListener("click", (e) => {
  const b = e.target.closest("[data-taom]");
  if (!b) return;
  titra();
  const t = TAOMLAR[b.dataset.taom];
  och(`<h1>${t.nom}</h1><p>${t.payt}, ${t.vaqt} daqiqa. ${t.foyda}.</p><h2>Kerak bo'ladi</h2><p>${t.k.join(", ").replace(/^./, (c) => c.toUpperCase())}</p><h2>Tayyorlash</h2><ol>${t.qadam.map((q) => `<li>${q}</li>`).join("")}</ol><p>Allergiyangiz bo'lsa, tarkibini tekshiring.</p>`);
});
$("kutubxona").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mashq-och]");
  if (!b) return;
  titra();
  const id = b.dataset.mashqOch;
  const m = MASHQLAR[id];
  och(`<h1>${m.nom}</h1><div class="markaz"><div style="width:min(260px,70vw)">${odamcha(id)}</div></div><h2>${m.joy}</h2><p>${m.qoida}</p><p>Og'riq yoki bosh aylanishi bo'lsa, darhol to'xtang.</p><button class="tugma" id="q-ok" type="button">${belgi("play")}40 soniya qilish</button>`, () => { $("q-ok").onclick = () => { yop(); pleyerOch({ id, nom: m.nom, qadam: [[id, 40]] }); }; });
});

/* ---------- Mashg'ulot pleyeri ---------- */

const pleyer = $("pleyer");
let P = null;
let ekranQulfi = null;
function pleyerOch(dastur) {
  audioOch();
  P = { dastur, i: 0, tur: "tayyor", qoldi: 5, jami: 5, pauza: false, ish: 0 };
  pleyer.showModal();
  navigator.wakeLock?.request("screen").then((q) => { if (P) ekranQulfi = q; else q.release(); }).catch(() => {});
  pleyerChiz();
  P.soat = setInterval(tik, 1000);
  orqaTugma();
}
function pleyerYop() {
  if (!P) return;
  clearInterval(P.soat);
  // Yarmida chiqilsa ham bajarilgan daqiqalar hisobga o'tadi.
  const daq = Math.round(P.ish / 60);
  const tugadi = P.tur === "tugadi";
  P = null;
  ekranQulfi?.release().catch(() => {});
  ekranQulfi = null;
  document.body.append($("konfetti")); // pleyer ichida qolsa, keyingi mashg'ulot uni o'chirib yuborardi
  pleyer.close();
  if (!tugadi && daq) { harakatQosh(daq); xabar(`${daq} daqiqa hisobga qo'shildi`); }
  orqaTugma();
}
function pleyerChiz() {
  const { dastur, i, tur } = P;
  const [id] = dastur.qadam[Math.min(i, dastur.qadam.length - 1)];
  const m = MASHQLAR[id];
  pleyer.classList.toggle("dam", tur !== "ish");
  if (tur === "tugadi") {
    const daq = Math.max(1, Math.round(P.ish / 60));
    pleyer.innerHTML = `<div></div><div class="markaz" style="align-content:center"><div style="width:190px">${mehrRasm()}</div><h1>Barakalla!</h1><p>${dastur.nom}: ${daq} daqiqa harakat</p></div><button class="tugma" style="max-width:440px;" data-p="yop" type="button">Tayyor</button>`;
    return;
  }
  pleyer.innerHTML = `<div class="p-tepa"><button class="dumaloq" data-p="yop" type="button" aria-label="Mashg'ulotdan chiqish">${belgi("yop")}</button><div class="p-yol" aria-hidden="true">${dastur.qadam.map((_, n) => `<i class="${n < i || (n === i && tur === "ish") ? "ha" : ""}"></i>`).join("")}</div></div>
  <div class="p-orta"><svg class="halqa" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle class="yuruvchi" cx="50" cy="50" r="48" pathLength="100"/></svg>${odamcha(id)}</div>
  <div class="p-past"><h1>${tur === "ish" ? m.nom : `${tur === "dam" ? "Dam oling. Keyingisi" : "Tayyorlaning"}: ${m.nom.toLowerCase()}`}</h1><p class="katta" id="p-qoldi"></p><p>${m.qoida}</p><div class="p-amal"><button class="dumaloq" data-p="oldin" type="button" aria-label="Oldingi mashq">${belgi("oldingi")}</button><button class="dumaloq yirik" data-p="pauza" type="button" aria-label="Pauza">${belgi("pauza")}</button><button class="dumaloq" data-p="keyin" type="button" aria-label="Keyingisi">${belgi("keyingi")}</button></div></div>`;
  odamlarniYoq(pleyer);
  soatniChiz();
}
function soatniChiz() {
  $("p-qoldi").textContent = P.qoldi;
  pleyer.querySelector(".halqa .yuruvchi").style.strokeDasharray = `${(P.qoldi / P.jami) * 100} 200`;
}
function keyingisi() {
  const { dastur } = P;
  const qadam = (tur, s) => { P.tur = tur; P.qoldi = s; P.jami = s; };
  if (P.tur !== "ish") { qadam("ish", dastur.qadam[P.i][1]); bip(1100, 0.3); titra("heavy"); }
  else if (P.i + 1 < dastur.qadam.length) { P.i += 1; qadam("dam", 10); bip(600, 0.25); titra("medium"); }
  else {
    P.tur = "tugadi";
    clearInterval(P.soat);
    const daq = Math.max(1, Math.round(P.ish / 60));
    harakatQosh(daq);
    // Mashqlar shunchaki o'tkazib yuborilgan bo'lsa, mashg'ulot bajarilgan hisoblanmaydi.
    if (P.ish >= dastur.qadam.reduce((a, [, s]) => a + s, 0) / 2) kunniYoz((d) => { d.x = [...new Set([...(d.x || []), dastur.id])]; });
    bip(1320, 0.5); titra("ok"); pleyerChiz(); konfettiPleyer();
    return;
  }
  pleyerChiz();
}
function konfettiPleyer() { pleyer.append($("konfetti")); konfetti(); setTimeout(() => document.body.append($("konfetti")), 2600); }
function tik() {
  if (!P || P.pauza || document.hidden) return;
  P.qoldi -= 1;
  if (P.tur !== "tayyor") P.ish += 1;
  if (P.qoldi <= 0) { keyingisi(); return; }
  if (P.qoldi <= 3) bip();
  soatniChiz();
}
pleyer.addEventListener("cancel", (e) => { e.preventDefault(); pleyerYop(); });
pleyer.addEventListener("click", (e) => {
  const b = e.target.closest("[data-p]");
  if (!b || !P) return;
  titra();
  const nima = b.dataset.p;
  if (nima === "yop") pleyerYop();
  else if (nima === "pauza") { P.pauza = !P.pauza; b.innerHTML = belgi(P.pauza ? "play" : "pauza"); b.setAttribute("aria-label", P.pauza ? "Davom etish" : "Pauza"); }
  else if (nima === "keyin") { P.pauza = false; keyingisi(); }
  else { P.i = Math.max(0, P.i - 1); P.tur = "tayyor"; P.qoldi = P.jami = 3; P.pauza = false; pleyerChiz(); }
});
$("mashq").addEventListener("click", (e) => {
  const b = e.target.closest("[data-dastur]");
  if (!b) return;
  titra();
  const p = DASTURLAR.find((x) => x.id === b.dataset.dastur);
  och(`<h1>${p.nom}</h1><p>${p.izoh}. ${uzunlik(p)} daqiqa, ${p.daraja.toLowerCase()} daraja.</p><div class="mash"><i class="f-${p.rang}">${odamcha(p.qadam[0][0])}</i><div><h2>Tartibi</h2><p>${p.qadam.map(([id, s]) => `${MASHQLAR[id].nom} ${s} s`).join(", ")}</p></div></div><p>Yurak kasalligi, homiladorlik yoki yangi jarohat bo'lsa, avval shifokordan so'rang.</p><button class="tugma" id="d-ok" type="button">${belgi("play")}Boshlash</button>`, () => { $("d-ok").onclick = () => { yop(); pleyerOch(p); }; });
});

/* ---------- Mehr ---------- */

const gaplar = $("gaplar");
let band = false;
const pastga = () => gaplar.scrollTo({ top: gaplar.scrollHeight, behavior: sokin.matches ? "auto" : "smooth" });
function gap(tur, matn) { const p = document.createElement("p"); p.className = tur; p.textContent = matn; gaplar.append(p); pastga(); return p; }
function takliflar(list) { $("taklif").replaceChildren(...list.map((t) => Object.assign(document.createElement("button"), { type: "button", textContent: t }))); $("taklif").scrollLeft = 0; }
function yubor(matn) {
  matn = matn.trim();
  if (!matn || band) return;
  band = true;
  gap("s", matn);
  takliflar([]);
  const nuqta = gap("m yozyapti", "");
  const javob = suhbat(matn);
  const chips = window.mehrChips.slice();
  setTimeout(() => {
    nuqta.remove();
    gap("m", javob);
    takliflar(chips);
    $("mehr-yuz").classList.add("gapiryapti");
    setTimeout(() => $("mehr-yuz").classList.remove("gapiryapti"), Math.min(3500, 500 + javob.length * 18));
    band = false;
  }, sokin.matches ? 0 : 500 + Math.min(700, javob.length * 4));
}
$("yoz").addEventListener("submit", (e) => { e.preventDefault(); if (band) return; yubor($("matn").value); $("matn").value = ""; });
$("taklif").addEventListener("click", (e) => { if (e.target.matches("button")) { titra(); yubor(e.target.textContent); } });
const HAZIL = ["Suv idishi nega xursand? Chunki uni hech kim unutmadi!", "Sabzi nega o'zini yaxshi ko'radi? Ildizi baquvvat-da!", "Divan menga qo'ng'iroq qildi: «Bugun ham kelasanmi?» dedi. «Avval yurib kelaman», dedim.", "Yostiq nega eng yaxshi do'st? Sakkiz soat indamay tinglaydi!"];
let hazil = Math.floor(Math.random() * HAZIL.length);
const keyinroq = (ish) => setTimeout(ish, 1900);
// Mehr gapirib qolmay, ishni ham bajaradi.
window.mehrAction = (toza) => {
  const m = maqsad();
  if (/(?:qancha|nechta|necha)\s.*suv.*ichdim|suv.*(?:qancha|nechta|necha)\s.*ichdim/.test(toza)) return `Bugun ${kun().w || 0} stakan yozilgan, maqsad ${m.w}.`;
  const kecha = /kecha/.test(toza); // kechagi ish bugunga yozilmaydi
  let x = !kecha && toza.match(/(?:(\d+)\s*(?:ta\s+)?stakan\s+)?suv(?:ni)?\s+(?:ham\s+)?(?:ichdim|ichib oldim|qo'sh)/);
  if (x) { const n = Math.min(5, Math.max(1, Number(x[1]) || 1)); suvQosh(n); return `${n} stakan qo'shdim. Bugun ${kun().w}/${m.w}. ${kun().w >= m.w ? "Maqsad bajarildi!" : "Shoshilmasdan davom eting."}`; }
  x = !kecha && (toza.match(/(\d+)\s*(daqiqa|minut|soat)\s+(?:.{0,20}\s)?(?:yurdim|yugurdim|mashq qildim|sayr qildim|suzdim|raqs)/) || toza.match(/(?:^|\s)(?:yurdim|yugurdim|mashq qildim|sayr qildim)/));
  if (x) { const n = Math.min(180, x[1] ? Number(x[1]) * (x[2] === "soat" ? 60 : 1) : 10); harakatQosh(n); return `Zo'r! ${n} daqiqa harakat qo'shdim, bugun jami ${kun().v}. ${x[1] ? "" : "Aniq vaqtini aytsangiz ham bo'ladi, masalan «25 daqiqa yurdim»."}`.trim(); }
  x = toza.match(/(\d{1,2})(?:[.,](\d))?\s*soat\s*(?:u[xh]lad)/);
  if (x && Number(x[1]) <= 16) { const s = Number(`${x[1]}.${x[2] || 0}`); kunniYoz((d) => { d.s = s; }); return `${vergul(s)} soat uyquni yozib qo'ydim. ${s < 7 ? "Biroz kam, bugun yarim soat ertaroq yoting." : "Tanangiz rahmat aytadi."}`; }
  if (/nafas\s+mashq|nafas.*boshla/.test(toza)) { keyinroq(() => ASBOB.nafas(true)); return "Boshladik. Yelkangizni bo'shating, hozir ochaman."; }
  if (/(?:tovush|musiqa).*(?:o'chir|to'xtat)/.test(toza)) { tovush(null); return "Tovushni o'chirdim."; }
  x = toza.match(/(yomg'ir|dengiz|shamol|soy)\S*.*(?:tovush|qo'y|yoq)/);
  if (x) { if (yangragan?.id !== x[1]) tovush(x[1]); window.mehrChips = ["Tovushni o'chir"]; return `${x[1][0].toUpperCase()}${x[1].slice(1)} tovushini qo'ydim.`; }
  const joylar = [[/xotira|o'yin/, () => ASBOB.xotira(), "Gul juftlari o'yinini"], [/g'ildirak/, () => ASBOB.gildirak(), "Baxt g'ildiragini"], [/so'zana/, () => ASBOB.sozana(), "So'zanangizni"], [/tana/, () => ASBOB.tana(), "Tana xaritasini"], [/test|viktorina/, () => ASBOB.test(), "Testni"], [/puls/, () => ASBOB.puls(), "Pulsni"], [/maqola/, () => ASBOB.maqola(), "Maqolalarni"], [/mashq|mashg'ulot|cho'zil/, () => ot("mashq"), "Mashqlarni"], [/retsept|taom|ovqat/, () => ot("ovqat"), "Ovqat bo'limini"], [/natija|nishon|daraja/, () => ot("natija"), "Natijalarni"], [/sozlama/, () => ASBOB.sozlama(), "Sozlamalarni"]];
  const joy = /(?:^|\s)(?:och|ochib ber|ko'rsat|boshla)\S*[.!]?$/.test(toza) && joylar.find(([r]) => r.test(toza));
  if (joy) { keyinroq(joy[1]); return `${joy[2]} ochyapman.`; }
  if (/bugungi (?:holat|natija|hisobot)|holatim(?! (?:yomon|og'ir))/.test(toza)) { const d = kun(); return `Bugun ${kunBali(d)} ball:\n• Suv: ${d.w || 0}/${m.w} stakan\n• Harakat: ${d.v || 0}/${m.v} daqiqa\n• Uyqu: ${d.s ? `${vergul(d.s)} soat` : "yozilmagan"}\n• Odatlar: ${(d.h || []).length}\n• Ketma-ket: ${zanjir()} kun`; }
  if (/hazil|latifa|kuldir/.test(toza)) { window.mehrChips = ["Yana hazil ayt"]; hazil += 1; return HAZIL[hazil % HAZIL.length]; }
  return null;
};

/* ---------- Ochilish ---------- */

matoTanla(store.get("shb-mato") || "anor");
$("quyosh").addEventListener("click", () => { titra(); ot("mehr"); });
gap("m", "Salom! Men Mehrman. Uyqu, ovqat, suv, sport yoki kayfiyat haqida so'rang. «2 stakan suv ichdim» desangiz, o'zim yozib qo'yaman.");
takliflar(["Bugungi holatim", "Charchadim", "Nima yeyman?", "Uxlolmayapman", "Hazil ayt"]);
const klaviatura = () => { const v = window.visualViewport; const bor = document.activeElement?.matches("input:not([type=range])") && (!v || v.height < screen.height * 0.72) && matchMedia("(pointer: coarse)").matches; document.body.classList.toggle("klav", Boolean(bor)); if (v) document.body.style.height = bor ? `${v.height}px` : ""; pastga(); };
window.visualViewport?.addEventListener("resize", klaviatura);
addEventListener("focusout", () => setTimeout(klaviatura, 120));
addEventListener("resize", kursorniSur);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { hammasiniChiz(); sinxron(); } });
if (tg) {
  tg.ready();
  tg.expand();
  try { tg.disableVerticalSwipes?.(); tg.BackButton?.onClick(orqaga); } catch { /* eski Telegram */ }
}
if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then((eski) => eski?.update()).catch(() => {}); // eski sayt nusxasini almashtiradi
ot(params.get("joy") || "bugun");
if (!BOLIMLAR.some(([b]) => b === (params.get("joy") || "bugun"))) ot("bugun");
if (ASBOB[params.get("asbob")]) ASBOB[params.get("asbob")]();
document.fonts?.ready.then(kursorniSur);
sinxron();
