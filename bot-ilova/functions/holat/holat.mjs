// Chat va ilova uchun umumiy xotira. Kalitni bot har kimga tasodifiy qilib beradi;
// bu yerda na ism, na Telegram raqami saqlanadi. Bo'sh so'rov shunchaki holatni qaytaradi.
import { getStore } from "@netlify/blobs";
import { birlashtir, tozalangan } from "./qoida.mjs";

const javob = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (request) => {
  if (request.method !== "POST") return javob({ xato: "faqat POST" }, 405);
  const matn = await request.text();
  if (matn.length > 80000) return javob({ xato: "juda katta" }, 413);
  let kirish;
  try { kirish = JSON.parse(matn); } catch { return javob({ xato: "JSON emas" }, 400); }
  if (!kirish || typeof kirish.k !== "string" || !/^[\w-]{32,64}$/.test(kirish.k)) return javob({ xato: "kalit yaroqsiz" }, 401);
  const ombor = getStore({ name: "holat", consistency: "strong" });
  const ozgaradi = kirish.ochir === true || kirish.profile || Object.keys(kirish.days || {}).length;
  // Chat va ilova bir vaqtda yozsa, biri ikkinchisini o'chirib yubormasligi uchun etag tekshiriladi.
  for (let i = 0; i < 4; i += 1) {
    const bor = await ombor.getWithMetadata(kirish.k, { type: "json" });
    const eski = bor?.data || { days: {}, profile: {} };
    if (!ozgaradi) return javob(eski);
    const yangi = kirish.ochir === true ? tozalangan(eski) : birlashtir(eski, kirish);
    if (bor && JSON.stringify(yangi) === JSON.stringify(eski)) return javob(eski); // yangilik yo'q, yozilmaydi
    const natija = await ombor.setJSON(kirish.k, yangi, bor ? { onlyIfMatch: bor.etag } : { onlyIfNew: true });
    if (natija?.modified !== false) return javob(yangi);
  }
  return javob({ xato: "band, qayta urining" }, 409);
};

export const config = { path: "/api/holat", rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ["ip", "domain"] } };
