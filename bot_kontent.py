"""Botning matnlari: sayohat bekatlari, viktorina, omad o'yini va Mehrning suhbati."""
import random
import re

# ---------- 21 kunlik sayohat: (shahar, u haqida, bugungi topshiriq) ----------

JOURNEY = [
    ("Toshkent", "Yo'l Chorsu bozoridan boshlanadi: ziravor hidi va issiq non.", "Bir stakan suv ichib, yo'lga chiqing."),
    ("Chimyon", "Tog' havosi toza, cho'qqilarda qor.", "Derazani oching va 10 marta chuqur nafas oling."),
    ("Qo'qon", "Xudoyorxon o'rdasining naqshlari oldida to'xtadik.", "10 daqiqa piyoda yuring, atrofdagi bitta chiroyli narsani toping."),
    ("Rishton", "Ustalar ko'k rangli kosa yasashyapti.", "Bir kosa meva yoki sabzavot yeng."),
    ("Marg'ilon", "Atlas dastgohlari taqillab turibdi.", "Yelka va bo'yningizni 2 daqiqa cho'zing."),
    ("Farg'ona", "Keng, soya-salqin ko'chalar shahri.", "Bugun bir joyga transport o'rniga piyoda boring."),
    ("Andijon", "Bobur Mirzo tug'ilgan shahar.", "Bir sahifa kitob o'qing."),
    ("Namangan", "Gullar festivali bilan mashhur.", "Yaqin odamingizga bitta iliq gap ayting."),
    ("Guliston", "Sirdaryo bo'yidagi sokin bekat. Yarim yo'lga oz qoldi.", "15 daqiqa telefonsiz dam oling."),
    ("Jizzax", "Bu yerning somsasi kaftdan katta!", "Bugun bitta taomni shoshmasdan, telefonsiz yeng."),
    ("Zomin", "Archazor o'rmon, eng toza havo shu yerda.", "Toza havoda 10 daqiqa bo'ling."),
    ("Samarqand", "Registon oldida turibmiz. Shoshmaymiz.", "20 marta o'tirib-turing, bo'lib-bo'lib bo'lsa ham."),
    ("Shahrisabz", "Oqsaroy peshtoqi hali ham ulug'vor.", "Ertangi kun uchun bitta muhim ishni yozib qo'ying."),
    ("Termiz", "Eng janubiy va eng issiq bekat.", "Bugun suvni odatdagidan bir stakan ko'proq iching."),
    ("Qarshi", "Qashqadaryo ustidagi qadimiy g'isht ko'prik.", "Uzoq aloqa qilmagan do'stingizga xabar yozing."),
    ("Nurota", "Chashma suvida baliqlar suzib yuribdi.", "5 daqiqa jim o'tiring, faqat nafasingizni kuzating."),
    ("G'ijduvon", "Kulolchilik va kabob vatani.", "Tushlikka oqsil va sabzavotni birga yeng."),
    ("Buxoro", "Minorai Kalon soyasida dam olamiz.", "Bugun odatdagidan 20 daqiqa ertaroq yoting."),
    ("Nukus", "Cho'l o'rtasidagi mashhur Savitskiy muzeyi.", "Yoqtirgan qo'shig'ingizga 3 daqiqa raqsga tushing."),
    ("Mo'ynoq", "Dengiz ketgan, kemalar qumda qolgan.", "Bugun suvni isrof qilmang: jo'mrakni bekorga ochiq qoldirmang."),
    ("Xiva", "Ichan-qal'a darvozasi ochildi. Yetib keldik!", "Shu 21 kunda o'zgargan bitta narsani kundaligingizga yozib qo'ying."),
]

# ---------- Viktorina: (savol, to'g'ri javob, xato javoblar, izoh) ----------

