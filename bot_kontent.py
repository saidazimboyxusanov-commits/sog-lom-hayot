"""Botning matnlari: 21 kunlik dastur, viktorina, omad o'yini va Mehrning suhbati."""
import random
import re

# ---------- 21 kunlik dastur: (kun mavzusi, nega kerak, bugungi vazifa) ----------

PROGRAM = [
    ("Suv kuni", "Uyqudan keyin tana suvsiraydi.", "Uyg'onib yoki hozir bir stakan suv iching."),
    ("Birinchi sayr", "Kuniga 20 daqiqa yurish yurak xavfini kamaytiradi.", "15 daqiqa tez yuring."),
    ("Yashil likopcha", "Sabzavot tola va vitamin beradi.", "Bugun ikki mahal ovqatga sabzavot qo'shing."),
    ("Tinch uyqu", "Ekran yorug'ligi uyquni kechiktiradi.", "Yotishdan 30 daqiqa oldin telefonni qo'ying."),
    ("Yumshoq tana", "Cho'zilish bel va bo'yinni bo'shatadi.", "5 daqiqa cho'ziling."),
    ("Shirin ichimliksiz", "Bir banka gazli ichimlikda 7–9 qoshiq shakar bor.", "Bugun shirin ichimlik ichmang."),
    ("Birinchi hafta", "Dam olish ham mashg'ulotning bir qismi.", "20 daqiqa hech narsasiz dam oling."),
    ("Zina kuni", "Zinadan chiqish oyoq va yurakni ishlatadi.", "Lift o'rniga zinadan yuring yoki 20 marta o'tirib-turing."),
    ("Oqsilli nonushta", "Oqsil tushgacha to'q tutadi.", "Nonushtaga tuxum, tvorog yoki loviya yeng."),
    ("Nafas kuni", "Uzun nafas chiqarish yurak urishini sekinlatadi.", "3 daqiqa nafas mashqi qiling."),
    ("Ko'zga dam", "Ekranga qaraganda kam pirpiraymiz.", "Uch marta 20 soniyadan uzoqqa qarang."),
    ("Meva kuni", "Butun mevada tola bor, sharbatda yo'q.", "Ikki xil meva yeng."),
    ("To'g'ri qomat", "Uzoq o'tirish belni charchatadi.", "Har soatda bir marta turib, yelkani orqaga torting."),
    ("Yaqinlar kuni", "Yaxshi munosabat sog'liq uchun ham muhim.", "Yaqin odamingizga qo'ng'iroq qiling."),
    ("Kuch kuni", "Mushak suyak va bo'g'imni asraydi.", "10 tadan uch marta o'tirib-turing."),
    ("Tuzni kamaytirish", "Ortiqcha tuz qon bosimini oshiradi.", "Ovqatni avval tatib ko'ring, keyin tuz soling."),
    ("Yorug' tong", "Ertalabki yorug'lik tana soatini sozlaydi.", "Uyg'ongach 10 daqiqa yorug'likka chiqing."),
    ("Sekin ovqat", "To'qlik hissi 15–20 daqiqada keladi.", "Bir mahal ovqatni telefonsiz, shoshmay yeng."),
    ("Tola kuni", "Tola ichak va qon shakariga foydali.", "Oq non o'rniga qora non, grechka yoki loviya tanlang."),
    ("Ekransiz soat", "Miya ham dam olishi kerak.", "Bir soat ekransiz o'tkazing."),
    ("Yakun kuni", "Uch haftada boshladingiz, endi davom ettirish qoldi.", "Eng yoqqan uchta odatni tanlang va davom eting."),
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

# ---------- Omad o'yini: kubik soni bo'yicha kichik mashq ----------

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
        "Charchash tabiiy. Bir stakan suv iching, o'n daqiqa ko'zingizni yuming. Kecha yaxshi uxladingizmi?",
        "Unda bugun katta ish yo'q. Eng kichik qadam ham hisobga o'tadi."], "d"),
    (("zerik", "nima qilsam"), ["Unda o'ynaymiz! Kubik tashlaysizmi yoki viktorinami?"], "luck"),
    (("erin", "dangasa", "motivatsiya", "xohlamayap", "hohlamayap"), [
        "Ikki daqiqaga boshlang, keyin to'xtashga ruxsat. Ko'pincha to'xtagingiz kelmaydi."], "d"),
    (("suv", "chanqa"), ["Kattalarga odatda kuniga 6–8 stakan kifoya, issiqda ko'proq. Hozir bir stakan ichib keling, kutaman."], "r:water"),
    (("ovqat", "yesam", "yeyman", "yeyay", "nonushta", "tushlik", "kechki", "retsept", "taom"), [
        "Likopcha qoidasi oddiy: yarmi sabzavot, choragi oqsil, choragi don. Uyda tuxum va pomidor bo'lsa, shakshuka 10 daqiqada tayyor.",
        "Mosh va guruch bormi? Moshkichiri qilamiz: arzon, to'yimli, oqsili ham yetarli."], "t:food:0"),
    (("sport", "mashq", "yugur", "yurish", "harakat"), [
        "Hozirning o'zida: 10 marta o'tirib-turish, 20 soniya planka, bir daqiqa cho'zilish. Og'riq bo'lsa, to'xtang."], "t:move:0"),
    (("uyqu", "uxla", "uhla"), ["Kattalarga 7–9 soat, o'smirlarga 8–10 soat kerak. Siri bitta: har kuni bir xil vaqtda turish."], "t:sleep:0"),
    (("hazil", "latifa", "kuldir"), [
        "Yostiq nega eng yaxshi do'st? Sakkiz soat indamay tinglaydi!",
        "Divan menga qo'ng'iroq qildi: «Bugun ham kelasanmi?» dedi. «Avval yurib kelaman», dedim."], None),
    (("fakt", "qiziq"), [
        "Bilasizmi, yuragingiz bir kunda taxminan yuz ming marta uradi.",
        "Bilasizmi, miya tana vaznining 2 foizi, lekin quvvatning taxminan 20 foizini oladi."], None),
    (("kimsan", "kimsiz", "isming", "robot", "odammi", "sun'iy", "haqiqiy"), [
        "Men Mehrman, sog'lom hayot yordamchingiz. Rostini aytsam, odam ham, haqiqiy sun'iy intellekt ham emasman: javoblarim oldindan yozilgan. Yozganlaringizni saqlamayman."], None),
    (("qalay", "qanday", "ahvol", "nima gap"), ["Zo'r! Bugungi natijangizni kutib turibman. O'zingiz qalaysiz?", "Yaxshi, rahmat! Sizda nima gaplar?"], None),
    (("yaxshi", "zo'r", "ajoyib"), ["Shu kayfiyatda bugungi vazifani ham bajaramizmi?"], "d"),
    (("salom", "assalom", "privet"), ["Va alaykum assalom! Kayfiyat qalay?", "Salom! Bugun suv ichdingizmi?"], "d"),
    (("rahmat", "raxmat"), ["Arzimaydi! Sog' bo'ling."], None),
    (("xayr", "hayr", "ko'rishguncha"), ["Xayr! O'zingizni asrang."], None),
]
TALK = [
    (re.compile(r"(?:^|[^a-z'])(?:" + "|".join(map(re.escape, stems)) + ")"), answers, action)
    for stems, answers, action in TALK
]
LOST = [
    "Buni tushunmadim, bilmasdan gapirgim ham kelmaydi. Qisqaroq yozing: uyqu, ovqat, suv, sport, stress yoki kayfiyat.",
    "Bu savolga javobim yo'q. Bugungi vazifani ko'ramizmi?",
]


