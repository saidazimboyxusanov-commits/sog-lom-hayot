# Sog'lom Hayot — sog'lom turmush boti va Mini App

Har kun — shisha shar ichidagi bitta daraxt. Bajarilgan odat bir shoxni
gullatadi, ichilgan suv maysani o'stiradi.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `bot.py` | Telegram bot (qo'shimcha kutubxona kerak emas, Python 3.8+) |
| `bot_kontent.py` | Bot matnlari: sayohat bekatlari, viktorina, omad, suhbat |
| `index.html`, `style.css`, `app.js`, `plate.js`, `play.js`, `extra.js`, `art.js`, `mehr.js`, `motion.js`, `brain.js`, `garden.js`, `start.js` |
| `sw.js`, `manifest.json` | Telefonga o'rnatish va internetsiz ishlash | Mini App |
| `miniapp-upload/` | Netlify'ga yuklanadigan tayyor papka |
| `assets/welcome.png` | Bot yuboradigan rasm |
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

## 2. Botni kompyuterda yoqish

`.env.example` dan nusxa olib, `.env` deb nomlang va to'ldiring:

```
TELEGRAM_BOT_TOKEN=BotFather bergan token
TELEGRAM_WEB_APP_URL=https://sizning-saytingiz
ADMIN_ID=sizning Telegram ID raqamingiz
```

So'ng `botni-yoqish.bat` ni oching. Eslatmalar faqat bot yoniq paytda keladi.
Bot o'chiq turgan bo'lsa, o'tib ketgan eslatma 6 soat ichida yuboriladi
(1 soatdan ko'p kechiksa, 22:00 dan keyin yuborilmaydi).

## 3. Botni doimiy ishlatish (Render)

Kodni GitHub'ga joylang, Render'da **New > Blueprint** orqali `render.yaml` ni
ulang. Token va `ADMIN_ID` ni Render so'raganda kiriting. Bu pullik xizmat:
narxni tasdiqlashdan oldin Render sahifasida ko'ring. Bot bir vaqtda faqat
**bitta** joyda ishlashi kerak: Render'da yoqilgach, kompyuterdagisini o'chiring.

## Buyruqlar

- `/start`, `/maslahat`, `/help`
- `/sayohat` — 21 kunlik sayohat: har kuni bitta shahar va topshiriq
- `/viktorina`, `/omad` — savol-javob va kubik
- Oddiy yozilgan xabarga Mehr javob beradi (oldindan yozilgan, AI emas)
- `/eslatma` — sayohat, suv, harakat, uyqu va haftalik eslatmalar
- `/eslatma 07:30`, `/eslatma suv 11:00` — o'z vaqtingiz
- `/ochirish` — botdagi ma'lumotlarni o'chirish
- `/stat` — statistika, faqat `ADMIN_ID` egasi uchun

## Ma'lumotlar

- Odat, suv, uyqu, kayfiyat, maqsad va nishonlar: qurilmada va Telegram
  CloudStorage'da (oxirgi 150 kun).
- Yosh, bo'y, vazn, kundalik yozuvlari va Mehr bilan suhbat: faqat qurilmada.
- Bot bazasida: chat ID, vaqt mintaqasi, eslatma vaqtlari, birinchi va oxirgi
  faollik sanasi.

Mehr haqiqiy AI emas, javoblari oldindan yozilgan. Maslahatlar umumiy
ma'lumot, tashxis emas.

`.env` faylini hech kimga yubormang va GitHub'ga joylamang.
