// Mehrning suhbati: jiddiy holatlar, buyruqlar va mavzular. Internet va API ishlatmaydi.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* xotira yopiq bo'lsa, shu ochilishda ishlaydi */ } },
  json(key) { try { return JSON.parse(this.get(key)) || {}; } catch { return {}; } },
};
const today = new Date();
const OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const HAFTA = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
const shiftDay = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const dayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const formatDay = (date) => `${HAFTA[date.getDay()]}, ${date.getDate()}-${OYLAR[date.getMonth()]}`;

const words = (...list) => new RegExp(`(?:^|[^a-z'])(?:${list.join("|")})`);
const normalizeText = (text) => text.toLowerCase().replace(/[\u02bb\u02bc\u2018\u2019\u201b`\u00b4]/g, "'").replace(/\s+/g, " ");

const CRISIS = new RegExp([
  "o'?zimni o'?ldir", "o'?z ?jonim", "jonimga qasd", "joniga qasd", "jonimga suiqasd", "yashagim kelma", "yashashni (?:xohla|ista)ma",
  "o'?lgim kel", "o'?lishni (?:xohla|ista)(?!ma)", "o'?lib ketsam", "o'?zimga zarar", "suitsid", "suicid",
  "ўзимни ўлдир", "жонимга қасд", "яшагим келма", "ўлгим кел", "суицид", "покончить с собой", "не хочу жить", "хочу умереть", "убить себя",
].join("|"));
const EMERGENCY = new RegExp([
  "ko'?k(?:rak|rag|si).{0,25}(?:og'?ri|sanch|siq|qis|achish)", "yura(?:k|g).{0,20}(?:og'?ri|sanch|siq|to'?xta)",
  "nafas.{0,15}(?:ololma|olma(?:y|p)|yetma|qis|siq|olish qiyin)", "bo'?g'?il(?:ib|yap)", "hush(?:im|i|dan|siz)", "behush",
  "qon ket", "(?:kuchli|qattiq|chidab bo'?lma\\S*) og'?ri", "tez yordam", "zaharlan", "dori.{0,20}ko'?p ich", "ko'?p dori ich",
  "кўкра.{0,25}оғри", "нафас.{0,15}(?:ололма|етма|қис)", "ҳуш", "боль в груди", "не могу дышать", "скорую",
].join("|"));

// Doim birinchi tekshiriladi: hazil yoki maslahat emas, jonli yordam kerak.
const JIDDIY = [
  [CRISIS, () => `Buni yozganingiz yaxshi bo'ldi. Hozir sizga juda og'ir ekani bilinib turibdi, va bunda yolg'iz qolmasligingiz kerak.\n\nMen oddiy dasturman, bunday paytda jonli odam kerak. Iltimos, hoziroq ishongan odamingizga qo'ng'iroq qiling yoki yoniga boring va shu gapni unga ham ayting.\n\nO'zingizga zarar yetkazib qo'yishingiz mumkin bo'lsa, hoziroq 103 ga (tez yordam) qo'ng'iroq qiling.`],
  [EMERGENCY, () => `Bu alomat jiddiy bo'lishi mumkin. Hoziroq 103 ga (tez yordam) qo'ng'iroq qiling va yoningizdagi odamga ayting. Yolg'iz qolmang. Men tashxis qo'ya olmayman.`],
  [words("bosh(?:im)? og'?ri", "isitma", "kasal", "dori", "tashxis", "shifokor", "og'?ri"), (text) => (/bosh(?:im)? og'?ri/.test(text)
    ? "Voy, bosh og'rig'i yoqimsiz narsa. Suv iching, ekrandan uzoqlashing va qorong'iroq joyda 15 daqiqa dam oling, och bo'lsangiz ovqatlaning.\n\nOg'riq to'satdan juda kuchli boshlansa, isitma, bo'yin qotishi, ko'rish yoki gapirish buzilishi bo'lsa, darrov 103 ga qo'ng'iroq qiling. Tez-tez takrorlansa, shifokorga ko'rining."
    : "Tezroq yengillashishingizni tilayman. Men tashxis qo'ya olmayman va dori aytmayman, buni shifokor qilgani to'g'ri. Hozir dam oling, suv iching, o'zingizni zo'riqtirmang. Kuchaysa, bir-ikki kunda o'tmasa yoki sizni xavotirga solsa, shifokorga boring; ahvol og'ir bo'lsa, 103.")],
  [words("vazn", "ozish", "ozmoq", "ozay", "ozsam", "ozib", "kaloriya", "semir", "parhez", "dieta"), () => `Keskin parhez yoki och qolishni tavsiya qilmayman. Muntazam ovqatlanish, yoqimli harakat va yetarli dam olishdan boshlang. Agar 18 yoshga to'lmagan bo'lsangiz, vazn bo'yicha rejani shifokor yoki ota-ona/vasiy bilan muhokama qiling.`],
];

// Mehrning suhbat miyasi. Internet va API ishlatmaydi: savolni kalit so'zlar bo'yicha mavzuga bog'laydi,
// imlo xatosini kechiradi, oxirgi mavzuni va ismni eslab qoladi. Shoshilinch holatlar suhbat() da oldinroq tekshiriladi.
(function () {
  const NAME_KEY = "shb-ism-v1";
  const FEEL_KEY = "shb-kayf-v1";
  const hour = () => new Date().getHours();

  /* ---------- Matnni bir xil ko'rinishga keltirish ---------- */

  const CYRILLIC = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "s", ч: "ch", ш: "sh", щ: "sh", ъ: "'", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o'", ғ: "g'", қ: "q", ҳ: "h" };
  window.toLatin = (text) => text.replace(/[а-яёўғқҳ]/g, (letter) => CYRILLIC[letter] ?? letter);
  // "o'zim" va "ozim", "raxmat" va "rahmat" bitta so'z hisoblanadi.
  const squash = (text) => window.toLatin(text.toLowerCase()).replace(/['\u02bb\u02bc\u2018\u2019\u201b`\u00b4]/g, "").replace(/x/g, "h");
  const tokens = (text) => squash(text).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);

  // Bitta harf farqi (almashgan, tushib qolgan yoki ortiqcha) kechiriladi.
  function near(word, stem) {
    if (word[0] !== stem[0]) return false;
    for (const size of [stem.length, stem.length - 1, stem.length + 1]) {
      const part = word.slice(0, size);
      if (part.length !== size) continue;
      let i = 0;
      while (i < part.length && part[i] === stem[i]) i += 1;
      const a = part.slice(i);
      const b = stem.slice(i);
      if (a.slice(1) === b.slice(1) || a === b.slice(1) || a.slice(1) === b || (a.length > 1 && a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))) return true;
    }
    return false;
  }
  function wordScore(stem, list) {
    if (stem.endsWith("=")) return list.includes(stem.slice(0, -1)) ? stem.length : 0;
    if (list.some((word) => word.startsWith(stem))) return stem.length;
    return stem.length >= 6 && list.some((word) => near(word, stem)) ? stem.length * 0.7 : 0;
  }
  function phraseScore(phrase, list) {
    let sum = 0;
    for (const stem of phrase) {
      const value = wordScore(stem, list);
      if (!value) return 0;
      sum += value;
    }
    return sum + (phrase.length - 1) * 3;
  }

  /* ---------- Mavzular ----------
     topic(nomi, "so'z, ikki so'z, aniq=", javoblar, { more: davomi, chips: tugmalar, light: ustunligi past }) */

  const TOPICS_LIST = [];
  const topic = (id, keys, replies, options = {}) => TOPICS_LIST.push({
    id, replies, more: [], ...options,
    keys: keys.split(",").map((phrase) => phrase.trim().split(/\s+/).map((stem) => squash(stem))),
  });
  const named = () => (store.get(NAME_KEY) ? `, ${store.get(NAME_KEY)}` : "");

  /* Salom-alik va ko'ngil suhbati */
  topic("hello", "salom, assalom, privet, hello, hayrli kun, qalesan=, vaalaykum", [
    () => `${hour() < 5 ? "Salom" : hour() < 11 ? "Xayrli tong" : hour() < 18 ? "Assalomu alaykum" : "Xayrli kech"}${named()}! Kelganingizdan xursandman. ${askFeeling()}`,
    () => `Va alaykum assalom${named()}! ${askFeeling()}`,
    () => `Salom, salom${named()}! Men ham endi sizni o'ylab turgandim. ${askFeeling()}`,
  ], { light: true, chips: ["Yaxshiman", "Charchadim", "Bugun nima qilay?"], opens: "feeling" });
  topic("morning", "hayrli tong, hayrli erta", [
    () => `Xayrli tong${named()}! Bir stakan suv va derazadan ikki daqiqa yorug'lik: tana uyg'onishiga shuning o'zi yetadi. Yaxshi uxladingizmi?`,
  ], { chips: ["Yaxshi uxladim", "Yomon uxladim", "Nonushtaga nima yeyman?"] });
  topic("night", "hayrli tun, hayrli kech, uhlagani ket, uhlashga ket, yotaman", [
    () => `Xayrli tun${named()}! Bugun qanday o'tgan bo'lsa ham, ertaga quyosh yana chiqadi. Telefonni uzoqroqqa qo'ying, shirin tushlar!`,
  ], { chips: ["Yomg'ir tovushini qo'y", "Uxlolmayapman"] });
  topic("how", "qalaysan, qalaysiz, qandaysan, yahshimisan, yahshimisiz, ahvol, ishlar qalay, kayfiyat qalay, nima gap, qale=, tinchmi", [
    "Rahmat, yaxshiman! Ertalabki badantarbiyani tugatdim. O'zingiz-chi, qalaysiz?",
    "Zo'rman, nurim joyida! Sizning kuningiz qanday o'tyapti?",
    "Yaxshi, so'raganingiz uchun rahmat. Meni kam so'rashadi. O'zingizda nima gaplar?",
  ], { chips: ["Yaxshiman", "O'rtacha", "Charchadim"], opens: "feeling" });
  topic("doing", "nima qilyapsan, nima qilyapsiz, nima bilan bandsan, zerikmaysanmi", [
    "Bugungi natijalaringizga qarab o'tirgandim. Siz nima bilan bandsiz?",
    "Sizni kutayotgandim. Bugun suhbatlashadigan kayfiyatingiz bormi?",
  ]);
  topic("bye", "hayr, ko'rishguncha, sog' bo'l, poka=, ketdim", [
    () => `Xayr${named()}! O'zingizni asrang. Men shu yerdaman, istalgan payt yozing.`,
    "Ko'rishguncha! Yo'lda bir ho'plam suv ichishni unutmang.",
  ]);
  topic("thanks", "rahmat, tashakkur, spasibo, katta rahmat", [
    () => `Arzimaydi${named()}! Yordam bera olganimdan xursandman.`,
    "Sizga rahmat! Shunday gapdan keyin yorug'roq yonaman.",
    "Doim shu yerdaman. Yana nima haqida gaplashamiz?",
  ]);
  topic("love", "yahshi ko'raman, sevaman seni, yoqasan, zo'rsan, aqllisan, barakalla, malades, ajoyibsan, chiroylisan", [
    "Voy, yuzlarim qizarib ketdi! Siz ham menga juda yoqasiz.",
    () => `Rahmat${named()}! Bunday gapdan quyosh ham isiydi, bilasizmi?`,
  ]);
  topic("rude", "ahmoq, jinni=, tentak, yomonsan, foydasiz, befoyda, yoqmaysan, hunuk", [
    "Xafa bo'lmadim. Balki javobim yordam bermagandir. Nima kerakligini boshqacha aytib ko'ring, yana urinib ko'raman.",
    "Tushunaman, ba'zan jahlingiz chiqadi. Kuningiz og'ir bo'ldimi yoki men noto'g'ri tushundimmi?",
  ], { chips: ["Kunim og'ir bo'ldi", "Noto'g'ri tushunding"] });
  topic("wrong", "noto'g'ri tushun, tushunmading, unday emas, buni so'ramadim, boshqa narsa", [
    "Kechirasiz, adashibman. Qisqaroq qilib, bitta savol bilan yozib ko'ring. Masalan: «nega charchayman?»",
  ]);
  topic("who", "kimsan, kimsiz, sen kim, siz kim, isming nima, ismingiz nima, o'zing haqing, o'zingiz haqing", [
    "Men Mehrman, kichkina quyosh. Mehr eski tilda quyosh degani. Sog'lom hayot bo'yicha yordamchingizman: maslahat beraman, suv va harakatni yozib qo'yaman, mashqni ochib beraman.",
  ], { chips: ["Nimalar qila olasan?", "Sen haqiqiy AI misan?"] });
  topic("real", "robot, odammi, odammisan, inson emas, haqiqiy ai, sun'iy intellekt, chatgpt, ai misan, ai=, kim yaratgan, kim yasagan, neyroset", [
    "Rostini aytaman: men odam ham, haqiqiy sun'iy intellekt ham emasman. Javoblarim oldindan yozilgan, men savolingizga eng mosini topaman. Shuning uchun ba'zan adashaman, lekin yozganlaringiz telefoningizdan chiqmaydi.",
  ]);
  topic("age", "necha yosh, yoshing nech, tug'ilgan kuning", [
    "Quyoshlar yoshini chiqishlar bilan sanaydi. Sanashdan adashib ketganman, lekin har tong yangidan boshlayman!",
  ]);
  topic("likes", "yoqtirgan rang, yoqtirgan taom, nimani yoqtir, nima yoqadi, qaysi fasl", [
    "Rangdan lojuvard bilan oltin, xuddi Registondagidek. Taomdan issiq non. Sizga nima yoqadi?",
    "Yomg'irdan keyingi cho'l hidini juda yaxshi ko'raman. Yomg'ir tovushini birga eshitamizmi?",
  ], { chips: ["Yomg'ir tovushini qo'y"] });
  topic("can", "nima qila ol, nimalar qila, nimani bilasan, qanday yordam, yordam ber, yordam kerak, nima bilasan", [
    "Mana nimalar qila olaman:\n• Suhbat: kayfiyat, charchoq, stress, motivatsiya\n• Maslahat: ovqat, suv, uyqu, harakat\n• Yozib qo'yish: «2 stakan suv ichdim», «20 daqiqa yurdim», «7 soat uxladim»\n• Ochish: mashqlar, retseptlar, nafas mashqi, yomg'ir tovushi\n• Dam: hazil, topishmoq, qiziq fakt, hisob-kitob\nNimadan boshlaymiz?",
  ], { chips: ["Qiziq fakt ayt", "Bugun nima qilay?", "Topishmoq ayt"] });

  /* His-tuyg'ular */
  topic("good", "yahshiman, zo'rman, ajoyibman, hursandman, baytliman, bahtliman, kayfiyatim zo'r, kayfiyatim yahshi, hammasi yahshi, yahshi o'tdi, yahshi o'tyapti", [
    "Qanday yaxshi! Kayfiyatni Bugun sahifasida ham belgilab qo'ying, hafta oxirida qaysi kunlar yaxshi o'tganini ko'rasiz.",
    "Eshitib xursand bo'ldim! Shu kayfiyatni bitta yaqiningizga ham ulashing: ikki og'iz iliq xabar kifoya.",
  ], { feel: "good" });
  topic("soso", "o'rtacha, chidasa bo'ladi, bir navi, normalno, normalman, unchalik emas, yomon emas, ko'rib turganing", [
    "Tushunaman, shunaqa kunlar ham bo'ladi. Biror narsa qiynayaptimi yoki shunchaki oddiy kunmi?",
  ], { chips: ["Charchadim", "Zerikdim", "Oddiy kun"] });
  topic("sad", "hafaman, hafa bo'l, yig'la, ko'nglim, kayfiyatim yo'q, kayfiyat yo'q, kayfiyatim yomon, tushkun, g'amgin, yomonman, holatim yomon, kunim og'ir, og'ir kun, hech narsa yoqma, hech narsa hohla", [
    () => `Afsusdaman${named()}, og'ir bo'lsa kerak. Hozir hech narsani tuzatishimiz shart emas. Xohlasangiz, nima bo'lganini yozing, tinglayman.`,
    "Buni aytganingiz yaxshi bo'ldi. Xafa bo'lish zaiflik emas. Nima ko'proq bosyapti: ish, o'qish, odamlar yoki o'zingiz ham bilmaysizmi?",
  ], { feel: "sad", opens: "listen", more: ["Hozir uchun kichik narsa: bir stakan suv iching va besh daqiqa tashqariga chiqing. Muammo yo'qolmaydi, lekin uni ko'tarish biroz yengillashadi.", "Yaqin odamingizga «bugun kayfiyatim yo'q» deb yozib ko'ring. Ko'pincha shu bitta xabar yetadi. Bu holat ikki haftadan oshsa, psixolog bilan gaplashish to'g'ri qadam."], chips: ["Ish", "Odamlar", "Bilmayman"] });
  topic("lonely", "yolg'iz, do'stim yo'q, hech kim yo'q, hech kim tushun", [
    "Yolg'izlik og'ir his. Men shu yerdaman, lekin sizga jonli ovoz ham kerak. Anchadan beri gaplashmagan bitta odamingiz bormi? «Seni esladim» degan xabar yetarli.",
  ], { feel: "sad", more: ["Yangi tanish topishning oson yo'li: bir joyga muntazam borish. To'garak, sport zali, kutubxona yoki kurs. Bir xil yuzlarni ko'raverish do'stlikni boshlaydi."], chips: ["Yana maslahat", "Hazil ayt"] });
  topic("angry", "jahlim chiq, jahldor, asabiy, asabim, g'azab, achchig'im", [
    "Jahl kelganda tana shoshadi, shuning uchun avval uni sekinlatamiz: 4 soniya nafas oling, 6 soniya chiqaring, besh marta. Keyin aytmoqchi bo'lgan gapingizni avval menga yozing.",
  ], { opens: "listen", more: ["Yana bir usul: javobni o'n daqiqaga kechiktiring va shu payt yuring. Ko'pincha jahl ostida boshqa his turadi: charchoq, ochlik yoki ranj."], chips: ["Nafas mashqini boshla"] });
  topic("tall", "bo'yim, bo'y o's, bo'yni o's", ["Bo'y asosan irsiyatga bog'liq. O'smirlikda yaxshi uyqu, oqsil, sut mahsulotlari va harakat o'z imkoniyatingizga yetishga yordam beradi. Bo'y o'stiradigan dori va mashq reklamasiga ishonmang."]);
  topic("fear", "qo'rq, havotir, vahima, tashvish, hayajon", [
    "Xavotir kelganda atrofga qarang va ayting: ko'rayotgan 5 narsa, eshitayotgan 3 narsa, sezayotgan 1 narsa. Bu miyani «hozir»ga qaytaradi. Nimadan xavotirdasiz?",
  ], { opens: "listen", more: ["Xavotirni ikkiga ajrating: qo'limdan keladigan va kelmaydigan qismi. Birinchisidan bitta kichik qadam yozing, ikkinchisini bugunga qo'yib turing. Xavotir har kuni qiynasa, mutaxassis juda yordam beradi."], chips: ["Nafas mashqini boshla", "Imtihondan qo'rqyapman"] });
  topic("stress", "stress, siqilyap, siqilib, bosim ostida, tinchlan, ko'p ish, ulgurma, vaqt yetma, vaqtim yo'q", [
    "Hammasi birdan bostirib kelgandek, shundaymi? Boshingizdagi ishlarni qog'ozga yozing va bugun shart bo'lgan bittasini tanlang. Qolgani ertaga ham turadi.",
    "Avval tanani tinchlantiramiz: yelkani tushiring, jag'ni bo'shating, uzunroq nafas chiqaring. Keyin bitta ishni birga tanlaymiz.",
  ], { more: ["Stressni eng tez tushiradigan uch narsa: yurish, uyqu va kimgadir gapirib berish. Bugun qaysi biri osonroq?", "Kun davomida har soatda ikki daqiqa tanaffus qiling. Uzoq tanaffusdan ko'ra tez-tez kichik tanaffus yaxshiroq ishlaydi."], chips: ["Nafas mashqini boshla", "Yana maslahat"] });
  topic("tired", "charcha, holsiz, kuchim yo'q, holdan toy, quvvatim yo'q, energiya yo'q, toliq, dam olgim", [
    () => `Charchoq ko'pincha uch narsadan bo'ladi: kam uyqu, kam suv yoki tanaffussiz ish. Kecha necha soat uxladingiz?`,
    "Bugun o'zingizni qistamang. O'n daqiqa ko'zni yumib yoting yoki sekin yurib keling. Qaysi biri yoqadi?",
  ], { feel: "tired", chips: ["6 soat uxladim", "Suv ichay", "Nafas mashqini boshla"], more: ["Dam olgandan keyin ham haftalab davom etadigan charchoq uchun shifokorga uchrang: temir yoki D vitamini yetishmasligi, qalqonsimon bez kabi sabablar oddiy tahlilda ko'rinadi."] });
  topic("bored", "zerik, zerikarli, nima qilsam ekan, qiladigan ish yo'q", [
    "Zerikish yomon emas, miya dam olyapti. Lekin xohlasangiz: topishmoq aytaymi, hazil aytaymi yoki bilim testini ochaymi?",
  ], { chips: ["Topishmoq ayt", "Testni och", "Qiziq fakt ayt"] });
  topic("lazy", "erinyap, dangasa, hohlamayapman, motivatsiya, ruhlantir, kuch ber, boshlay olma, tashlab qo'y, irodam", [
    "Ishtiyoqni kutmang, u ish boshlagandan keyin keladi. Ikki daqiqaga boshlang va to'xtashga ruxsat bering. Ko'pincha to'xtagingiz kelmaydi.",
    () => `Dangasalik emas bu, ko'pincha ish juda katta ko'rinadi. Uni kichraytiramiz: ${left().length ? `bugun faqat «${left()[0].name.toLowerCase()}», bo'ldi.` : "bugun hammasini bajarib bo'libsiz-ku!"}`,
    "Bir kun qoldirgan odam yutqazmaydi. Ikkinchi kun ham qoldirsa, odat uziladi. Demak, bugungi qadam muhim, kichik bo'lsa ham.",
  ], { more: ["Yangi odatni eskisiga ulang: «choy qo'yganimda cho'zilaman». Shunda eslash ham, iroda ham kerak bo'lmaydi.", "O'zingizga kelajakdagi natijani emas, bugungi qadamni va'da qiling. «10 kilo» emas, «10 daqiqa yurish»."], chips: ["Yana maslahat", "Bugun nima qilay?"] });
  topic("proud", "uddaladim, bajardim, qila oldim, erishdim, yutdim, topshirdim, o'tdim imtihon", [
    () => `Barakalla${named()}! Bu o'z-o'zidan bo'lmagan, siz harakat qildingiz. Bugun o'zingizni nima bilan xursand qilasiz?`,
  ], { feel: "good" });
  topic("exam", "imtihon, ekzamen, test topshir, dtm=, nazorat ish", [
    "Imtihon oldidan eng foydalisi: 25 daqiqa o'qib, 5 daqiqa dam olish, kitobni yopib o'z so'zingiz bilan aytib berish va oxirgi kecha yaxshi uxlash. Uyqu o'qiganingizni mustahkamlaydi. Qaysi fandan?",
  ], { more: ["Imtihon kuni: yengil nonushta, suv, ertaroq chiqish. Hayajon kelsa, uzunroq nafas chiqaring. Bilmagan savolni tashlab o'tib, oxirida qayting."], chips: ["Diqqatni jamlay olmayapman", "Yana maslahat"] });
  topic("focus", "diqqat, chalg'i, fokus, pomodoro, konsentrat, hotiram, esda qol, esimdan chiq", [
    "Telefonni boshqa xonaga qo'ying, bitta ishni tanlang va 25 daqiqaga taymer qo'ying. Keyin 5 daqiqa turib yuring. Diqqat ko'pincha irodaga emas, atrofdagi narsalarga bog'liq.",
  ], { more: ["Yodda saqlash uchun ertasi kuni, uch kundan keyin va bir haftadan keyin takrorlang. Bir marta uzoq o'qigandan ko'ra shunisi kuchliroq."] });
  topic("work", "ishim=, ishdagi, ishda=, ishhona, boshliq, ish=, o'qish=, o'qishim, dars=, darslar, universitet, maktab", [
    "Tushunarli, u yerda ko'p kuch ketadi. Eng ko'p nima charchatyapti: ish hajmi, odamlar yoki vaqt yetmasligi?",
  ], { light: true, opens: "listen", chips: ["Ish ko'p", "Odamlar", "Vaqt yetmaydi"], more: ["Ish va dam orasiga kichik chegara qo'ying: ish tugagach o'n daqiqa yurish yoki kiyim almashtirish. Miya «tugadi» degan belgini tushunadi."] });
  topic("people", "odamlar=, janjal, urishib, oilam, onam=, otam=, ukam, akam, opam, singlim, erim=, hotinim, turmush o'rto", [
    "Yaqinlar bilan munosabat eng nozik joy. Gapni «sen doim...» emas, «men o'zimni ... his qildim» deb boshlasangiz, suhbat yumshoqroq o'tadi. Nima bo'ldi?",
  ], { light: true, opens: "listen", more: ["Jahl bosilganda gaplashing, bitta voqea haqida gapiring va avval uning gapini oxirigacha eshiting. Ko'pincha odamga yechim emas, eshitilish kerak."] });
  topic("abuse", "meni uradi, urishadi meni, meni urdi, zo'ravon, zo'rla, tahdid qil, qo'rqitadi", [
    "Buni yozganingiz juda to'g'ri. Sizni urish yoki qo'rqitishga hech kimning haqqi yo'q, bu sizning aybingiz emas. Ishongan kattangizga, shifokor yoki o'qituvchiga hoziroq ayting. Xavf bo'lsa, xavfsiz joyga o'ting va 102 (militsiya) yoki 103 ga qo'ng'iroq qiling.",
  ], { weight: 2 });
  topic("romance", "sevib qol, sevgilim, sevgi=, ajrashdik, ajrashib, tashlab ketdi, yoqtirib qol", [
    "Yurak ishlari oson emas. Agar yangi boshlanayotgan bo'lsa, oddiy suhbatdan boshlang. Agar tugagan bo'lsa, o'zingizga vaqt bering: uyqu, ovqat va do'stlar shu paytda eng kerakli dori. Sizda qaysi biri?",
  ], { opens: "listen" });

  /* Suv va ichimlik */
  topic("water", "suv=, suvni, suv ich, qancha suv, necha stakan, chanqa, suyuqlik, suvsiz", [
    "Kattalarga odatda kuniga 6–8 stakan ichimlik kifoya, issiqda va harakatda ko'proq. Eng oddiy belgi: siydik och sariq bo'lsa, suv yetarli.",
    "Har ovqat oldidan bir stakandan ichsangiz, sezilmay to'ladi. Ichgach, «suv ichdim» deb yozing, hisobga qo'shaman.",
  ], { chips: ["Choy hisobga kiradimi?", "Suv esimdan chiqadi"], more: ["Suv esdan chiqsa: idishni ko'z oldiga qo'ying, har ovqat bilan bir stakan iching, botda /eslatma orqali eslatma yoqing.", "Mazasi yoqmasa, limon, yalpiz yoki bodring soling. Bir o'tirishda juda ko'p ichmang, kunga bo'ling. Buyrak yoki yurak kasalligi bo'lsa, miqdorni shifokor aytadi."] });
  topic("waterforget", "suv esim, suv unut, suv eslat", ["Idishni ko'z oldiga qo'ying va suvni ovqatga ulang: nonushta, tushlik, kechki ovqat, har birida bir stakan. Eslatma kerak bo'lsa, botda /eslatma deb yozing."], { chips: ["Rahmat"] });
  topic("tea", "choy, ko'k choy, qora choy, choy hisob", [
    "Ha, choy ham suyuqlik hisobiga kiradi, ayniqsa shakarsizi. Faqat ovqat bilan birga achchiq choy ichsangiz, temir kamroq so'riladi: 30–60 daqiqa farq qoldiring.",
  ], { more: ["Kechqurun quyuq choy uyquni buzadi, unda ham kofein bor. Yalpiz yoki moychechak choyi yaxshiroq."] });
  topic("coffee", "kofe, qahva, kofein, energetik", [
    "Sog'lom kattalarga kuniga 3–4 piyolagacha qahva (400 mg kofein) odatda xavfsiz. Uyquga olti soat qolganda to'xtatgan ma'qul. Energetik ichimlikda kofein bilan birga shakar ham ko'p, bolalar va o'smirlarga tavsiya etilmaydi.",
  ], { more: ["Yurak tez ursa, qo'l titrasa yoki uyqu buzilsa, asta-sekin kamaytiring. Birdan tashlasangiz, bir-ikki kun bosh og'rishi mumkin."] });
  topic("soda", "kola=, gazli, fanta, pepsi, gazirovka, sharbat", ["Bir banka gazli ichimlikda 7–9 choy qoshiq shakar bor. Birdan tashlash qiyin bo'lsa, avval kichigiga o'ting, keyin gazli suvga limon qo'shib iching."], { chips: ["Shirinlikni kamaytirish"] });

  /* Ovqat */
  topic("sugar", "shakar, shirinlik, shirin, konfet, tort=, shokolad", [
    "Shirinlikni butunlay taqiqlamang, joyini o'zgartiring: och qoringa emas, ovqatdan keyin, kichik bo'lak. Yaxshi uyqu va to'yimli nonushta shirinlik ishtahasini sezilarli kamaytiradi.",
  ], { more: ["Kattalarga qo'shilgan shakar kuniga 50 grammdan kam, imkon bo'lsa 25 grammdan kam (6 choy qoshiq) bo'lgani yaxshi. Eng ko'pi ichimliklarda yashirinadi.", "Shirin istasangiz: banan, xurmo, olma dolchin bilan yoki qatiqqa meva. Achchiq shokoladning ikki bo'lagi ham yetadi."], chips: ["Yana maslahat", "Tamaddiga nima yeyman?"] });
  topic("salt", "tuz=, tuzli, sho'r", ["Tuz kuniga 5 grammdan (bir choy qoshiq) oshmagani yaxshi. Ko'pi nonda, kolbasada va tuzlamalarda yashiringan. Limon, zira va ko'katlar tuzning o'rnini yaxshi bosadi."]);
  topic("fastfood", "fastfud, burger, lavash, pitsa, chips, somsa, hot dog", ["Ba'zan yeyish mumkin, dunyo buzilmaydi. Yengilroq qilish uchun: kola o'rniga suv, fri o'rniga salat, kattasi o'rniga kichigi. Haftada necha marta yeysiz?"], { more: ["Uyda lavash qilish oson: lavash noni, tovuq, pomidor, bodring, ko'kat va qatiqli sous. O'n besh daqiqa, tarkibini o'zingiz bilasiz."] });
  topic("breakfast", "nonushta, ertalab ye, ertalab nima ye", [
    "Nonushtaga tez g'oyalar:\n• Tuxum, qora non, pomidor-bodring\n• Suli bo'tqasi, banan va yong'oq\n• Qatiq, meva va bir hovuch bodom\nQaysi biri uyda bor?",
    "Oqsilli nonushta tushgacha to'q tutadi: ikki tuxum va sabzavot yetarli. Ertalab ishtaha bo'lmasa, avval suv iching, bir soatdan keyin yeng.",
  ], { chips: ["Tushlikka nima yeyman?", "Yana g'oya"], more: ["Vaqt yo'qmi? Kechqurun suli, qatiq va mevani bankaga solib muzlatgichga qo'ying. Ertalab tayyor.", "Quymoq yoqsa: suli, banan, bitta tuxum. Unsiz va shakarsiz ham shirin chiqadi."] });
  topic("lunch", "tushlik, tushlikka, obed", [
    "Tushlikka: moshxo'rda, sabzavotli sho'rva, yoki grechka bilan tovuq va salat. Likopchaning yarmini sabzavotga bering, tushdan keyin uyqu bosmaydi.",
  ], { more: ["Ishga olib ketish uchun: guruch, loviya, qaynatilgan tuxum va sabzavot. Bir kunda uch porsiya tayyorlab qo'yish mumkin."], chips: ["Kechki ovqatga nima?", "Yana g'oya"] });
  topic("dinner", "kechki ovqat, kechqurun ye, kechqurun nima ye, ujin, kechasi ye", [
    "Kechki ovqat yengilroq bo'lsin: baliq, tovuq yoki loviya sabzavot bilan. Uyqudan 2–3 soat oldin yeb bo'lsangiz, uyqu ham yaxshiroq bo'ladi.",
  ], { more: ["Kechasi och qolsangiz, chidash shart emas: bir stakan qatiq, banan yoki bir hovuch yong'oq yetadi."] });
  topic("snack", "tamaddi, perekus, oraliq, gazak", ["Tamaddi uchun: olma va yong'oq, qatiq, sabzi tayoqchalari yoki qaynatilgan tuxum. Oldindan ko'z oldiga qo'ysangiz, pechenyega qo'l bormaydi."]);
  topic("food", "ovqat, taom, nima yeyman, nima yesam, nima yeyish, menyu, retsept, foydali ovqat, sog'lom ovqat, to'g'ri ovqat, pishir, ovqat g'oya", [
    () => `${hour() < 11 ? "Hozir nonushta payti: tuxum, qora non va sabzavot zo'r tushadi." : hour() < 16 ? "Tushlikka moshxo'rda yoki tovuqli grechka va salat yaxshi." : hour() < 21 ? "Kechki ovqatga yengilroq: baliq yoki loviya, yonida sabzavot." : "Kech bo'ldi, qatiq yoki meva yetarli."} Uyda qanday mahsulot bor? Yozing, birga o'ylaymiz.`,
    "Oddiy qoida: likopchaning yarmi sabzavot va meva, choragi oqsil, choragi don mahsuloti.",
  ], { weight: 0.6, opens: "fridge", chips: ["Tuxum va pomidor bor", "Tovuq va guruch bor", "Nonushtaga nima?"], more: ["Bir hafta uchun oson reja: dushanba mosh, seshanba tovuq, chorshanba tuxum, payshanba loviya, juma baliq, shanba osh, yakshanba sho'rva.", "Shoshmasdan yeng: to'qlik hissi 15–20 daqiqada keladi."] });
  topic("fruit", "meva, olma=, banan, anor=, uzum, sabzavot, ko'kat, salat", ["Kuniga taxminan besh hovuch meva va sabzavot (400 gramm) yaxshi mo'ljal. Mavsumiysi ham arzon, ham mazali. Qishda anor, olma, sabzi va karam zo'r tanlov."], { more: ["Sabzavot yoqmasa, sho'rvaga maydalab soling yoki pechda ozgina yog' bilan qovuring: ta'mi butunlay boshqacha bo'ladi."] });
  topic("protein", "oqsil, protein, go'sht, tovuq, baliq, tuxum=, loviya, mosh=, no'hat", ["Oqsil to'q tutadi va mushaklarni saqlaydi. Har ovqatda kaftingizdek bo'lak kifoya: tuxum, tovuq, baliq, loviya, mosh yoki qatiq. Haftada ikki marta baliq ham yaxshi odat."], { more: ["Go'shtsiz variant: mosh va guruch birga to'liq oqsil beradi. Moshkichiri bejiz mashhur emas!"] });
  topic("osh", "osh=, palov, plov", ["Osh aybdor emas! Yonida achchiq-chuchuk bo'lsin, yog'ini kamroq soling, kosadek emas, likopchadek yeng. Keyin yigirma daqiqa sayr qilsangiz, mukammal."]);
  topic("dairy", "sut=, qatiq, tvorog, pishloq, kalsiy, kefir", ["Qatiq, sut va pishloq kalsiy va oqsil beradi. Sut yoqmasa yoki qorin damlasa, qatiq va qattiq pishloq yengilroq o'tadi. Kalsiy kunjut, bodom va ko'katlarda ham bor."]);
  topic("honey", "asal=, asalni", ["Asal foydali, lekin baribir shakar: kuniga 1–2 choy qoshiq yetadi. Bir yoshgacha bo'lgan bolaga asal mutlaqo berilmaydi."]);
  topic("nuts", "yong'oq, bodom, pista", ["Kuniga bir hovuch (30 gramm) tuzsiz yong'oq yurak uchun yaxshi. Allergiya bo'lsa, umuman yemang."]);
  topic("vitamin", "vitamin, d3=, temir modda, temir yetish, magniy, omega", [
    "Xilma-xil ovqat ko'p vitaminni o'zi beradi. Qishda D vitamini, ayollarda temir ko'proq yetishmaydi, lekin buni taxmin qilmang: oddiy qon tahlili aniq ko'rsatadi. Qo'shimchani shifokor bilan tanlang.",
  ], { more: ["Temir uchun: go'sht, loviya, mosh. Yoniga limon yoki pomidor qo'shsangiz, yaxshiroq so'riladi, choy esa xalaqit beradi."] });
  topic("fasting", "ro'za, ramazon, saharlik, iftor", [
    "Ro'zada: saharda tuxum, suli, qatiq va suv to'q tutadi. Iftorni suv va 2–3 xurmo bilan oching, biroz kutib keyin ovqatlaning. Suvni iftordan saharlikkacha bo'lib iching. Surunkali kasallik, homiladorlik yoki dori bo'lsa, avval shifokor bilan gaplashing.",
  ], { more: ["Harakatni iftordan bir-ikki soat keyinga qo'ying, sekin sayr yetarli. Kunduzi yigirma daqiqalik mizg'ish ham quvvat beradi."] });

  /* Uyqu */
  topic("cantsleep", "uhlolma, uhlay olma, uyqum kelma, uyqusiz, uyqum yo'q, kechasi uyg'on", [
    "Yotoqda qiynalib yotmang. 20 daqiqada uyqu kelmasa, turing, xira chiroqda zerikarli narsa o'qing, uyqu kelganda qayting. Soatga ham qaramang, u xavotirni oshiradi.",
    "Hozir uchun: telefonni qo'ying, xonani salqin va qorong'i qiling, 4 soniya oling, 6 soniya chiqaring. Yomg'ir tovushini qo'yib beraymi?",
  ], { chips: ["Yomg'ir tovushini qo'y", "Nafas mashqini boshla", "Yana maslahat"], more: ["Kunduzi nima qilish ham muhim: ertalab yorug'likka chiqing, tushdan keyin kofe ichmang, har kuni bir xil vaqtda turing.", "Uyqusizlik haftada uch martadan ko'p va bir oydan uzoq davom etsa, shifokorga ayting. Buning yaxshi davosi bor."] });
  topic("sleep", "uyqu, uhla, necha soat uhla, qancha uhla, erta yot, nechada yot, qachon yot, qachon uhla, uyqum kel", [
    "Kattalarga 7–9 soat, o'smirlarga 8–10 soat uyqu kerak. Eng muhimi har kuni bir xil vaqtda turish, dam olish kuni ham. Siz odatda nechada yotasiz?",
  ], { chips: ["Uxlolmayapman", "Erta turish sirlari", "Yana maslahat"], more: ["Yotishdan bir soat oldin: chiroqni xiralashtiring, telefonni boshqa joyga qo'ying, iliq dush yoki kitob. Miya bu tartibni bir haftada o'rganadi.", "Xona salqin (18–20 daraja), qorong'i va tinch bo'lsin."] });
  topic("slept", "yomon uhla, kam uhla, yahshi uhla, soat uhladim", [
    (text) => {
      const hours = Number((text.match(/(\d{1,2})\s*soat/) || [])[1]);
      if (hours && hours < 7) return `${hours} soat biroz kam. Bugun og'ir ishni ertaroq qiling, tushdan keyin kofe ichmang va yarim soat ertaroq yoting.`;
      if (hours || text.includes("yahshi")) return "Juda yaxshi! Yaxshi uyqu yarim g'alaba. Bugun nima rejalaringiz bor?";
      return "Afsus. Bugun o'zingizga yumshoqroq bo'ling: ko'proq suv, qisqa sayr, 20 daqiqadan oshmagan mizg'ish. Kechqurun ertaroq yotasiz.";
    },
  ]);
  topic("nap", "mizg'i, tushdan keyin uhla, kunduzi uhla", ["10–20 daqiqalik mizg'ish zo'r quvvat beradi. Yarim soatdan oshsa, garangsib turasiz, soat 15:00 dan keyin esa tungi uyquni buzadi."]);
  topic("early", "erta tur, ertaroq tur, ertalab turol, uyg'onol", ["Erta turish kechqurundan boshlanadi. Har uch kunda 15 daqiqa ertaroq yoting, budilnikni karavotdan uzoqqa qo'ying, turgan zahoti parda oching va suv iching. Qaysi soatda turmoqchisiz?"], { more: ["Uyg'onishga yoqimli sabab o'ylab toping: sevimli choy, musiqa yoki sayr. Majburiyat bilan uzoqqa bormaydi."] });
  topic("dream", "tush ko'r, tushim", ["Tush ko'rish tabiiy, ko'proq tongga yaqin bo'ladi. Ma'nosini bilmayman, folbin emasman! Qo'rqinchli tushlar ko'paysa, stress yoki kech ovqat sabab bo'lishi mumkin. Nima ko'rdingiz?"]);

  /* Harakat */
  topic("sport", "sport qil, mashq qil, mashq, sport, trenirovka, badantarbiya, uyda mashq, shug'ullan, harakat, zal=", [
    "Uskunasiz, 8 daqiqalik mashq:\n• 1 daqiqa joyida yurish\n• 10 marta o'tirib-turish\n• 8 marta devordan otjimaniya\n• 20 soniya planka\n• 1 daqiqa cho'zilish\nIkki marta aylantiring. Og'riq bo'lsa, to'xtang.",
    "Haftada 150 daqiqa tez yurish kabi harakat yetarli: kuniga 20–25 daqiqa. Nima yoqadi: yurish, raqs, futbol yoki uyda mashq?",
  ], { chips: ["Nafas mashqini boshla", "Yugurishni boshlash", "Yana maslahat"], more: ["Haftalik oddiy reja: uch kun yurish, ikki kun kuch mashqi, qolgani yengil cho'zilish. Dam olish kuni ham reja qismi, mushak o'shanda o'sadi.", "Mashqdan oldin besh daqiqa qizining, keyin suv va oqsilli ovqat. Birinchi haftada yarim kuch bilan ishlang."] });
  topic("walk", "yurish, piyoda, sayr, necha qadam, 10000=, 10=ming qadam", ["Kuniga 7–8 ming qadam ham katta foyda beradi, 10 ming shart emas. Hozir 3 ming bo'lsa, yana ming qo'shing. Telefonda gaplashayotganda yuring, bir bekat oldin tushing."], { chips: ["Yurdim", "Yugurishni boshlash"] });
  topic("run", "yugur", ["Yugurishni sekin boshlang: 1 daqiqa yugurish, 2 daqiqa yurish, 8 marta, haftada uch kun. Yugurayotib gapira olsangiz, tezlik to'g'ri. Tizza og'risa, to'xtang va poyabzalni tekshiring."], { more: ["Har hafta masofani 10 foizdan ko'p oshirmang. Shoshilish jarohatning eng ko'p sababi."] });
  topic("muscle", "mushak, kuchli bo'l, press=, otjimaniya, planka, turnik, gantel", ["Mushak uchun uch narsa: haftada 2–3 marta kuch mashqi, yetarli oqsil va uyqu. Otjimaniya, o'tirib-turish, planka bilan boshlang, har hafta 1–2 marta qo'shing. Press ko'rinishi esa ko'proq ovqatlanishga bog'liq."]);
  topic("back", "qomat, belim=, bel=, umurtqa, bukchay, uzoq o'tir, kompyuter oldida", ["Ko'p o'tirsangiz, har 40 daqiqada turing: yelkani orqaga aylantiring, ko'krakni oching, ikki daqiqa yuring. Ekran ko'z balandligida, oyoq polda tursin. Og'riq oyoqqa tarqalsa yoki uvishsa, shifokorga boring."], { chips: ["Nafas mashqini boshla"] });
  topic("eyes", "ko'zim, ko'z charcha, ekran, telefonga qara, telefondan bosh", ["20-20-20 qoidasi: har 20 daqiqada, 20 soniya, 6 metrdan uzoqqa qarang. Ekranga qaraganda kam pirpiraymiz, shuning uchun ko'z quriydi."], { more: ["Telefondan kamroq foydalanish uchun: keraksiz bildirishnomalarni o'chiring, ovqat va yotoqda telefonsiz qoida qo'ying, ilovalarga vaqt chegarasi belgilang."] });
  topic("breath", "nafas, meditat, hotirjam", ["Eng oddiy usul: 4 soniya burundan oling, 6 soniya sekin chiqaring, olti marta. Uzun nafas chiqarish tanaga «xavf yo'q» deydi. Birga qilamizmi?"], { chips: ["Nafas mashqini boshla"] });

  /* Salomatlikning boshqa tomonlari */
  topic("immune", "immunitet, kasal bo'lma, shamolla, gripp, oldini ol", ["Immunitetni kuchaytiradigan sehrli narsa yo'q, lekin asoslar ishlaydi: 7 soatdan ko'p uyqu, qo'lni 20 soniya yuvish, sabzavot-meva, harakat, xonani shamollatish. Emlash haqida shifokordan so'rang."], { weight: 1.2 });
  topic("smoke", "chekish, sigaret, chekaman, veyp, vape, elektron sigaret, nos=", ["Tashlashni o'ylaganingizning o'zi katta qadam. Istak odatda 5–10 daqiqada o'tib ketadi: suv iching, yuring, chuqur nafas oling. Tashlash kunini belgilang va yaqinlaringizga ayting. Shifokor yordami muvaffaqiyatni ancha oshiradi."], { more: ["Birinchi uch kun eng og'iri. Istak kelgan paytni yozib boring: choy, stress, do'stlar. Har biriga oldindan boshqa ish tayyorlang."] });
  topic("alcohol", "alkogol, aroq, pivo, ichkilik, spirt", ["Alkogolning butunlay xavfsiz miqdori yo'q, kamroq ichgan har doim yaxshiroq. U uyquni ham buzadi. To'xtash qiyin bo'lsa, uyalmang: narkolog yoki shifokor yordam beradi. Har kuni ko'p ichgan odam birdan to'xtatmasin, bu xavfli."]);
  topic("teeth", "tish=, tishim, tish yuv", ["Tishni kuniga ikki marta, ikki daqiqadan yuving, kechqurungisi eng muhimi. Tish ipi va yiliga bir-ikki marta tish shifokori ko'p muammoning oldini oladi. Og'riq bo'lsa, kechiktirmang."]);
  topic("skin", "terim, husnbuzar, soch=, sochim, quyosh krem", ["Asoslar oddiy: yumshoq yuvish, namlantirish, kunduzi quyoshdan himoya, qo'lni yuzga tekkizmaslik. Natija 6–8 haftada ko'rinadi. Husnbuzar yoki soch to'kilishi kuchli bo'lsa, dermatologga uchrang."]);
  topic("chronic", "diabet, qandli, qon bosim, davleniye, homilador, bosimim, allergiya, astma, gastrit", ["Bu holatda umumiy maslahat yetarli emas, rejani shifokoringiz bilan tuzing. Men esa kundalik ishda yordam beraman: suv, uyqu va harakatni belgilab borsak, qabulda ko'rsatishingiz mumkin bo'ladi."], { weight: 1.4 });
  topic("kids", "bolam, farzand, bolalar, o'g'lim=, qizim=", ["Bolalarga kuniga bir soat harakat, 9–12 soat uyqu va oila bilan ovqatlanish juda foydali. Eng kuchli usul: aytish emas, birga qilish. Farzandingiz necha yoshda?"]);
  topic("cold", "sovuq=, sovuqda, qishda, qish=", ["Qishda qavat-qavat kiyining, bosh va oyoqni issiq tuting, suv ichishni unutmang: chanqoq sezilmaydi, lekin tana suv yo'qotadi. Kunduzi yarim soat yorug'likda yuring, kayfiyatga ham foyda."], { chips: ["Shamol tovushini qo'y"] });
  topic("heat", "issiqda, jazirama, yozda", ["Issiqda ertalab va kechqurun harakat qiling, 11:00–16:00 oralig'ida soyada bo'ling, suvni oldindan iching. Bosh aylansa yoki ko'ngil aynisa, darrov salqin joyga o'ting."]);

  /* Odatlar va ilova */
  topic("habit", "odat, rejim tuz, intizom, necha kunda, 21=kun, rejim, kun tartib, vaqtni bosh", [
    "Odat 21 kunda emas, o'rtacha ikki oyda shakllanadi, kimdadir 18 kun, kimdadir yarim yil. Shuning uchun kichik bo'lsin: har kuni bir xil payt, bir xil joyda. Qaysi odatni boshlamoqchisiz?",
  ], { more: ["Uch qoida: juda kichik boshlang, mavjud odatga ulang, belgilab boring. Bir kun qoldirsangiz, ertasi kuni albatta qayting.", "Atrofni moslang: kiyimni kechqurun tayyorlang, suvni stolga qo'ying, telefonni uzoqlashtiring. Iroda kamroq kerak bo'ladi."], chips: ["Yana maslahat", "Bugun nima qilay?"] });
  topic("today", "bugun nima qil, kunni nimadan, nima tavsiya, nima maslahat, reja tuz, maslahat ber", [
    () => (hour() >= 21 || hour() < 5 ? "Bugunga bitta ish qoldi: telefonni qo'yib, erta yotish. Yomg'ir tovushini qo'yib beraymi?" : "Eng osonidan boshlaylik: bir stakan suv, keyin o'n daqiqa sayr. 21 kunlik dasturning bugungi vazifasi ham Bugun sahifasida turibdi."),
  ], { chips: ["Yurdim", "Yana maslahat"] });
  topic("read", "kitob, mutolaa", ["Kitob uchun oson boshlanish: kuniga ikki bet, yotoq yonida. Ikki bet deb ochasiz, o'n bet o'qib qo'yasiz. Qanday kitoblar yoqadi?"], { chips: ["Rahmat"] });
  topic("appdata", "ma'lumotim, mahfiy, kim ko'radi, saqlanadi, o'chirib yubor", [
    "Suhbatimiz saqlanmaydi: ilovani yopsangiz, o'chadi. Suv, uyqu, odat kabi belgilaringiz telefoningizda va serverda tasodifiy kalit ostida turadi, ism yoki raqamingiz yozilmaydi. Sozlamalardan yoki botdagi /ochirish bilan hammasini o'chirasiz.",
  ]);
  topic("appremind", "eslatma, eslat=, eslatib", [
    "Eslatmani chatda yoqing: /eslatma. Dastur, suv, harakat va uyqu uchun alohida vaqt qo'yish mumkin, masalan /eslatma suv 11:00.",
  ]);
  topic("program", "dastur, 21 kunlik, vazifa, topshiriq", ["21 kunlik dasturda har kuni bitta kichik vazifa bor: suv, sayr, uyqu, ovqat. Bugun sahifasida yoki chatda belgilaysiz, ikkisi bir xil hisoblanadi."], { chips: ["Bugun nima qilay?"] });

  /* Dam olish */
  let riddle = null;
  const RIDDLES = [["Qavat-qavat to'ni bor, yechsang, yig'latib qo'yar. Bu nima?", "piyoz", "Piyoz"], ["Yer tagida oltin qoziq. Bu nima?", "sabzi", "Sabzi"], ["Bitta uyda ming qizaloq, hammasi qizil ko'ylakda. Bu nima?", "anor", "Anor"], ["Qo'li yo'q, oyog'i yo'q, eshik ochadi. Bu nima?", "shamol", "Shamol"], ["Otdan baland, itdan past. Bu nima?", "egar", "Egar"]];
  topic("riddle", "topishmoq, jumboq", [() => { riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)]; return `${riddle[0]}\n\nJavobini yozing yoki «taslim» deng.`; }], { chips: ["Taslim"] });
  topic("fact", "qiziq fakt, fakt=, qiziq narsa, bilasanmi", [
    "Bilasizmi: daraxtlarga qarab o'tirish ham stressni pasaytiradi. Shuning uchun derazadan yashil narsa ko'rinsa yaxshi.",
    "Bilasizmi: esnash yuqumli. Hozir shu gapni o'qib ham esnagingiz kelgan bo'lishi mumkin!",
    "Bilasizmi: yuragingiz bir kunda taxminan yuz ming marta uradi. Bir marta ham rahmat kutmaydi.",
    "Bilasizmi: miya tana vaznining atigi 2 foizi, lekin quvvatning taxminan 20 foizini ishlatadi.",
    "Bilasizmi: qulupnay botanika bo'yicha rezavor emas, banan esa rezavor hisoblanadi.",
  ], { chips: ["Yana fakt", "Topishmoq ayt"], repeat: true });
  topic("quote", "hikmat, iqtibos, maqol, chiroyli gap", ["«Tomchi tosh teshar.» Kuchi zarbda emas, davomida.", "«Sog' tanda sog'lom aql.» Uyqu va harakat ikkalasiga ham kerak.", "«Oz-oz o'rganib dono bo'lur, qatra-qatra yig'ilib daryo bo'lur.» Navoiydan qolgan gap."], { chips: ["Yana hikmat"], repeat: true });
  topic("story", "ertak, hikoya, gapirib ber", ["Bir odam har kuni zinadan bitta ko'proq qavat chiqibdi. Birinchi kuni hansirabdi, ikkinchi oyda zinani sezmay qolibdi. So'rashsa: «Men sportchi bo'lmadim, shunchaki bir kun ham to'xtamadim», debdi. Bugun sizning bitta qavatingiz nima?"]);
  topic("weather", "ob-havo, ob havo, havo qanday, yomg'ir yog'ama, harorat", ["Ob-havoni bilmayman, internetga ulanmaganman. Telefoningizdagi ob-havo ilovasi aniq aytadi. Yomg'ir bo'lsa, uyda cho'zilish ham harakat!"]);
  topic("outside", "yangilik, siyosat, prezident, dollar, kurs=, futbol natija, kino=, serial, musiqa tavsiya, dasturla, tarjima, haqida ma'lumot", ["Bu mavzuda ishonchli bilimim yo'q, internetga ham ulanmaganman, taxmin qilib aldagim kelmaydi. Sog'liq, kayfiyat, uyqu, ovqat, odat haqida esa bemalol so'rang."]);
  topic("birthday", "tug'ilgan kunim, bugun tug'il", [() => `Tug'ilgan kuningiz bilan${named()}! Sog'liq, tinchlik va yaxshi odamlar yoningizda bo'lsin. Bugun bir bo'lak tort qonuniy!`]);
  topic("ok", "ha=, ok=, hop=, mayli, bo'pti, tushunarli, yahshi=, aha=, hm=", ["Kelishdik. Yana nima haqida gaplashamiz?", "Yaxshi. Boshqa savolingiz bo'lsa, shu yerdaman."], { light: true, chips: ["Bugun nima qilay?", "Qiziq fakt ayt"] });
  topic("no", "taslim, yo'q=, yoq=, kerakmas, kerak emas, shart emas, oddiy kun", ["Mayli, majburlamayman. Kerak bo'lsa, yozasiz.", "Tushunarli. Unda shunchaki yoningizda turaman."], { light: true });
  topic("laugh", "haha, hihi, hehe, kulgili, lol=", ["Kulgingiz yoqdi! Kulish ham kichik mashq, qorin mushaklari ishlaydi."], { chips: ["Yana hazil ayt"] });

  /* ---------- Suhbat xotirasi ---------- */

  let last = null; // oxirgi mavzu
  let opened = null; // Mehr savol berib, javob kutyapti
  let moreIndex = 0;
  let missed = 0;
  const used = new Map();
  window.mehrChips = [];

  function askFeeling() {
    const feel = store.json(FEEL_KEY);
    if (feel.date === dayKey(shiftDay(today, -1)) && feel.value !== "good") return feel.value === "sad" ? "Kecha kayfiyatingiz yo'q edi, bugun yengilroqmi?" : "Kecha charchagandingiz, dam oldingizmi?";
    return "Bugun kayfiyat qalay?";
  }
  function pick(entry, text) {
    const previous = used.get(entry.id);
    let index = Math.floor(Math.random() * entry.replies.length);
    if (index === previous) index = (index + 1) % entry.replies.length;
    used.set(entry.id, index);
    const reply = entry.replies[index];
    return typeof reply === "function" ? reply(text) : reply;
  }
  function answer(entry, text) {
    last = entry;
    moreIndex = 0;
    missed = 0;
    opened = entry.opens || null;
    if (entry.feel) store.set(FEEL_KEY, JSON.stringify({ value: entry.feel, date: dayKey(today) }));
    window.mehrChips = entry.chips || (entry.more.length ? ["Yana maslahat"] : []);
    const reply = pick(entry, text);
    // Mehr biror ish taklif qilgan bo'lsa, "ha" degan javob shu ishni bajaradi.
    if (/tovushini qo'yib beraymi|birga eshitamizmi/.test(reply)) opened = "rain";
    else if (/Birga qilamizmi/.test(reply)) opened = "breath";
    return reply;
  }
  const say = (text, chips = []) => { missed = 0; window.mehrChips = chips; return text; };

  /* ---------- Hisob, soat, ism ---------- */

  function maths(text) {
    const percent = text.match(/(\d+(?:[.,]\d+)?)\s*(?:ning|ni)?\s*(\d+(?:[.,]\d+)?)\s*(?:foiz|%)/);
    const number = (value) => Number(value.replace(",", "."));
    const show = (value) => String(Math.round(value * 10000) / 10000).replace(".", ",");
    if (percent) return `${percent[1]} ning ${percent[2]} foizi ${show(number(percent[1]) * number(percent[2]) / 100)} bo'ladi.`;
    const match = text.match(/(\d+(?:[.,]\d+)?)\s*(\+|-|−|\*|×|x|\/|:|÷|qo'shuv|ayiruv|ko'paytir\S*|karra|bo'l\S*)\s*(\d+(?:[.,]\d+)?)(?!\s*(?:da|stakan))/);
    if (!match) return null;
    const [a, sign, b] = [number(match[1]), match[2], number(match[3])];
    if (sign === ":" && !/^\s*\d+\s*:\s*\d+\s*=?\s*\??$/.test(text)) return null; // 07:30 kabi soat
    if (/^(\+|qo'sh)/.test(sign)) return `${show(a + b)} bo'ladi.`;
    if (/^(-|−|ayir)/.test(sign)) return `${show(a - b)} bo'ladi.`;
    if (/^(\*|×|x|ko'p|karra)/.test(sign)) return `${show(a * b)} bo'ladi.`;
    return b === 0 ? "Nolga bo'lib bo'lmaydi, hatto quyosh ham!" : `${show(a / b)} bo'ladi.`;
  }
  const NOT_NAMES = /^(nima|kim|yo'q|bor|emas|esingda|bilasan|nimaydi|aytdim)/;
  function names(text) {
    if (/(?:ismim|otim)\s+(?:nima|kim|esingda)|meni\s+tani/.test(text)) return store.get(NAME_KEY) ? `Albatta eslayman, ismingiz ${store.get(NAME_KEY)}!` : "Hali aytmadingiz. «Ismim ...» deb yozsangiz, eslab qolaman.";
    const match = text.match(/(?:^|\s)(?:ismim|otim)\s*[:\-]?\s*([a-z][a-z']{1,18})/) || text.match(/meni\s+([a-z][a-z']{1,18})\s+deb\s+(?:chaqir|ata)/);
    if (!match || NOT_NAMES.test(match[1])) return null;
    const name = match[1].replace(/'(?:man)$/, "");
    const nice = name[0].toUpperCase() + name.slice(1);
    store.set(NAME_KEY, nice);
    return `Tanishganimdan xursandman, ${nice}! Eslab qoldim. Bugun kayfiyat qalay?`;
  }

  // Uydagi mahsulotdan ovqat taklif qiladi.
  const DISHES = [[["tuhum", "pomidor"], "shakshuka: pomidorni dimlab, ustiga tuxum chaqing"], [["tovuq", "guruch"], "tovuqli guruch, yoniga bodring-pomidor salati"], [["mosh"], "moshkichiri yoki moshxo'rda"], [["kartoshka"], "pechda zirali kartoshka va qatiqli sous"], [["tuhum"], "sabzavotli omlet"], [["tovuq"], "tovuq va sabzavotni bitta tovada dimlash"], [["grechka"], "grechka, qovurilgan piyoz va tuxum"], [["guruch"], "sutli bo'tqa yoki sabzavotli guruch"], [["makaron"], "makaron, pomidor sousi va pishloq"], [["baliq"], "limonli baliq va pechda sabzavot"], [["gosht"], "sabzavotli dimlama"], [["loviya"], "loviyali issiq salat"], [["suli"], "suli bo'tqasi, ustiga meva"], [["banan"], "banan va qatiqdan kokteyl"], [["qatiq"], "bodringli chalop"], [["sabzi"], "sabzi va olmali salat"], [["karam"], "karamli yengil sho'rva"]];
  function fridge(list) {
    const has = (item) => list.some((word) => word.startsWith(item));
    const found = DISHES.filter(([items]) => items.every(has)).slice(0, 2).map(([, dish]) => dish);
    return found.length ? `Mana shu chiqadi: ${found.join("; yoki ")}. Tuzini kamroq, ko'katini ko'proq soling. Yoqimli ishtaha!` : null;
  }

  const MORE = /^(yana|davom|batafsil|misol|qanday qilib|qanaqa qilib|nega|nimaga|nima uchun|qanday|keyin|hosh|ha)$/;
  const LISTEN = [
    "Tushunyapman. Bu osonmas ekan. Shu narsada sizni eng ko'p nima qiynayapti?",
    "Aytganingiz uchun rahmat. Shu vaziyatda yaqin do'stingiz bo'lsa, unga nima deb maslahat berardingiz?",
    "Eshityapman. Hozir sizga maslahat kerakmi yoki shunchaki gapirib olish?",
  ];
  let listenIndex = 0;

  // sure: faqat ishonchli javob; aniq mavzu topilmasa null qaytadi.
  window.mehrThink = (raw) => {
    const text = window.toLatin(raw.toLowerCase()).replace(/[\u02bb\u02bc\u2018\u2019\u201b`\u00b4]/g, "'");
    const list = tokens(raw);
    window.mehrChips = [];
    if (!list.length) return say("Bir og'iz so'z yozsangiz, suhbatni boshlaymiz.", ["Salom", "Nimalar qila olasan?"]);

    if (riddle) {
      const [, key, solution] = riddle;
      if (list.some((word) => word.startsWith(key))) { riddle = null; return say(`Topdingiz! ${solution}. Zehningiz joyida ekan!`, ["Yana topishmoq", "Qiziq fakt ayt"]); }
      if (/taslim|bilma|javob/.test(text)) { riddle = null; return say(`Javobi: ${solution}. Keyingisini albatta topasiz!`, ["Yana topishmoq"]); }
      if (list.length <= 2 && !/topishmoq/.test(text)) return say("Yaqin, lekin u emas. Yana bir urinib ko'ring yoki «taslim» deng.", ["Taslim"]);
      riddle = null;
    }

    if ((opened === "rain" || opened === "breath") && list.length <= 3 && /^(ha|mayli|hop|ok|albatta|bopti|qoy|boshla|zor|kel)/.test(list[0])) {
      const command = opened === "rain" ? "yomg'ir tovushini qo'y" : "nafas mashqini boshla";
      opened = null;
      return say(window.mehrAction(command), ["Rahmat"]);
    }
    const known = names(text);
    if (known) { opened = "feeling"; return say(known, ["Yaxshiman", "Charchadim"]); }
    if (/soat\s+(?:necha|nech)|vaqt\s+(?:necha|qancha bo'ldi)/.test(text) && !/uxla|yot|tur/.test(text)) return say(`Hozir ${String(hour()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}.${hour() >= 23 || hour() < 5 ? " Kech bo'libdi, uxlash payti emasmi?" : ""}`);
    if (/(?:bugun|qaysi)\s+(?:qaysi\s+)?(?:kun|sana)(?:\s|$|\?)|nechanchi|necha(?:nchi)?\s*sana/.test(text) && !/yaxshi|og'ir/.test(text)) return say(`Bugun ${formatDay(new Date())}.`);
    const sum = maths(text);
    if (sum) return say(sum);

    if (opened === "fridge" || /\sbor(?:\s|$|\.|,)|uyda/.test(text)) {
      const dish = fridge(list);
      if (dish) { opened = null; return say(dish, ["Nonushtaga nima?", "Rahmat"]); }
    }

    const ranked = TOPICS_LIST.map((entry) => {
      const best = Math.max(...entry.keys.map((phrase) => phraseScore(phrase, list)));
      return { entry, score: best * (entry.weight || 1) * (entry.light ? 0.45 : 1) };
    }).filter((item) => item.score >= 1.3).sort((a, b) => b.score - a.score);
    const best = ranked[0];

    // "Nega?", "yana maslahat" kabi qisqa gap oldingi mavzuni davom ettiradi.
    const short = list.length <= 3 && MORE.test(list.slice(0, list[0] === "qanday" || list[0] === "nima" ? 2 : 1).join(" "));
    if (last && list.length <= 3 && (short || /^yana\b/.test(list.join(" "))) && (!best || best.entry.light || best.entry === last || /maslahat|goya/.test(list.join(" ")))) {
      if (last.repeat) return answer(last, text);
      if (last.more[moreIndex]) {
        const reply = last.more[moreIndex];
        moreIndex += 1;
        return say(reply, last.more[moreIndex] ? ["Yana maslahat", "Rahmat"] : ["Rahmat", "Bugun nima qilay?"]);
      }
      if (list[0] !== "ha") return say("Bu mavzuda bilganimning hammasi shu. Boshqa tomondan so'rab ko'ring yoki yangi mavzu ochamiz.", ["Nimalar qila olasan?", "Qiziq fakt ayt"]);
    }

    if (best) {
      const greeted = best.entry.id !== "hello" && ranked.some((item) => item.entry.id === "hello") ? "Salom! " : "";
      return greeted + answer(best.entry, squash(text));
    }

    if (opened === "listen" || (opened === "feeling" && list.length > 3)) {
      listenIndex += 1;
      opened = listenIndex % 3 ? "listen" : null;
      return say(LISTEN[(listenIndex - 1) % LISTEN.length], ["Yana maslahat", "Nafas mashqini boshla"]);
    }
    return null;
  };

  // Hech bir mavzu topilmaganda: taxmin qilmaydi, ochiq aytadi va yo'l ko'rsatadi.
  window.mehrLost = (raw) => {
    missed += 1;
    const question = /\?|nima|qanday|nega|qachon|qayer|kim|qancha|mi$/.test(raw.toLowerCase().trim());
    window.mehrChips = missed > 1 ? ["Nimalar qila olasan?", "Qiziq fakt ayt", "Bugun nima qilay?"] : ["Kayfiyatim haqida", "Ovqat g'oyasi", "Uyqu haqida"];
    if (missed > 2) return "Buni hali o'rganmaganman, uzr. Mavzuni bitta so'z bilan yozib ko'ring: uyqu, ovqat, suv, sport, stress, odat yoki kayfiyat.";
    return question
      ? "Bu savolga aniq javobim yo'q, bilmasdan gapirib sizni adashtirgim kelmaydi. Boshqacharoq so'rab ko'ring yoki quyidagilardan tanlang."
      : "To'liq tushunmadim, lekin eshityapman. Bu kayfiyatingiz haqidami, kun tartibi haqidami yoki shunchaki gaplashamizmi?";
  };
  topic("moodtalk", "kayfiyatim haqida, kayfiyat haqida, gaplashaylik, gaplashamiz, suhbatlash", ["Bajonidil. Hozir holatingizni bitta so'z bilan ayting: yaxshi, charchagan, xafa, asabiy yoki xavotirli?"], { opens: "feeling", chips: ["Yaxshiman", "Charchadim", "Xafaman", "Xavotirdaman"] });
}());

function suhbat(text) {
  const raw = normalizeText(text);
  const clean = toLatin(raw);
  window.mehrChips = [];
  const urgent = JIDDIY.slice(0, 2).find(([pattern]) => pattern.test(raw) || pattern.test(clean));
  if (urgent) return urgent[1](clean);
  const acted = window.mehrAction(clean, text); // ilova.js
  if (acted) return acted;
  const medical = !/kasal bo'?lma(?:slik|y)|oldini ol/.test(clean) && JIDDIY.slice(2).find(([pattern]) => pattern.test(clean));
  if (medical) return medical[1](clean);
  return window.mehrThink(text) || window.mehrLost(text);
}
