// Yaqin tovushlar (minimal pairs), o'zbeklar ko'p qiladigan xatolar va rasmli lug'at
export const PAIRS = [
  { s: "/ɪ/ – /iː/", tip: "Qisqa \"i\" — og'iz bo'sh; uzun \"ii\" — lablar jilmaygandek cho'ziladi.", w: [["ship", "sheep"], ["sit", "seat"], ["live", "leave"], ["fill", "feel"], ["hit", "heat"], ["chip", "cheap"]] },
  { s: "/æ/ – /e/", tip: "\"æ\" — og'iz keng ochiladi (\"a\" va \"e\" orasi); \"e\" — og'iz kamroq ochiladi.", w: [["bad", "bed"], ["man", "men"], ["sad", "said"], ["pan", "pen"], ["had", "head"], ["sat", "set"]] },
  { s: "/v/ – /w/", tip: "\"v\" — yuqori tishlar pastki labga tegadi; \"w\" — lablar yumaloq, tishlar tegmaydi.", w: [["vest", "west"], ["vine", "wine"], ["very", "wary"], ["vet", "wet"], ["veil", "whale"]] },
  { s: "/θ/ – /s/", tip: "\"th\" — til uchi tishlar orasiga chiqadi va havo o'tadi.", w: [["think", "sink"], ["thick", "sick"], ["mouth", "mouse"], ["path", "pass"], ["thank", "sank"]] },
  { s: "/ð/ – /z/ – /d/", tip: "Jarangli \"th\" — til tishlar orasida, tovush titraydi.", w: [["then", "Zen"], ["they", "day"], ["breathe", "breeze"], ["though", "dough"]] },
  { s: "/ʌ/ – /ɑː/", tip: "Qisqa \"a\" (cup) va uzun ochiq \"aa\" (car).", w: [["cut", "cart"], ["hut", "heart"], ["much", "march"], ["cup", "carp"]] },
  { s: "/ʊ/ – /uː/", tip: "Qisqa \"u\" (book) va uzun \"uu\" (food).", w: [["full", "fool"], ["pull", "pool"], ["look", "Luke"], ["could", "cooed"]] },
  { s: "/ɒ/ – /ɔː/", tip: "Qisqa \"o\" (hot) va uzun \"oo\" (port).", w: [["cot", "caught"], ["not", "nought"], ["spot", "sport"], ["pot", "port"]] },
  { s: "/n/ – /ŋ/", tip: "\"ng\" oxirida \"g\" aytilmaydi — tovush burundan chiqadi.", w: [["thin", "thing"], ["win", "wing"], ["ran", "rang"], ["sin", "sing"], ["ban", "bang"]] },
  { s: "/p/ – /b/", tip: "\"p\" — jarangsiz, havo bilan; \"b\" — jarangli.", w: [["pear", "bear"], ["pin", "bin"], ["cap", "cab"], ["pull", "bull"], ["pig", "big"]] }
];

