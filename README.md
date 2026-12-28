# Yaxshi odat — sog'lom turmush tarzi boti

Asosiy g'oya: har kun — bitta Rishton lagani. Bajarilgan har bir odat va
ichilgan suv laganning bir naqshini bo'yaydi.

**Bot chati:** `/start`, `/maslahat`, `/eslatma` (yoki `/eslatma 07:30`),
`/help`. Tugmalar yangi xabar yubormaydi, mavjud xabarni yangilaydi. Aloqa
uzilsa, bot o'zi qayta ulanadi.

**Ilova:** Bugun (odatlar, suv, reja), Mashqlar (nafas, cho'zilish, ko'zga dam),
Natija (4 haftalik lagan taqvimi), Profil (eslatma, tana tahlili, mavzu rangi).

Odatlar va sozlamalar Telegram CloudStorage orqali sinxronlanadi. Yosh, bo'y va
vazn faqat qurilmada saqlanadi. 18 yoshgacha BMI hisoblanmaydi. Maslahatlar
umumiy ma'lumot, tashxis emas.

Fayllar: `bot.py` — bot; `index.html`, `style.css`, `app.js`, `plate.js` — ilova;
`assets/welcome.png` — bot yuboradigan rasm (`bot.py` bilan birga tursin).

Qo'shimcha Python kutubxonalari kerak emas; Python 3.8 yoki yangiroq versiyasi
yetarli.

## Ishga tushirish (Windows PowerShell)

1. Telegram'da `@BotFather` orqali bot yarating va token oling. Tokenni hech
   kimga yubormang yoki kodga yozmang.
2. PowerShell'da loyiha papkasiga o'ting:

   ```powershell
   cd "C:\Users\SAIDAZIM\Desktop\telegram bot"
   ```

3. Netlify'ga kirib, `https://app.netlify.com/drop` sahifasini oching.
   Loyiha papkasida faqat Mini App fayllaridan iborat yuklash papkasini
   tayyorlang:

   ```powershell
   New-Item -ItemType Directory -Force -Path miniapp-upload | Out-Null
   Copy-Item -Path index.html, style.css, app.js, plate.js -Destination miniapp-upload -Force
   ```

   `miniapp-upload` papkasini Netlify oynasiga sudrab tashlang. Netlify bergan
   ommaviy HTTPS manzilni saqlab qo'ying. Faqat shu to'rtta sahifa faylini
   yuklang; `bot.py` va tokenni yuklamang.
4. PowerShell'da token va hosting manzilini o'rnatib, botni ishga tushiring.
   Tokenni va manzilni o'zingiznikiga almashtiring:

   ```powershell
   $env:TELEGRAM_BOT_TOKEN = "BOTFATHER_BERGAN_TOKEN"
   $env:TELEGRAM_WEB_APP_URL = "https://SIZNING-MINI-APP-MANZILINGIZ"
   $env:BOT_DATABASE_PATH = "$PWD\wellness-bot.sqlite3"
   python bot.py
   ```

Bot ishga tushganda Telegram chat menyusidagi **Ochish** tugmasini
HTTPS manzilga sozlaydi. Eski bot jarayoni ishlayotgan bo'lsa, avval `Ctrl+C`
bosing, so'ng yangi muhit o'zgaruvchilari bilan qayta ishga tushiring.
Eslatmalar bot ishlab turgandagina yuboriladi. Bulut xizmatida bot uchun
doimiy ishlaydigan Python jarayoni va `BOT_DATABASE_PATH` uchun saqlanib
qoladigan disk tanlang; vaqtinchalik disk qayta ishga tushganda eslatma
sozlamalarini yo'qotishi mumkin. Ilovada
eslatma saqlanganda bot chati ochiladi: **START** bosilgach u kuchga kiradi.

## Render'da botni doimiy ishlatish

Loyiha ildizidagi `render.yaml` Render Background Worker va eslatmalar uchun
1 GB persistent diskni sozlaydi. Hozirgi Render tarifida eng kichik worker
taxminan $7/oy, 1 GB disk esa $0.25/oy turadi; yakuniy narxni deploydan oldin
Render sahifasida tekshiring. Bepul web-service 15 daqiqa kiruvchi trafik
bo'lmasa uxlaydi, shu sababli eslatmalar uchun mos emas.

Render Blueprint Git provayderdagi repodan deploy qiladi. Kodni o'zingizning
shaxsiy GitHub repongizga joylab, Render'da **New > Blueprint** orqali
`render.yaml` faylini ulang. Deploy rejasida worker va disk narxlarini ko'rib
tasdiqlang; `TELEGRAM_BOT_TOKEN` qiymatini faqat Render so'ragan maxfiy
Environment Variable maydoniga kiriting. Tokenni repoga yoki `render.yaml`
fayliga yozmang. Frontend Netlify'da qoladi; Mini App ZIP'i alohida
yangilanadi.

## Mini App'ni yangilash

Mini App fayllarini o'zgartirgandan so'ng:

```powershell
cd "C:\Users\SAIDAZIM\Desktop\telegram bot"
Copy-Item -Path index.html, style.css, app.js, plate.js -Destination miniapp-upload -Force
```

Netlify'dagi mavjud loyiha ichidan **Deploys** bo'limiga o'tib, yangilangan
`miniapp-upload` papkasini yoki loyiha ildizidagi tayyor `miniapp-upload.zip`
arxivini upload joyiga tashlang. Windows `Compress-Archive` yaratgan, ichida
`\` yo'llari bo'lgan ZIP fayllarni ishlatmang. Sayt manzili o'zgarmasa, botni
qayta sozlash shart emas.
# Demo Day uchun tezkor yo'riqnoma

## Nimalar ishlaydi

- Bugun, Mashqlar, Taqvim, Maqsadlarim, Natija, Yutuqlar, Kayfiyatim, Profil va Sozlamalar bo'limlari.
- Odat va suv qaydlari; mavjud Telegram CloudStorage sinxronlashi qo'llab-quvvatlansa ishlaydi.
- Uyqu, kayfiyat, fokus taymeri, shaxsiy maqsadlar va Mehr energiyasi qurilmada saqlanadi.
- Mehr's Little World, mini o'yinlar va oldindan sozlangan oflayn maslahatlar.
- Mehr chatidagi ovoz funksiyalari faqat brauzer qo'llab-quvvatlaganda ishlaydi.

Mehr haqiqiy generativ AI emas. API kaliti yoki serverga ulanmagan va bu holat interfeysda DEMO deb ko'rsatiladi.

## Namoyishdan oldin

1. Saytning eng yangi fayllari `miniapp-upload` ichida. HTTPS hostingga shu papkani yuklang.
2. Hosting bergan manzilni bot ishlaydigan muhitdagi `TELEGRAM_WEB_APP_URL` ga kiriting.
3. Botni qayta ishga tushiring va Telegram'da `/start` bosing.
4. `Ilovani ochish` tugmasini bosing. Taqdimotda odat belgilash, Mehr olami, kayfiyat, Maqsadlarim va haftalik tahlilni ko'rsating.
5. Yangi sayt fayllari o'zgargan bo'lsa, `miniapp-upload`ni qayta yuklamasdan turib hostingdagi eski sahifa yangilanmaydi.

`.env.example` faqat namuna. Haqiqiy bot tokenini repo, sayt papkasi yoki chatga joylamang; hostingdagi maxfiy environment variable'dan foydalaning.