def urgent(text):
    """Jiddiy holat bo'lsa, tayyor javob; bo'lmasa None. Hamma narsadan oldin tekshiriladi."""
    clean = normalize(text)
    if CRISIS.search(clean):
        return CRISIS_TEXT
    return EMERGENCY_TEXT if EMERGENCY.search(clean) else None


QUESTION = re.compile(r"\?|qancha|necha|nechta|kerak|mumkin|bo'ladimi")


def parse_log(text):
    """«2 stakan suv ichdim», «20 daqiqa yurdim», «7 soat uxladim» -> (maydon, qiymat) yoki None."""
    clean = normalize(text)
    if QUESTION.search(clean):
        return None
    match = re.search(r"(\d{1,2})(?:[.,](\d))?\s*soat\s*u[xh]la(?:dim|bman)", clean)
    if match and int(match.group(1)) <= 16:
        return "s", float("{}.{}".format(match.group(1), match.group(2) or 0))
    if "kecha" in clean:
        return None  # Kechagi ish bugungi kunga yozilmaydi.
    match = re.search(r"(?:(\d{1,2})\s*(?:ta\s+)?stakan\s+)?suv(?:ni)?\s+(?:ham\s+)?ich(?:dim|ib oldim)", clean)
    if match:
        return "w", min(5, max(1, int(match.group(1) or 1)))
    match = re.search(r"(?:(\d{1,3})\s*(daqiqa|minut|soat)\s+(?:\S+\s+)?)?(?:yurdim|yugurdim|mashq qildim|sayr qildim|suzdim)", clean)
    if match:
        return "v", min(180, int(match.group(1) or 10) * (60 if match.group(2) == "soat" else 1))
    return None


def talk(text):
    """(javob, taklif qilinadigan ekran) qaytaradi."""
    serious = urgent(text)
    if serious:
        return serious, None
    clean = normalize(text)
    for pattern, answers, action in TALK:
        if pattern.search(clean):
            return random.choice(answers), action
    return random.choice(LOST), "d"