export const UZMISTAKES = [
  { w: "I am agree with you.", r: "I agree with you.", x: "\"agree\" — fe'l, oldidan \"am\" kerak emas." },
  { w: "She have a car.", r: "She has a car.", x: "he / she / it bilan \"has\" ishlatiladi." },
  { w: "I very like it.", r: "I like it very much.", x: "\"very\" fe'lni kuchaytirmaydi; \"very much\" gap oxirida keladi." },
  { w: "He don't know.", r: "He doesn't know.", x: "3-shaxs birlikda inkor — \"doesn't\"." },
  { w: "I'm study English.", r: "I study English. / I'm studying English.", x: "\"am\" + fe'lning asosiy shakli bo'lmaydi: yo Present Simple, yo Present Continuous." },
  { w: "Where you live?", r: "Where do you live?", x: "So'roq gapda yordamchi fe'l (do/does) kerak." },
  { w: "I have 25 years.", r: "I am 25 years old.", x: "Yosh \"be\" fe'li bilan aytiladi (rus tilidagi kabi \"have\" emas)." },
  { w: "My sister is doctor.", r: "My sister is a doctor.", x: "Kasbdan oldin \"a / an\" artikli qo'yiladi." },
  { w: "I go to home.", r: "I go home.", x: "\"home\" oldidan \"to\" ishlatilmaydi." },
  { w: "Yesterday I go to the market.", r: "Yesterday I went to the market.", x: "O'tgan vaqt — Past Simple (go → went)." },
  { w: "I didn't went.", r: "I didn't go.", x: "\"didn't\" dan keyin fe'lning asosiy shakli keladi." },
  { w: "Can you help me? — Yes, I can help.", r: "Yes, I can. / Sure!", x: "Qisqa javobda fe'l takrorlanmaydi." },
  { w: "I have been to Tashkent last year.", r: "I went to Tashkent last year.", x: "Aniq o'tgan vaqt (last year) bilan Present Perfect ishlatilmaydi." },
  { w: "He said me that...", r: "He told me that... / He said that...", x: "\"tell\" + kishi; \"say\" + kishi emas (say to me)." },
  { w: "Informations / advices / furnitures", r: "information / advice / furniture", x: "Bu otlar sanalmaydi — ko'plik qo'shimchasi olmaydi." },
  { w: "I am boring.", r: "I am bored.", x: "-ed — his qiluvchi (zerikkan); -ing — sabab bo'luvchi (zerikarli)." },
  { w: "Make a photo", r: "Take a photo", x: "Rasmga olish — \"take a photo\" (rus tilidagi \"сделать\" ta'siri)." },
  { w: "Open the light.", r: "Turn on the light.", x: "Chiroq va asboblar \"turn on / turn off\" bilan." },
  { w: "I will call you when I will come.", r: "I will call you when I come.", x: "\"when / if\" dan keyin kelasi zamon o'rniga Present Simple." },
  { w: "Actual / actually = hozirgi", r: "current / currently", x: "\"actually\" — \"aslida\" degani (soxta do'st — false friend)." },
  { w: "Magazine = do'kon", r: "shop / store", x: "\"magazine\" — jurnal (rus tilidagi \"магазин\" bilan adashtirmang)." },
  { w: "Family = familiya", r: "surname / last name", x: "\"family\" — oila. Familiya — \"surname\"." },
  { w: "Cabinet = kabinet (xona)", r: "office", x: "\"cabinet\" — javon, shkaf (yoki vazirlar mahkamasi)." },
  { w: "Fabric = fabrika", r: "factory", x: "\"fabric\" — mato. Zavod/fabrika — \"factory\"." },
  { w: "Sympathetic = simpatichniy (chiroyli)", r: "attractive / good-looking", x: "\"sympathetic\" — hamdard degani." },
  { w: "Accurate = akkuratniy (ozoda)", r: "neat / tidy", x: "\"accurate\" — aniq degani." },
  { w: "Lose / loose", r: "lose = yo'qotmoq; loose = bo'sh, keng", x: "Yozilishi o'xshash, ma'nosi boshqa." },
  { w: "The life is beautiful.", r: "Life is beautiful.", x: "Umumiy ma'nodagi mavhum otlar \"the\"siz." },
  { w: "I like very much football.", r: "I like football very much.", x: "Ingliz tilida tartib qat'iy: fe'l + to'ldiruvchi + ravish." },
  { w: "Please, sit.", r: "Please sit down / Have a seat.", x: "Xushmuomala taklif — \"have a seat\"." }
];

