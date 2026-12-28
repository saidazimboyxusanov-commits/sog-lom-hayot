# Sog'lom Hayot — sog'lom turmush boti va Mini App

Ikki alohida mahsulot: **sayt** (shu papkadagi sahifalar) va **bot** (chat va
uning ichida ochiladigan ilova, `bot-ilova/`). Dizayni ham, manzili ham boshqa.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `bot.py` | Telegram bot (qo'shimcha kutubxona kerak emas, Python 3.8+) |
| `bot_kontent.py` | Bot matnlari: 21 kunlik dastur, viktorina, omad, suhbat |
| `bot-ilova/` | Bot ichidagi ilova: `public/` sahifalar, `functions/` backend (Netlify Functions + Blobs) |
| `index.html`, `style.css`, `app.js`, `plate.js`, `play.js`, `extra.js`, `art.js`, `mehr.js`, `motion.js`, `brain.js`, `garden.js`, `start.js` | Sayt |
| `sw.js`, `manifest.json` | Saytni telefonga o'rnatish va internetsiz ishlash |
| `miniapp-upload/` | Netlify'ga yuklanadigan tayyor papka |
| `assets/chat/` | Bot chatining rasmlari: har ekranga bittadan, "Bugun" guli 5 bosqichda ochiladi |
| `render.yaml` | Botni Render'da doimiy ishlatish sozlamasi |

## 1. Saytni yangilash (Netlify)

Netlify'dagi loyihangiz → **Deploys** → `miniapp-upload` papkasini sudrab
tashlang. Manzil o'zgarmaydi.

Keyin sahifa fayllarini o'zgartirsangiz, avval papkani yangilang:

```powershell
Copy-Item index.html, style.css, app.js, plate.js, play.js, extra.js, art.js, mehr.js, motion.js, brain.js, garden.js, start.js, sw.js, manifest.json -Destination miniapp-upload -Force
```

`index.html` dagi `?v=11` va `sw.js` dagi `soglom-hayot-11` raqamini ham oshiring, aks holda telefonlarda eski
versiya qolib ketishi mumkin.

## 2. Bot ilovasini joylash (alohida Netlify loyihasi)

Backend bor, shuning uchun papkani sudrab tashlash yetmaydi. Netlify CLI bilan:

```powershell
cd bot-ilova; npm install; npx netlify deploy --prod
```

`TELEGRAM_WEB_APP_URL` shu ilova manzili bo'lishi kerak. Faylni o'zgartirsangiz,
`public/index.html` dagi `?v=6` raqamini oshiring.

## 3. Botni kompyuterda yoqish

`.env.example` dan nusxa olib, `.env` deb nomlang va to'ldiring:

```
TELEGRAM_BOT_TOKEN=BotFather bergan token
TELEGRAM_WEB_APP_URL=https://bot-ilovangiz-manzili
ADMIN_ID=sizning Telegram ID raqamingiz
```

So'ng `botni-yoqish.bat` ni oching. Eslatmalar faqat bot yoniq paytda keladi.
Bot o'chiq turgan bo'lsa, o'tib ketgan eslatma 6 soat ichida yuboriladi
(1 soatdan ko'p kechiksa, 22:00 dan keyin yuborilmaydi).

## 4. Botni doimiy ishlatish (Render)

Kodni GitHub'ga joylang, Render'da **New > Blueprint** orqali `render.yaml` ni
ulang. Token va `ADMIN_ID` ni Render so'raganda kiriting. Bu pullik xizmat:
narxni tasdiqlashdan oldin Render sahifasida ko'ring. Bot bir vaqtda faqat
**bitta** joyda ishlashi kerak: Render'da yoqilgach, kompyuterdagisini o'chiring.

## Buyruqlar

- `/start`, `/bugun` — bugungi suv, harakat, uyqu va kayfiyat
- `/dastur` — 21 kun, har kuni bitta kichik vazifa
- `/hafta`, `/maslahat`, `/help`
- «2 stakan suv ichdim», «20 daqiqa yurdim», «7 soat uxladim» — o'zi yozib qo'yadi
- `/viktorina`, `/omad` — savol-javob va kubik
- Oddiy yozilgan xabarga Mehr javob beradi (oldindan yozilgan, AI emas)
- `/eslatma` — dastur, suv, harakat, uyqu va haftalik eslatmalar
- `/eslatma 07:30`, `/eslatma suv 11:00` — o'z vaqtingiz
- `/ochirish` — ma'lumotlarni botdan ham, ilovadan ham o'chirish
- `/stat` — statistika, faqat `ADMIN_ID` egasi uchun

## Ma'lumotlar

**Bot va uning ilovasi**

- Suv, harakat, uyqu, kayfiyat, odat va dastur: bot bazasida, qurilmada va
  Netlify Blobs'da (oxirgi 120 kun). Serverda ism yoki Telegram raqami yo'q,
  yozuv har kimga berilgan tasodifiy kalit ostida turadi. Ilova havolasida shu
  kalit bor, uni boshqalarga yubormang.
- Mehr bilan suhbat saqlanmaydi. Vazn indeksi raqamlari yuborilmaydi.
- Bot bazasida yana: chat ID, vaqt mintaqasi, eslatma vaqtlari, faollik sanasi.

**Sayt**

- Odat, suv, uyqu, kayfiyat, maqsad va nishonlar: qurilmada va Telegram
  CloudStorage'da (oxirgi 150 kun).
- Yosh, bo'y, vazn, kundalik yozuvlari va Mehr bilan suhbat: faqat qurilmada.

Mehr haqiqiy AI emas, javoblari oldindan yozilgan. Maslahatlar umumiy
ma'lumot, tashxis emas.

`.env` faylini hech kimga yubormang va GitHub'ga joylamang.
