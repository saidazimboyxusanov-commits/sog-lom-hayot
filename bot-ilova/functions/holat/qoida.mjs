// Ma'lumotni tozalash va birlashtirish qoidalari. Bot ham, ilova ham faqat shu qoida natijasini oladi.
export const KUNLAR = 120;
const son = (v, eng) => (Number.isFinite(v) ? Math.min(eng, Math.max(0, Math.round(v * 10) / 10)) : undefined);
const royxat = (v, soni) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && /^[\w-]{1,24}$/.test(x)))].slice(0, soni) : undefined);
const matn = (v, uzun) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, uzun) : undefined);
const vaqt = (v, hozir) => (Number.isFinite(v) && v > 0 ? Math.min(Math.round(v), hozir + 86400000) : 0);
const bosh = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

// w suv, v harakat daqiqasi, s uyqu soati, m kayfiyat, h odatlar, f ovqat guruhlari, x mashqlar, p dastur kuni, z viktorina
export function kunTozala(d, hozir) {
  const f = d.f && typeof d.f === "object" ? bosh(Object.fromEntries(["sabzavot", "meva", "oqsil", "don", "sut"].map((k) => [k, son(d.f[k], 20)]))) : undefined;
  return bosh({ u: vaqt(d.u, hozir), w: son(d.w, 30), v: son(d.v, 600), s: son(d.s, 16), m: son(d.m, 5), h: royxat(d.h, 20), x: royxat(d.x, 20), p: son(d.p, 21), z: son(d.z, 200), f });
}
export function profilTozala(p, hozir) {
  const oh = Array.isArray(p.oh) ? p.oh.slice(0, 8).map((o) => ({ id: String(o?.id || "").replace(/[^\w-]/g, "").slice(0, 24), n: matn(o?.n, 40) })).filter((o) => o.id && o.n) : undefined;
  return bosh({ u: vaqt(p.u, hozir), gw: son(p.gw, 20), gv: son(p.gv, 180), n: son(p.n, 21), d: /^\d{4}-\d\d-\d\d$/.test(p.d) ? p.d : undefined, r: royxat(p.r, 40), oh, ch: p.ch && /^[a-z]{1,12}$/.test(p.ch.id) && /^\d{4}-\d\d-\d\d$/.test(p.ch.d) ? { id: p.ch.id, d: p.ch.d } : undefined, maq: royxat(p.maq, 4) });
}
export function birlashtir(eski, yangi, hozir = Date.now()) {
  const nol = eski.nol || 0; // shu vaqtgacha bo'lgan hamma narsa o'chirilgan
  const days = { ...(eski.days || {}) };
  for (const [kun, d] of Object.entries(yangi.days || {}).slice(0, KUNLAR + 10)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(kun) || !d || typeof d !== "object") continue;
    const toza = kunTozala(d, hozir);
    if (toza.u > Math.max(nol, days[kun]?.u || 0)) days[kun] = toza;
  }
  let profile = eski.profile || {};
  if (yangi.profile && typeof yangi.profile === "object") {
    const toza = profilTozala(yangi.profile, hozir);
    if (toza.u > Math.max(nol, profile.u || 0)) profile = toza;
  }
  return { days: Object.fromEntries(Object.entries(days).sort().slice(-KUNLAR)), profile, nol };
}
export function tozalangan(eski, hozir = Date.now()) {
  return { days: {}, profile: {}, nol: Math.max(hozir, eski.nol || 0, eski.profile?.u || 0, ...Object.values(eski.days || {}).map((d) => d.u || 0)) };
}
