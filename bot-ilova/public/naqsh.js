// So'zana naqshlari: gul, novda, gul qoshig'i. Hamma bezak shu yerdan chiqadi.
const IPAK = { anor: "#d8324a", marjon: "#ff7a52", zar: "#f4c26b", feruza: "#38bdb6", lojuvard: "#4a72e8", pushti: "#f294ae", sut: "#fdebd2", barg: "#86ad58" };
const YAPROQ = [
  "M0-12C11-19 14-39 0-50C-14-39-11-19 0-12Z",
  "M0-12C15-20 18-43 7-49Q2-44 0-39Q-2-44-7-49C-18-43-15-20 0-12Z",
  "M0-12L9-30Q7-42 0-50Q-7-42-9-30Z",
  "M-4-12C-15-24-13-46 0-49C13-46 15-24 4-12Z",
  "M0-12C5-22 17-24 14-37Q9-34 6-36Q6-45 0-50Q-6-45-6-36Q-9-34-14-37C-17-24-5-22 0-12Z",
  "M0-12Q12-30 5-50Q-3-44-7-32Q-7-20 0-12Z",
];
const SONI = [10, 8, 12, 8, 6, 12];
// tur 0..5, c: [tashqi barg, ichki barg, o'zak]. Radiusi 50.
function gul(tur, c = ["anor", "zar", "lojuvard"], ip = true) {
  const [a, b, o] = c.map((x) => IPAK[x] || x);
  const n = SONI[tur % 6];
  const yap = YAPROQ[tur % 6];
  const aylana = (soni, bur, qilib) => Array.from({ length: soni }, (_, i) => qilib((360 / soni) * i + bur)).join("");
  return `<g class="gul">${aylana(n, 0, (g) => `<path transform="rotate(${g})" d="${yap}" fill="${a}"/>${ip ? `<path transform="rotate(${g})" d="${yap}" fill="url(#ip)"/>` : ""}`)}${ip ? aylana(n, 180 / n, (g) => `<circle transform="rotate(${g})" cy="-40" r="2.200" fill="${b}"/>`) : ""}${aylana(n, 180 / n, (g) => `<path transform="rotate(${g}) scale(.62)" d="${yap}" fill="${b}"/>`)}<circle r="14" fill="${o}"/><circle r="9.500" fill="none" stroke="${IPAK.sut}" stroke-width="2" stroke-dasharray="2.500 2.500"/><circle r="4" fill="${b}"/></g>`;
}
const gulSvg = (tur, c, sinf = "") => `<svg class="gs ${sinf}" viewBox="-52 -52 104 104" aria-hidden="true">${gul(tur, c)}</svg>`;
const GULLAR = [["anor", "zar", "lojuvard"], ["marjon", "sut", "anor"], ["feruza", "zar", "anor"], ["pushti", "anor", "zar"], ["lojuvard", "pushti", "zar"], ["zar", "anor", "feruza"]];
// Egilgan novda va barglar: burchak bezagi
const novda = `<g fill="none" stroke="${IPAK.barg}" stroke-width="3" stroke-linecap="round"><path d="M8 150C10 90 40 40 150 10"/><path d="M30 86q22 0 26 22M62 48q24 6 24 28M100 26q22 10 18 32"/></g>${[[14, 112, -60], [22, 84, 40], [44, 62, -70], [58, 50, 60], [84, 33, -50], [104, 24, 80], [128, 16, -30]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C8-6 10-17 0-25C-10-17-8-6 0 0Z" fill="${IPAK.barg}"/>`).join("")}${[[56, 112, 0], [86, 80, 1], [118, 62, 3]].map(([x, y, i]) => `<g transform="translate(${x} ${y}) scale(.3)">${gul(i, GULLAR[i], false)}</g>`).join("")}`;
const burchak = (sinf) => `<svg class="burchak ${sinf}" viewBox="0 0 170 170" aria-hidden="true">${novda}</svg>`;

document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="ip" width="3.200" height="3.200" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M0 0V3.200" stroke="#fff" stroke-opacity=".3" stroke-width="1.100"/></pattern></defs></svg><div id="mato" aria-hidden="true">${[0, 2, 4, 1].map((i) => gulSvg(i, GULLAR[i], `m${i}`)).join("")}</div>`);

// Bosh sahifadagi ulkan gul: 20 barg, har biri 5 ball. Bo'sh barg ipda chizilgan, to'lgani tikilgan.
const BARGLAR = 20;
const kattaGul = () => {
  const uzun = "M0-74C17-86 21-124 0-146C-21-124-17-86 0-74Z";
  const kalta = "M0-70C10-78 11-94 0-104C-11-94-10-78 0-70Z";
  const r = ["anor", "marjon", "pushti", "zar"];
  return `<svg class="gardish" viewBox="-172 -172 344 344" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<circle transform="rotate(${i * 9})" cy="-160" r="${i % 2 ? 2 : 3.6}" fill="${i % 2 ? IPAK.zar : IPAK.feruza}"/>`).join("")}</svg><svg viewBox="-172 -172 344 344" aria-hidden="true">${Array.from({ length: BARGLAR }, (_, i) => `<g transform="rotate(${i * 18})"><path class="chok" d="${uzun}"/><g class="yap" style="--k:${i}"><path d="${uzun}" fill="${IPAK[r[i % 4]]}"/><path d="${uzun}" fill="url(#ip)"/><path d="M0-84V-128" stroke="${IPAK.sut}" stroke-opacity=".75" stroke-width="1.800" stroke-dasharray="3 4" stroke-linecap="round"/></g></g>`).join("")}${Array.from({ length: BARGLAR }, (_, i) => `<path transform="rotate(${i * 18 + 9})" d="${kalta}" fill="${IPAK[i % 2 ? "feruza" : "lojuvard"]}"/>`).join("")}<circle r="76" fill="${IPAK.zar}"/><circle r="71" fill="#5a0f24"/></svg>`;
};
// Uchib tushadigan gulbarglar
const uchqun = (n) => Array.from({ length: n }, (_, i) => `<i class="uch" style="left:${(i * 37 + 9) % 100}%;--t:${9 + (i % 5) * 2}s;--k:${-i * 1.7}s;--x:${(i % 2 ? 1 : -1) * (20 + i * 5)}px;background:${Object.values(IPAK)[i % 5 === 2 ? 5 : i % 5]}"></i>`).join("");
const gajak = `<svg class="gajak" width="100%" height="26" aria-hidden="true"><defs><pattern id="gj" width="40" height="26" patternUnits="userSpaceOnUse"><path d="M0 26V20Q20-14 40 20V26Z" class="gj-f"/><path d="M0 20Q20-14 40 20" fill="none" stroke="${IPAK.zar}" stroke-width="2"/><circle cx="20" cy="15" r="3" fill="${IPAK.marjon}"/><circle cx="0" cy="21" r="2.500" fill="${IPAK.feruza}"/><circle cx="40" cy="21" r="2.500" fill="${IPAK.feruza}"/></pattern></defs><rect width="100%" height="26" fill="url(#gj)"/></svg>`;