QUIZ = [
    ("Kattalarga odatda necha soat uyqu tavsiya qilinadi?", "7–9 soat", ["4–5 soat", "5–6 soat", "11–12 soat"], "Ko'pchilik kattalarga 7 soatdan kam uyqu yetmaydi."),
    ("Ovqat bilan achchiq choy ichilsa, nima kamroq so'riladi?", "Temir", ["Suv", "Yog'", "Shakar"], "Choyni ovqatdan 30–60 daqiqa keyin ichgan yaxshiroq."),
    ("Haftada qancha o'rtacha harakat tavsiya etiladi?", "Kamida 150 daqiqa", ["20 daqiqa", "50 daqiqa", "Faqat dam olish kuni"], "Bu kuniga 20–25 daqiqa tez yurish degani."),
    ("Qaysi birida C vitamini ko'proq?", "Bulg'or qalampiri", ["Guruch", "Non", "Tuxum"], "Qizil bulg'or qalampirida C vitamini apelsindan ham ko'p."),
    ("20-20-20 qoidasi nima uchun?", "Ko'zni dam oldirish", ["Qorin mushagi", "Tish yuvish", "Uyquga ketish"], "Har 20 daqiqada 20 soniya 6 metrdan uzoqqa qarang."),
    ("Qo'lni sovunlab kamida qancha yuvish kerak?", "20 soniya", ["3 soniya", "7 soniya", "5 daqiqa"], "Kaft, barmoq orasi va tirnoq ostini unutmang."),
    ("Kuniga tuz taxminan qanchadan oshmagani yaxshi?", "5 gramm", ["15 gramm", "25 gramm", "50 gramm"], "Bu bir choy qoshiq. Ko'pi non va kolbasada yashiringan."),
    ("Yangi odat o'rtacha qancha vaqtda shakllanadi?", "Taxminan 2 oy", ["3 kun", "1 hafta", "5 yil"], "Tadqiqotda o'rtacha 66 kun chiqqan, har kimda har xil."),
    ("Asal kimga berilmaydi?", "1 yoshgacha bolaga", ["Sportchiga", "O'quvchiga", "Keksalarga"], "Go'dakda og'ir zaharlanish (botulizm) xavfi bor."),
    ("Mizg'ish necha daqiqadan oshmagani ma'qul?", "20–30 daqiqa", ["2 soat", "3 soat", "5 soat"], "Uzoqroq uxlasangiz, garangsib turasiz."),
    ("Qaysi biri o'simlik oqsiliga boy?", "Loviya", ["Bodring", "Olma", "Karam"], "Mosh va no'xat ham zo'r manba."),
    ("Teri quyosh nurida qaysi vitaminni ishlab chiqaradi?", "D vitamini", ["A vitamini", "C vitamini", "K vitamini"], "Qishda u ko'proq yetishmaydi."),
    ("Kofeni uyqudan qancha oldin to'xtatgan yaxshi?", "Kamida 6 soat", ["10 daqiqa", "1 soat", "Farqi yo'q"], "Kofein tanada soatlab qoladi."),
    ("Meva va sabzavot kuniga qancha bo'lsin?", "Taxminan 400 gramm", ["50 gramm", "100 gramm", "3 kilogramm"], "Bu taxminan besh hovuch."),
    ("O'zbekistonda tez yordam raqami qaysi?", "103", ["101", "102", "104"], "101 yong'in xavfsizligi, 102 militsiya, 104 gaz xizmati."),
    ("Tishni kuniga necha marta yuvish kerak?", "2 marta", ["Haftada 1 marta", "10 marta", "Faqat to'ylarda"], "Har safar ikki daqiqa, kechqurungisi eng muhimi."),
]

# ---------- Omad o'yini: kubik soni bo'yicha kichik topshiriq ----------

LUCK = {
    1: "Bir! Eng yengil topshiriq: o'rningizdan turib, bir marta maza qilib keriling.",
    2: "Ikki! Ikki ho'plam emas, bir stakan suv iching.",
    3: "Uch! Uch marta chuqur nafas oling va yelkangizni tushiring.",
    4: "To'rt! To'rt daqiqa uy yoki ko'cha bo'ylab yuring.",
    5: "Besh! Besh marta o'tirib-turing. Sekin, chiroyli qilib.",
    6: "Olti! Omadingiz keldi: topshiriq yo'q, olti daqiqa bemalol dam oling.",
}

# ---------- Suhbat ----------

CYRILLIC = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюяўғқҳ", [
    "a", "b", "v", "g", "d", "e", "yo", "j", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u",
    "f", "x", "s", "ch", "sh", "sh", "'", "i", "", "e", "yu", "ya", "o'", "g'", "q", "h"]))


def normalize(text):
    text = "".join(CYRILLIC.get(letter, letter) for letter in text.lower())
    return re.sub(r"\s+", " ", re.sub("[\u02bb\u02bc\u2018\u2019\u201b`\u00b4]", "'", text)).strip()


