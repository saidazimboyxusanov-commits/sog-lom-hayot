// bot_kontent.py dan olingan: 21 kunlik dastur va viktorina. Ikkisi bir xil turishi kerak.
const DASTUR21 = [
 [
  "Suv kuni",
  "Uyqudan keyin tana suvsiraydi.",
  "Uyg'onib yoki hozir bir stakan suv iching."
 ],
 [
  "Birinchi sayr",
  "Kuniga 20 daqiqa yurish yurak xavfini kamaytiradi.",
  "15 daqiqa tez yuring."
 ],
 [
  "Yashil likopcha",
  "Sabzavot tola va vitamin beradi.",
  "Bugun ikki mahal ovqatga sabzavot qo'shing."
 ],
 [
  "Tinch uyqu",
  "Ekran yorug'ligi uyquni kechiktiradi.",
  "Yotishdan 30 daqiqa oldin telefonni qo'ying."
 ],
 [
  "Yumshoq tana",
  "Cho'zilish bel va bo'yinni bo'shatadi.",
  "5 daqiqa cho'ziling."
 ],
 [
  "Shirin ichimliksiz",
  "Bir banka gazli ichimlikda 7–9 qoshiq shakar bor.",
  "Bugun shirin ichimlik ichmang."
 ],
 [
  "Birinchi hafta",
  "Dam olish ham mashg'ulotning bir qismi.",
  "20 daqiqa hech narsasiz dam oling."
 ],
 [
  "Zina kuni",
  "Zinadan chiqish oyoq va yurakni ishlatadi.",
  "Lift o'rniga zinadan yuring yoki 20 marta o'tirib-turing."
 ],
 [
  "Oqsilli nonushta",
  "Oqsil tushgacha to'q tutadi.",
  "Nonushtaga tuxum, tvorog yoki loviya yeng."
 ],
 [
  "Nafas kuni",
  "Uzun nafas chiqarish yurak urishini sekinlatadi.",
  "3 daqiqa nafas mashqi qiling."
 ],
 [
  "Ko'zga dam",
  "Ekranga qaraganda kam pirpiraymiz.",
  "Uch marta 20 soniyadan uzoqqa qarang."
 ],
 [
  "Meva kuni",
  "Butun mevada tola bor, sharbatda yo'q.",
  "Ikki xil meva yeng."
 ],
 [
  "To'g'ri qomat",
  "Uzoq o'tirish belni charchatadi.",
  "Har soatda bir marta turib, yelkani orqaga torting."
 ],
 [
  "Yaqinlar kuni",
  "Yaxshi munosabat sog'liq uchun ham muhim.",
  "Yaqin odamingizga qo'ng'iroq qiling."
 ],
 [
  "Kuch kuni",
  "Mushak suyak va bo'g'imni asraydi.",
  "10 tadan uch marta o'tirib-turing."
 ],
 [
  "Tuzni kamaytirish",
  "Ortiqcha tuz qon bosimini oshiradi.",
  "Ovqatni avval tatib ko'ring, keyin tuz soling."
 ],
 [
  "Yorug' tong",
  "Ertalabki yorug'lik tana soatini sozlaydi.",
  "Uyg'ongach 10 daqiqa yorug'likka chiqing."
 ],
 [
  "Sekin ovqat",
  "To'qlik hissi 15–20 daqiqada keladi.",
  "Bir mahal ovqatni telefonsiz, shoshmay yeng."
 ],
 [
  "Tola kuni",
  "Tola ichak va qon shakariga foydali.",
  "Oq non o'rniga qora non, grechka yoki loviya tanlang."
 ],
 [
  "Ekransiz soat",
  "Miya ham dam olishi kerak.",
  "Bir soat ekransiz o'tkazing."
 ],
 [
  "Yakun kuni",
  "Uch haftada boshladingiz, endi davom ettirish qoldi.",
  "Eng yoqqan uchta odatni tanlang va davom eting."
 ]
];
const VIKTORINA = [
 [
  "Kattalarga odatda necha soat uyqu tavsiya qilinadi?",
  "7–9 soat",
  [
   "4–5 soat",
   "5–6 soat",
   "11–12 soat"
  ],
  "Ko'pchilik kattalarga 7 soatdan kam uyqu yetmaydi."
 ],
 [
  "Ovqat bilan achchiq choy ichilsa, nima kamroq so'riladi?",
  "Temir",
  [
   "Suv",
   "Yog'",
   "Shakar"
  ],
  "Choyni ovqatdan 30–60 daqiqa keyin ichgan yaxshiroq."
 ],
 [
  "Haftada qancha o'rtacha harakat tavsiya etiladi?",
  "Kamida 150 daqiqa",
  [
   "20 daqiqa",
   "50 daqiqa",
   "Faqat dam olish kuni"
  ],
  "Bu kuniga 20–25 daqiqa tez yurish degani."
 ],
 [
  "Qaysi birida C vitamini ko'proq?",
  "Bulg'or qalampiri",
  [
   "Guruch",
   "Non",
   "Tuxum"
  ],
  "Qizil bulg'or qalampirida C vitamini apelsindan ham ko'p."
 ],
 [
  "20-20-20 qoidasi nima uchun?",
  "Ko'zni dam oldirish",
  [
   "Qorin mushagi",
   "Tish yuvish",
   "Uyquga ketish"
  ],
  "Har 20 daqiqada 20 soniya 6 metrdan uzoqqa qarang."
 ],
 [
  "Qo'lni sovunlab kamida qancha yuvish kerak?",
  "20 soniya",
  [
   "3 soniya",
   "7 soniya",
   "5 daqiqa"
  ],
  "Kaft, barmoq orasi va tirnoq ostini unutmang."
 ],
 [
  "Kuniga tuz taxminan qanchadan oshmagani yaxshi?",
  "5 gramm",
  [
   "15 gramm",
   "25 gramm",
   "50 gramm"
  ],
  "Bu bir choy qoshiq. Ko'pi non va kolbasada yashiringan."
 ],
 [
  "Yangi odat o'rtacha qancha vaqtda shakllanadi?",
  "Taxminan 2 oy",
  [
   "3 kun",
   "1 hafta",
   "5 yil"
  ],
  "Tadqiqotda o'rtacha 66 kun chiqqan, har kimda har xil."
 ],
 [
  "Asal kimga berilmaydi?",
  "1 yoshgacha bolaga",
  [
   "Sportchiga",
   "O'quvchiga",
   "Keksalarga"
  ],
  "Go'dakda og'ir zaharlanish (botulizm) xavfi bor."
 ],
 [
  "Mizg'ish necha daqiqadan oshmagani ma'qul?",
  "20–30 daqiqa",
  [
   "2 soat",
   "3 soat",
   "5 soat"
  ],
  "Uzoqroq uxlasangiz, garangsib turasiz."
 ],
 [
  "Qaysi biri o'simlik oqsiliga boy?",
  "Loviya",
  [
   "Bodring",
   "Olma",
   "Karam"
  ],
  "Mosh va no'xat ham zo'r manba."
 ],
 [
  "Teri quyosh nurida qaysi vitaminni ishlab chiqaradi?",
  "D vitamini",
  [
   "A vitamini",
   "C vitamini",
   "K vitamini"
  ],
  "Qishda u ko'proq yetishmaydi."
 ],
 [
  "Kofeni uyqudan qancha oldin to'xtatgan yaxshi?",
  "Kamida 6 soat",
  [
   "10 daqiqa",
   "1 soat",
   "Farqi yo'q"
  ],
  "Kofein tanada soatlab qoladi."
 ],
 [
  "Meva va sabzavot kuniga qancha bo'lsin?",
  "Taxminan 400 gramm",
  [
   "50 gramm",
   "100 gramm",
   "3 kilogramm"
  ],
  "Bu taxminan besh hovuch."
 ],
 [
  "O'zbekistonda tez yordam raqami qaysi?",
  "103",
  [
   "101",
   "102",
   "104"
  ],
  "101 yong'in xavfsizligi, 102 militsiya, 104 gaz xizmati."
 ],
 [
  "Tishni kuniga necha marta yuvish kerak?",
  "2 marta",
  [
   "Haftada 1 marta",
   "10 marta",
   "Faqat to'ylarda"
  ],
  "Har safar ikki daqiqa, kechqurungisi eng muhimi."
 ]
];