// Rasmli lug'at: mavzular bo'yicha (emoji|inglizcha|o'zbekcha)
export const PICDICT = [
  { t: "Hayvonlar", e: "🐾", w: "🐶|dog|it;🐱|cat|mushuk;🐴|horse|ot;🐄|cow|sigir;🐑|sheep|qo'y;🐐|goat|echki;🐓|chicken|tovuq;🦆|duck|o'rdak;🐰|rabbit|quyon;🐻|bear|ayiq;🦁|lion|sher;🐯|tiger|yo'lbars;🐺|wolf|bo'ri;🦊|fox|tulki;🐘|elephant|fil;🐒|monkey|maymun;🐍|snake|ilon;🐢|turtle|toshbaqa;🐟|fish|baliq;🐦|bird|qush;🦋|butterfly|kapalak;🐝|bee|asalari;🐜|ant|chumoli;🐫|camel|tuya" },
  { t: "Ovqat", e: "🍎", w: "🍎|apple|olma;🍌|banana|banan;🍇|grapes|uzum;🍉|watermelon|tarvuz;🍈|melon|qovun;🍑|peach|shaftoli;🍒|cherry|gilos;🍋|lemon|limon;🥕|carrot|sabzi;🥔|potato|kartoshka;🍅|tomato|pomidor;🥒|cucumber|bodring;🧅|onion|piyoz;🍞|bread|non;🧀|cheese|pishloq;🥚|egg|tuxum;🥛|milk|sut;🍚|rice|guruch;🍖|meat|go'sht;🍰|cake|tort;🍯|honey|asal;🧂|salt|tuz;☕|coffee|qahva;🍵|tea|choy" },
  { t: "Kiyim", e: "👕", w: "👕|T-shirt|futbolka;👔|shirt|ko'ylak;👖|jeans|jinsi shim;👗|dress|ko'ylak (ayol);🧥|coat|palto;🧣|scarf|sharf;🧤|gloves|qo'lqop;🧦|socks|paypoq;👟|trainers|krossovka;👞|shoes|tufli;👢|boots|etik;👒|hat|shlyapa;🧢|cap|kepka;👜|handbag|sumka;🎒|backpack|ryukzak;👓|glasses|ko'zoynak;⌚|watch|soat;💍|ring|uzuk" },
  { t: "Uy", e: "🏠", w: "🛏️|bed|karavot;🛋️|sofa|divan;🪑|chair|stul;🚪|door|eshik;🪟|window|deraza;🚿|shower|dush;🛁|bath|vanna;🚽|toilet|hojatxona;🪞|mirror|ko'zgu;🧹|broom|supurgi;🔑|key|kalit;💡|lamp|chiroq;🖼️|picture|rasm;📺|TV|televizor;🧺|basket|savat;🕯️|candle|sham" },
  { t: "Oshxona", e: "🍳", w: "🍳|frying pan|tova;🥄|spoon|qoshiq;🍴|fork|vilka;🔪|knife|pichoq;🍽️|plate|likop;🥣|bowl|kosa;☕|cup|piyola;🫖|teapot|choynak;🥛|glass|stakan;🧊|fridge|muzlatgich;🔥|stove|plita;🧽|sponge|gubka" },
  { t: "Tana", e: "🧍", w: "👀|eyes|ko'zlar;👂|ear|quloq;👃|nose|burun;👄|mouth|og'iz;🦷|tooth|tish;👅|tongue|til;💪|arm|qo'l;✋|hand|kaft;☝️|finger|barmoq;🦵|leg|oyoq;🦶|foot|oyoq panjasi;❤️|heart|yurak;🧠|brain|miya;🦴|bone|suyak;💇|hair|soch" },
  { t: "Transport", e: "🚗", w: "🚗|car|mashina;🚌|bus|avtobus;🚕|taxi|taksi;🚆|train|poyezd;🚇|metro|metro;✈️|plane|samolyot;🚁|helicopter|vertolyot;🚢|ship|kema;⛵|boat|qayiq;🚲|bicycle|velosiped;🏍️|motorbike|mototsikl;🚚|truck|yuk mashinasi;🚑|ambulance|tez yordam;🚒|fire engine|o't o'chirish mashinasi;🚓|police car|politsiya mashinasi" },
  { t: "Kasblar", e: "👷", w: "👨‍⚕️|doctor|shifokor;👩‍🏫|teacher|o'qituvchi;👨‍🍳|cook|oshpaz;👮|police officer|politsiyachi;👷|builder|quruvchi;👨‍🌾|farmer|fermer;👩‍💻|programmer|dasturchi;👨‍✈️|pilot|uchuvchi;👩‍🔬|scientist|olim;👨‍🎨|artist|rassom;💂|guard|qo'riqchi;👨‍🔧|mechanic|mexanik;👩‍⚖️|judge|sudya;🧑‍🚒|firefighter|o't o'chiruvchi" },
  { t: "Tabiat va ob-havo", e: "🌳", w: "☀️|sun|quyosh;🌙|moon|oy;⭐|star|yulduz;☁️|cloud|bulut;🌧️|rain|yomg'ir;❄️|snow|qor;⚡|lightning|chaqmoq;🌈|rainbow|kamalak;🌪️|tornado|tornado;🌊|wave|to'lqin;⛰️|mountain|tog';🌋|volcano|vulqon;🏝️|island|orol;🌳|tree|daraxt;🌸|flower|gul;🍂|leaf|barg;🔥|fire|olov;💧|water|suv" },
  { t: "Sport", e: "⚽", w: "⚽|football|futbol;🏀|basketball|basketbol;🏐|volleyball|voleybol;🎾|tennis|tennis;🏓|table tennis|stol tennisi;🥊|boxing|boks;🥋|judo|dzyudo;🏊|swimming|suzish;🚴|cycling|velosport;🏃|running|yugurish;⛷️|skiing|chang'i;🏋️|weightlifting|og'ir atletika;♟️|chess|shaxmat;🏆|cup|kubok" },
  { t: "Maktab", e: "🏫", w: "📚|books|kitoblar;📓|notebook|daftar;✏️|pencil|qalam;🖊️|pen|ruchka;📏|ruler|chizg'ich;✂️|scissors|qaychi;🎒|school bag|portfel;🖍️|crayon|rangli qalam;📐|set square|uchburchak chizg'ich;🧮|abacus|cho't;🌍|globe|globus;💻|computer|kompyuter;🔔|bell|qo'ng'iroq" },
  { t: "Shahar", e: "🏙️", w: "🏥|hospital|kasalxona;🏦|bank|bank;🏫|school|maktab;🏪|shop|do'kon;🏨|hotel|mehmonxona;🕌|mosque|masjid;🏛️|museum|muzey;🏟️|stadium|stadion;⛲|fountain|favvora;🚦|traffic lights|svetofor;🌉|bridge|ko'prik;🏭|factory|zavod;🏢|office building|ofis binosi;📮|post office|pochta" }
];