# Bu ikkisi har doim birinchi tekshiriladi: hazil yoki maslahat emas, jonli yordam kerak.
CRISIS = re.compile("|".join([
    r"o'?zimni o'?ldir", r"o'?z ?jonim", r"jonimga (?:qasd|suiqasd)", r"yashagim kelma", r"yashashni (?:xohla|hohla|ista)ma",
    r"o'?lgim kel", r"o'?lishni (?:xohla|hohla|ista)(?!ma)", r"o'?lib ketsam", r"o'?zimga zarar", r"suitsid", r"suisid", r"suicid",
    r"pokonchit s soboy", r"ne xochu jit", r"xochu umeret", r"ubit sebya",
]))
EMERGENCY = re.compile("|".join([
    r"ko'?k(?:rak|rag|si).{0,25}(?:og'?ri|sanch|siq|qis|achish)", r"yura(?:k|g).{0,20}(?:og'?ri|sanch|to'?xta)",
    r"nafas.{0,15}(?:ololma|olma(?:y|p)|yetma|qis|siq|olish qiyin)", r"bo'?g'?il(?:ib|yap)", r"hush(?:im|i|dan|siz)", r"behush",
    r"qon ket", r"(?:kuchli|qattiq|chidab bo'?lma\S*) og'?ri", r"tez yordam", r"zaharlan", r"dori.{0,20}ko'?p ich", r"ko'?p dori ich",
]))
CRISIS_TEXT = (
    "Buni yozganingiz yaxshi bo'ldi. Hozir sizga juda og'ir ekan, va bunda yolg'iz qolmasligingiz kerak.\n\n"
    "Men oddiy dasturman, bunday paytda jonli odam kerak. Hoziroq ishongan odamingizga qo'ng'iroq qiling "
    "yoki yoniga boring va shu gapni unga ham ayting.\n\n"
    "O'zingizga zarar yetkazib qo'yishingiz mumkin bo'lsa, hoziroq <b>103</b> ga qo'ng'iroq qiling."
)
EMERGENCY_TEXT = (
    "Bu alomat jiddiy bo'lishi mumkin. Hoziroq <b>103</b> ga (tez yordam) qo'ng'iroq qiling va "
    "yoningizdagi odamga ayting. Yolg'iz qolmang. Men tashxis qo'ya olmayman."
)

# (so'z boshlari, javoblar, tugma yoki None). Birinchi mos kelgani olinadi, shuning uchun jiddiylari tepada.
TALK = [
    (("meni ur", "urishadi", "zo'ravon", "zo'rla", "tahdid"), [
        "Buni yozganingiz juda to'g'ri. Sizni urish yoki qo'rqitishga hech kimning haqqi yo'q, bu sizning aybingiz emas. Ishongan kattangizga hoziroq ayting. Xavf bo'lsa, xavfsiz joyga o'ting va <b>102</b> yoki <b>103</b> ga qo'ng'iroq qiling."], None),
    (("og'ri", "ogri", "isitma", "kasal", "dori", "tashxis", "bosimim", "diabet", "homilador"), [
        "Tezroq yengillashishingizni tilayman. Men tashxis qo'ya olmayman va dori aytmayman. Dam oling, suv iching. Kuchaysa yoki bir-ikki kunda o'tmasa, shifokorga boring; ahvol og'ir bo'lsa, <b>103</b>."], None),
    (("ozish", "ozmoq", "ozib", "ozay", "vazn", "dieta", "parhez", "kaloriya", "semir"), [
        "Och qolish yo'li bilan emas, sekin yuramiz: muntazam ovqat, sabzavot, har kuni sayr va yaxshi uyqu. 18 yoshga to'lmagan bo'lsangiz yoki kasalligingiz bo'lsa, rejani shifokor bilan tuzing."], "t:food:0"),
    (("uxlolma", "uxlay olma", "uhlolma", "uyqum kelma", "uyqusiz"), [
        "Yotoqda qiynalib yotmang. 20 daqiqada uyqu kelmasa, turing, xira chiroqda zerikarli narsa o'qing. Soatga qaramang, u faqat xavotirni oshiradi.",
        "Telefonni menga emas, stolga qo'ying: men ertaga ham shu yerdaman. 4 soniya nafas oling, 6 soniya chiqaring, o'n marta."], "t:sleep:0"),
    (("xafa", "hafa", "yig'la", "kayfiyatim yo'q", "kayfiyatim yomon", "yaxshi emas", "yahshi emas", "yomonman", "tushkun", "yolg'iz", "yolgiz"), [
        "Yoningizdaman. Hozir hech narsani tuzatishimiz shart emas. Nima bo'lganini yozsangiz, tinglayman. Yaqin odamingizga ham bir og'iz yozib ko'ring.",
        "Og'ir kun ekan. Bitta kichik ish qilamiz: suv iching va besh daqiqa tashqariga chiqing. Bunday holat ikki haftadan oshsa, psixolog bilan gaplashish to'g'ri qadam."], None),
    (("stress", "siqil", "asabiy", "jahlim", "xavotir", "havotir", "qo'rq", "vahima"), [
        "Avval tanani tinchitamiz: yelkani tushiring, jag'ni bo'shating, uzun nafas chiqaring. Endi boshingizdagi ishlardan faqat bittasini tanlang, qolgani kutadi.",
        "Atrofga qarang: ko'rayotgan 5 narsani, eshitayotgan 3 tovushni ayting. Bu miyani hozirga qaytaradi."], "tip"),
    (("charcha", "holsiz", "toliq"), [
        "Yo'lda charchash tabiiy. Bekatda to'xtaymiz: suv, o'n daqiqa ko'z yumish, keyin davom etamiz. Kecha yaxshi uxladingizmi?",
        "Unda bugun katta ish yo'q. Eng kichik qadam ham hisobga o'tadi."], "j"),
    (("zerik", "nima qilsam"), ["Unda o'ynaymiz! Kubik tashlaysizmi yoki viktorinami?"], "luck"),
    (("erin", "dangasa", "motivatsiya", "xohlamayap", "hohlamayap"), [
        "Karvon ham birinchi qadamdan qimirlaydi. Ikki daqiqaga boshlang, keyin to'xtashga ruxsat. Ko'pincha to'xtagingiz kelmaydi."], "j"),
    (("suv", "chanqa"), ["Yo'lda suv eng birinchi narsa. Kattalarga odatda kuniga 6–8 stakan kifoya, issiqda ko'proq. Hozir bir stakan ichib keling, kutaman."], "r:water"),
    (("ovqat", "yesam", "yeyman", "yeyay", "nonushta", "tushlik", "kechki", "retsept", "taom"), [
        "Yo'lovchi taomi oddiy: yarmi sabzavot, choragi oqsil, choragi don. Uyda tuxum va pomidor bo'lsa, shakshuka 10 daqiqada tayyor.",
        "Mosh va guruch bormi? Moshkichiri qilamiz: arzon, to'yimli, oqsili ham yetarli."], "t:food:0"),
    (("sport", "mashq", "yugur", "yurish", "harakat"), [
        "Hozirning o'zida: 10 marta o'tirib-turish, 20 soniya planka, bir daqiqa cho'zilish. Og'riq bo'lsa, to'xtang."], "t:move:0"),
    (("uyqu", "uxla", "uhla"), ["Kattalarga 7–9 soat, o'smirlarga 8–10 soat kerak. Siri bitta: har kuni bir xil vaqtda turish."], "t:sleep:0"),
    (("hazil", "latifa", "kuldir"), [
        "Tuya nega shoshmaydi? Chunki u baribir karvonning oldida!",
        "Divan menga qo'ng'iroq qildi: «Bugun ham kelasanmi?» dedi. «Avval yurib kelaman», dedim."], None),
    (("fakt", "qiziq"), [
        "Bilasizmi, yuragingiz bir kunda taxminan yuz ming marta uradi.",
        "Bilasizmi, miya tana vaznining 2 foizi, lekin quvvatning taxminan 20 foizini oladi."], None),
    (("kimsan", "kimsiz", "isming", "robot", "odammi", "sun'iy", "haqiqiy"), [
        "Men Mehrman, yo'ldoshingiz. Rostini aytsam, odam ham, haqiqiy sun'iy intellekt ham emasman: javoblarim oldindan yozilgan. Yozganlaringizni saqlamayman."], None),
    (("qalay", "qanday", "ahvol", "nima gap"), ["Zo'r! Yo'l xaltam tayyor, sizni kutib turibman. O'zingiz qalaysiz?", "Yaxshi, rahmat! Yo'lda shamol yengil. Sizda nima gaplar?"], None),
    (("yaxshi", "zo'r", "ajoyib"), ["Shu kayfiyatda bir bekat oldinga yuramizmi?"], "j"),
    (("salom", "assalom", "privet"), ["Va alaykum assalom, yo'ldosh! Kayfiyat qalay?", "Salom! Bugun qayergacha boramiz?"], "j"),
    (("rahmat", "raxmat"), ["Arzimaydi! Yo'ldosh yo'ldoshga yordam beradi-da."], None),
    (("xayr", "hayr", "ko'rishguncha"), ["Oq yo'l! Men shu bekatda kutaman."], None),
]
TALK = [
    (re.compile(r"(?:^|[^a-z'])(?:" + "|".join(map(re.escape, stems)) + ")"), answers, action)
    for stems, answers, action in TALK
]
LOST = [
    "Buni tushunmadim, bilmasdan gapirgim ham kelmaydi. Qisqaroq yozing: uyqu, ovqat, suv, sport, stress yoki kayfiyat.",
    "Bu savolga javobim yo'q. Kelasizmi, yo'limizda davom etamiz?",
]


def talk(text):
    """(javob, taklif qilinadigan ekran) qaytaradi."""
    clean = normalize(text)
    if CRISIS.search(clean):
        return CRISIS_TEXT, None
    if EMERGENCY.search(clean):
        return EMERGENCY_TEXT, None
    for pattern, answers, action in TALK:
        if pattern.search(clean):
            return random.choice(answers), action
    return random.choice(LOST), "j"
