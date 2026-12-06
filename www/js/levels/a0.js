// A0 — Starter (noldan). Format:
// w: [inglizcha, tarjima, rasm(emoji), misol]
// g: { t: sarlavha, x: izoh (`inglizcha`), tb: jadval qatorlari, e: [[en, uz]] }
// d: dialog [[kim, en, uz]]
// q: [savol, "A|B|C|D", to'g'ri indeks]  ("~" bilan boshlansa — savol o'zbekcha)
// o: gap tuzish [en, uz]
// f: bo'sh joy [gap ___, javob (yoki javob1/javob2), uz]
export default {
  id: "a0", code: "A0", title: "Starter", name: "Noldan boshlash", color: "#2ec4a0",
  desc: "Alifbo, tovushlar, sonlar va ilk iboralar — ingliz tilini umuman bilmaydiganlar uchun",
  units: [
    {
      id: "a0-1", t: "Alifbo: `A` dan `M` gacha", goal: "Ingliz alifbosining birinchi 13 harfini o'qish va aytishni o'rganasiz.",
      w: [["A", "ey", "🍎", "A — apple"], ["B", "bi", "🐻", "B — bear"], ["C", "si", "🐱", "C — cat"], ["D", "di", "🐶", "D — dog"],
        ["E", "i", "🥚", "E — egg"], ["F", "ef", "🐟", "F — fish"], ["G", "ji", "🍇", "G — grapes"], ["H", "eych", "🏠", "H — house"],
        ["I", "ay", "🍦", "I — ice cream"], ["J", "jey", "🧃", "J — juice"], ["K", "key", "🔑", "K — key"], ["L", "el", "🦁", "L — lion"], ["M", "em", "🌙", "M — moon"]],
      g: { t: "Harf nomi va harf tovushi", x: "Ingliz tilida har bir harfning **nomi** bor (alifboda aytiladi) va so'z ichida chiqadigan **tovushi** bor. Ular ko'pincha bir xil emas.\n\nMasalan, `A` harfining nomi \"ey\", lekin `apple` so'zida \"e\" ga yaqin o'qiladi. `C` harfi \"si\" deb ataladi, `cat` so'zida esa \"k\" bo'lib o'qiladi.\n\nShuning uchun yangi so'zni har doim 🔊 tugmasi bilan eshitib o'rganing. Ingliz tilida 26 ta harf bor: 5 ta unli (`A, E, I, O, U`) va 21 ta undosh.",
        tb: [["Harf", "Nomi", "So'zda"], ["A a", "ey", "apple — epl"], ["C c", "si", "cat — ket"], ["G g", "ji", "go — gou"], ["H h", "eych", "house — xaus"]],
        e: [["A, B, C, D", "ey, bi, si, di"], ["My name is Ali: A-L-I.", "Ismim Ali: ey-el-ay."]] },
      d: [["Teacher", "Hello! What is this letter?", "Salom! Bu qaysi harf?"], ["Student", "It's B.", "Bu B."], ["Teacher", "Good! And this?", "Yaxshi! Bunisi-chi?"], ["Student", "It's M.", "Bu M."]],
      q: [["~`C` harfining nomi qanday aytiladi?", "si|ki|ke|sa", 0], ["~`H` harfining nomi:", "xa|eych|ha|ash", 1], ["~Qaysi biri unli harf?", "B|D|E|K", 2], ["~`apple` so'zi qaysi harf bilan boshlanadi?", "E|A|P|L", 1], ["~`G` harfining nomi:", "gi|ji|ge|je", 1]],
      o: [["It's a cat.", "Bu mushuk."], ["A is for apple.", "A — olma (apple) so'zida."], ["What is this letter?", "Bu qaysi harf?"]],
      f: [["___ is for dog.", "D", "D — it (dog) so'zida."], ["A is for ___.", "apple", "A — olma so'zida."], ["It's a ___.", "cat", "Bu mushuk."]]
    },
    {
      id: "a0-2", t: "Alifbo: `N` dan `Z` gacha va harflab aytish", goal: "Qolgan harflarni o'rganasiz va ismingizni harflab ayta olasiz.",
      w: [["N", "en", "👃", "N — nose"], ["O", "ou", "🍊", "O — orange"], ["P", "pi", "🐧", "P — penguin"], ["Q", "kyu", "👑", "Q — queen"],
        ["R", "ar", "🐰", "R — rabbit"], ["S", "es", "☀️", "S — sun"], ["T", "ti", "🌳", "T — tree"], ["U", "yu", "☂️", "U — umbrella"],
        ["V", "vi", "🎻", "V — violin"], ["W", "dabl-yu", "💧", "W — water"], ["X", "eks", "🦊", "X — fox"], ["Y", "uay", "💛", "Y — yellow"], ["Z", "zed / zi", "🦓", "Z — zebra"]],
      g: { t: "Harflab aytish: `How do you spell it?`", x: "Ismingiz yoki so'zni harfma-harf aytish **spelling** deyiladi. Bu telefonda, mehmonxonada, idoralarda juda ko'p kerak bo'ladi.\n\nSavol: `How do you spell your name?` — \"Ismingiz qanday yoziladi?\"\nJavob: `B-E-K-Z-O-D`.\n\nIkki bir xil harf ketma-ket kelsa, `double` deyiladi: `apple` = A-double P-L-E.\n\n`Z` harfi Britaniyada \"zed\", Amerikada \"zi\" deb aytiladi.",
        tb: [["Savol", "Javob"], ["How do you spell your name?", "A-Z-I-Z"], ["How do you spell 'book'?", "B-double O-K"]],
        e: [["How do you spell your name?", "Ismingiz qanday yoziladi?"], ["It's L-O-L-A.", "L-O-L-A."], ["Can you spell it, please?", "Iltimos, harflab ayta olasizmi?"]] },
      d: [["Receptionist", "What's your name, please?", "Ismingiz nima, iltimos?"], ["Guest", "Malika.", "Malika."], ["Receptionist", "How do you spell it?", "Qanday yoziladi?"], ["Guest", "M-A-L-I-K-A.", "M-A-L-I-K-A."], ["Receptionist", "Thank you!", "Rahmat!"]],
      q: [["~`W` harfining nomi:", "vi|dabl-yu|ve|uey", 1], ["~`spell` so'zining ma'nosi:", "harflab aytmoq|o'qimoq|yozmoq|gapirmoq", 0], ["~`book` so'zida `OO` qanday aytiladi?", "two O|double O|O-O|OO", 1], ["~`Y` harfining nomi:", "ye|uay|yu|i", 1], ["~Alifboda nechta harf bor?", "24|26|28|33", 1]],
      o: [["How do you spell your name?", "Ismingiz qanday yoziladi?"], ["Can you spell it, please?", "Iltimos, harflab ayta olasizmi?"], ["My name is Malika.", "Mening ismim Malika."]],
      f: [["How do you ___ your name?", "spell", "Ismingiz qanday yoziladi?"], ["B-double ___-K", "O", "book so'zi"], ["Can you spell it, ___?", "please", "Iltimos, harflab ayta olasizmi?"]]
    },
    {
      id: "a0-3", t: "Asosiy tovushlar va o'qish qoidalari", goal: "Qisqa va uzun unlilar, `th`, `sh`, `ch` tovushlarini to'g'ri o'qishni o'rganasiz.",
      w: [["cat", "mushuk", "🐱", "The cat is black."], ["cake", "tort", "🎂", "I like cake."], ["sit", "o'tirmoq", "🪑", "Sit down, please."], ["bike", "velosiped", "🚲", "My bike is red."],
        ["ship", "kema", "🚢", "A big ship."], ["chair", "stul", "🪑", "Take a chair."], ["three", "uch", "3️⃣", "I have three books."], ["this", "bu", "👉", "This is my bag."]],
      g: { t: "\"Sehrli E\" va harf birikmalari", x: "**Qisqa unli:** `cat` (ket), `sit` (sit), `hot` (xot), `bus` (bas).\n\n**Sehrli E qoidasi:** so'z oxiridagi `e` o'qilmaydi, lekin oldingi unlini o'z nomi bilan o'qitadi: `cap → cape` (keyp), `kit → kite` (kayt), `hop → hope` (houp).\n\n**Harf birikmalari:**\n`sh` = \"sh\": `ship`, `fish`\n`ch` = \"ch\": `chair`, `lunch`\n`th` = tilni tishlar orasiga qo'yib aytiladigan tovush: `three`, `this`. O'zbek tilida bu tovush yo'q — tilni oldinga chiqarib mashq qiling.\n`ph` = \"f\": `phone`\n`ee` = uzun \"i\": `see`, `tree`",
        tb: [["Yozilishi", "Tovush", "Misol"], ["a_e", "ey", "cake, name"], ["i_e", "ay", "bike, five"], ["sh", "sh", "ship"], ["ch", "ch", "chair"], ["th", "θ / ð", "three, this"], ["ph", "f", "phone"]],
        e: [["cap — cape", "kep — keyp"], ["kit — kite", "kit — kayt"], ["I see a ship.", "Men kemani ko'ryapman."]] },
      d: [["Teacher", "Read this word: 'cake'.", "Bu so'zni o'qing: 'cake'."], ["Student", "Keyk?", "Keyk?"], ["Teacher", "Yes! The 'e' is silent.", "Ha! 'e' o'qilmaydi."], ["Student", "And 'bike' is 'bayk'.", "'bike' esa 'bayk'."]],
      q: [["~`cake` so'zidagi oxirgi `e`:", "o'qilmaydi|\"i\" o'qiladi|\"e\" o'qiladi|\"a\" o'qiladi", 0], ["~`ph` birikmasi qanday o'qiladi?", "p|f|ph|v", 1], ["~Qaysi so'zda \"sh\" tovushi bor?", "chair|ship|this|cat", 1], ["~`kite` qanday o'qiladi?", "kit|kayt|kite|keyt", 1], ["~`three` so'zi qaysi tovush bilan boshlanadi?", "t|th|s|f", 1]],
      o: [["I see a big ship.", "Men katta kemani ko'ryapman."], ["This is my bike.", "Bu mening velosipedim."], ["I like cake.", "Men tortni yaxshi ko'raman."]],
      f: [["Sit ___, please.", "down", "Iltimos, o'tiring."], ["___ is my bag.", "This", "Bu mening sumkam."], ["I have ___ books.", "three", "Menda uchta kitob bor."]]
    },
    {
      id: "a0-4", t: "Salomlashish va tanishish", goal: "Salom berish, xayrlashish va o'zingizni tanishtirishni o'rganasiz.",
      w: [["hello", "salom", "👋", "Hello, Aziz!"], ["hi", "salom (do'stona)", "🙋", "Hi! How are you?"], ["goodbye", "xayr", "👋", "Goodbye! See you."], ["good morning", "xayrli tong", "🌅", "Good morning, teacher!"],
        ["good evening", "xayrli kech", "🌆", "Good evening!"], ["name", "ism", "📛", "My name is Sardor."], ["thank you", "rahmat", "🙏", "Thank you very much!"], ["please", "iltimos", "🤲", "Water, please."]],
      g: { t: "`My name is` va `I'm`", x: "O'zingizni tanishtirish uchun ikki qolip bor:\n\n`My name is` + ism → \"Mening ismim ...\"\n`I'm` + ism → \"Men ...man\" (`I'm` = `I am`)\n\nSavol: `What's your name?` → \"Ismingiz nima?\" (`What's` = `What is`)\nHol-ahvol: `How are you?` → `I'm fine, thank you. And you?`\n\nTanishganda: `Nice to meet you!` — \"Tanishganimdan xursandman!\"",
        tb: [["Savol", "Javob"], ["What's your name?", "My name is Lola."], ["How are you?", "I'm fine, thanks."], ["Nice to meet you!", "Nice to meet you too!"]],
        e: [["Hi! I'm Aziz.", "Salom! Men Azizman."], ["What's your name?", "Ismingiz nima?"], ["Nice to meet you!", "Tanishganimdan xursandman!"]] },
      d: [["Aziz", "Hello! I'm Aziz. What's your name?", "Salom! Men Azizman. Ismingiz nima?"], ["Lola", "Hi, Aziz! My name is Lola.", "Salom, Aziz! Mening ismim Lola."], ["Aziz", "Nice to meet you, Lola!", "Tanishganimdan xursandman, Lola!"], ["Lola", "Nice to meet you too! How are you?", "Men ham xursandman! Qalaysiz?"], ["Aziz", "I'm fine, thank you.", "Yaxshi, rahmat."]],
      q: [["What's your ___?", "name|names|nam|is", 0], ["~\"Tanishganimdan xursandman\" =", "Nice to meet you|See you later|Good night|How are you", 0], ["How are you? — I'm ___, thank you.", "name|fine|meet|good morning", 1], ["~`I'm` nimaning qisqasi?", "I is|I am|I my|I have", 1], ["~Ertalab qanday salomlashiladi?", "Good evening|Good night|Good morning|Goodbye", 2]],
      o: [["My name is Lola.", "Mening ismim Lola."], ["Nice to meet you too!", "Men ham tanishganimdan xursandman!"], ["I'm fine, thank you.", "Yaxshi, rahmat."]],
      f: [["What's ___ name?", "your", "Ismingiz nima?"], ["Nice to ___ you!", "meet", "Tanishganimdan xursandman!"], ["Good ___! (ertalab)", "morning", "Xayrli tong!"]]
    },
    {
      id: "a0-5", t: "Sonlar 0 dan 20 gacha", goal: "0–20 sonlarini aytish, telefon raqam va yoshni aytishni o'rganasiz.",
      w: [["one", "bir", "1️⃣", "One apple."], ["two", "ikki", "2️⃣", "Two cats."], ["three", "uch", "3️⃣", "Three books."], ["five", "besh", "5️⃣", "Five fingers."],
        ["eight", "sakkiz", "8️⃣", "Eight o'clock."], ["ten", "o'n", "🔟", "Ten students."], ["twelve", "o'n ikki", "🕛", "Twelve months."], ["twenty", "yigirma", "2️⃣0️⃣", "I'm twenty."]],
      g: { t: "Sonlar va yosh", x: "**0–10:** `zero, one, two, three, four, five, six, seven, eight, nine, ten`\n**11–12:** `eleven, twelve` (yodlanadi)\n**13–19:** son + `-teen`: `thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen`\n**20:** `twenty`\n\nYosh: `How old are you?` → `I'm 25.` yoki `I'm 25 years old.`\nTelefon raqam bitta-bitta aytiladi: `0-9-0...` — `0` ko'pincha \"ou\" deb aytiladi.",
        tb: [["Son", "So'z"], ["13", "thirteen"], ["15", "fifteen"], ["18", "eighteen"], ["20", "twenty"]],
        e: [["How old are you? — I'm nineteen.", "Necha yoshdasiz? — O'n to'qqiz yoshdaman."], ["My phone number is 90 123 45 67.", "Telefon raqamim 90 123 45 67."]] },
      d: [["Ali", "How old are you, Kamola?", "Necha yoshdasan, Kamola?"], ["Kamola", "I'm fifteen. And you?", "O'n beshdaman. Sen-chi?"], ["Ali", "I'm seventeen.", "Men o'n yettidaman."], ["Kamola", "What's your phone number?", "Telefon raqaming qanaqa?"], ["Ali", "It's nine-oh, five-five-two...", "To'qson, besh-besh-ikki..."]],
      q: [["~15 =", "fiveteen|fifteen|fifty|fivety", 1], ["~12 =", "twelve|twoteen|eleven|twenty", 0], ["How ___ are you?", "old|age|many|year", 0], ["~3 + 5 =", "seven|eight|nine|six", 1], ["~20 =", "twelve|twenty|twoty|tenty", 1]],
      o: [["How old are you?", "Necha yoshdasiz?"], ["I'm twenty years old.", "Men yigirma yoshdaman."], ["What's your phone number?", "Telefon raqamingiz qanaqa?"]],
      f: [["I'm twenty years ___.", "old", "Men yigirma yoshdaman."], ["10 = ___", "ten", "o'n"], ["13 = ___", "thirteen", "o'n uch"]]
    },
    {
      id: "a0-6", t: "Ranglar va narsalar: `a` / `an`", goal: "Ranglar, atrofdagi narsalar va `a` / `an` artikllarini o'rganasiz.",
      w: [["red", "qizil", "🔴", "A red car."], ["blue", "ko'k", "🔵", "The sky is blue."], ["green", "yashil", "🟢", "Green tea."], ["yellow", "sariq", "🟡", "A yellow banana."],
        ["black", "qora", "⚫", "A black cat."], ["white", "oq", "⚪", "White snow."], ["book", "kitob", "📕", "It's a book."], ["umbrella", "soyabon", "☂️", "It's an umbrella."]],
      g: { t: "`a` va `an` — \"bitta\"", x: "Bitta narsa haqida gapirganda otdan oldin `a` yoki `an` qo'yiladi.\n\n`a` — undosh **tovush** bilan boshlanadigan so'zdan oldin: `a book`, `a car`, `a red apple`.\n`an` — unli tovush bilan boshlanadigan so'zdan oldin: `an apple`, `an egg`, `an umbrella`.\n\nRang (sifat) otdan **oldin** keladi: `a red car` (qizil mashina). O'zbek tilidagidek!\n\nSavol: `What colour is it?` — \"U qanday rangda?\" → `It's blue.`",
        tb: [["a", "an"], ["a book", "an apple"], ["a car", "an egg"], ["a red apple", "an orange"]],
        e: [["It's an apple.", "Bu olma."], ["It's a green apple.", "Bu yashil olma."], ["What colour is it? — It's yellow.", "Qanday rangda? — Sariq."]] },
      d: [["Mother", "What's this?", "Bu nima?"], ["Son", "It's an umbrella.", "Bu soyabon."], ["Mother", "What colour is it?", "Qanday rangda?"], ["Son", "It's blue and white.", "Ko'k va oq."]],
      q: [["It's ___ apple.", "a|an|the a|—", 1], ["It's ___ book.", "a|an|—|two", 0], ["It's ___ red apple.", "an|a|—|the an", 1], ["What ___ is it? — It's green.", "colour|name|old|this", 0], ["~\"Qora mushuk\" =", "a cat black|a black cat|black a cat|an black cat", 1]],
      o: [["It's a black cat.", "Bu qora mushuk."], ["What colour is it?", "U qanday rangda?"], ["It's an orange umbrella.", "Bu to'q sariq soyabon."]],
      f: [["It's ___ egg.", "an", "Bu tuxum."], ["The sky is ___.", "blue", "Osmon ko'k."], ["It's ___ yellow banana.", "a", "Bu sariq banan."]]
    },
    {
      id: "a0-7", t: "Sinfxona va kundalik iboralar", goal: "Darsda va kundalik hayotda eng ko'p ishlatiladigan iboralarni o'rganasiz.",
      w: [["pen", "ruchka", "🖊️", "I need a pen."], ["notebook", "daftar", "📓", "Open your notebook."], ["desk", "parta, stol", "🗄️", "Sit at your desk."], ["door", "eshik", "🚪", "Close the door, please."],
        ["window", "deraza", "🪟", "Open the window."], ["listen", "tinglamoq", "👂", "Listen and repeat."], ["repeat", "takrorlamoq", "🔁", "Repeat, please."], ["sorry", "kechirasiz", "🙇", "Sorry, I'm late."]],
      g: { t: "Buyruq gaplar va foydali iboralar", x: "Buyruq gap fe'l bilan boshlanadi: `Open your book.` `Listen.` `Sit down.`\nMuloyim bo'lish uchun `please` qo'shiladi: `Close the door, please.`\nTaqiq: `Don't` + fe'l: `Don't talk!` — \"Gaplashmang!\"\n\n**Juda foydali iboralar:**\n`I don't understand.` — Tushunmadim.\n`Can you repeat, please?` — Takrorlay olasizmi?\n`How do you say ... in English?` — ...ni inglizcha qanday aytiladi?\n`What does ... mean?` — ... nimani anglatadi?",
        tb: [["Buyruq", "Ma'nosi"], ["Open your book.", "Kitobingizni oching."], ["Listen and repeat.", "Tinglang va takrorlang."], ["Don't talk.", "Gaplashmang."]],
        e: [["I don't understand.", "Tushunmadim."], ["How do you say 'kitob' in English?", "'Kitob'ni inglizcha qanday aytiladi?"], ["What does 'window' mean?", "'Window' nima degani?"]] },
      d: [["Teacher", "Open your books, please.", "Kitoblaringizni oching, iltimos."], ["Student", "Sorry, I don't understand.", "Kechirasiz, tushunmadim."], ["Teacher", "Open — like this. Your book.", "Oching — mana bunday. Kitobingizni."], ["Student", "Oh, OK! Thank you.", "Aha, xo'p! Rahmat."]],
      q: [["~\"Tushunmadim\" =", "I don't understand.|I'm not understand.|I no understand.|Don't I understand.", 0], ["___ the door, please.", "Close|Closes|Closing|To close", 0], ["~Taqiq: \"Gaplashmang!\"", "No talk!|Don't talk!|Not talk!|Doesn't talk!", 1], ["How do you ___ 'olma' in English?", "say|tell|speak|talk", 0], ["Can you ___, please?", "repeat|repeating|repeats|to repeat", 0]],
      o: [["Can you repeat, please?", "Takrorlay olasizmi, iltimos?"], ["Open your notebook.", "Daftaringizni oching."], ["What does this word mean?", "Bu so'z nima degani?"]],
      f: [["I don't ___.", "understand", "Tushunmadim."], ["___ and repeat.", "Listen", "Tinglang va takrorlang."], ["Sorry, I'm ___.", "late", "Kechirasiz, kechikdim."]]
    },
    {
      id: "a0-8", t: "Oila va `my / your`", goal: "Oila a'zolarini atash va `my`, `your` so'zlarini ishlatishni o'rganasiz.",
      w: [["mother", "ona", "👩", "My mother is a teacher."], ["father", "ota", "👨", "My father is a driver."], ["brother", "aka, uka", "👦", "I have a brother."], ["sister", "opa, singil", "👧", "My sister is ten."],
        ["son", "o'g'il", "👶", "This is my son."], ["daughter", "qiz farzand", "👧", "Her daughter is clever."], ["grandmother", "buvi", "👵", "My grandmother is kind."], ["family", "oila", "👨‍👩‍👧", "I love my family."]],
      g: { t: "`my`, `your` va `This is`", x: "`my` — mening, `your` — sening / sizning. Otdan oldin keladi:\n`my mother` — onam, `your father` — otangiz.\n\nKimnidir tanishtirish: `This is my brother, Sardor.` — \"Bu akam Sardor.\"\n\nSavol: `Who is this?` — \"Bu kim?\" → `This is my sister.`\n\n**Diqqat:** ingliz tilida aka va uka ikkalasi ham `brother`, opa va singil ikkalasi ham `sister`. Kattasini aytish uchun `older brother`, kichigini `younger brother` deyiladi.",
        tb: [["O'zbekcha", "Inglizcha"], ["onam", "my mother"], ["otangiz", "your father"], ["akam", "my older brother"], ["singlim", "my younger sister"]],
        e: [["This is my family.", "Bu mening oilam."], ["Who is this? — This is my father.", "Bu kim? — Bu otam."], ["Is this your son?", "Bu sizning o'g'lingizmi?"]] },
      d: [["Dilnoza", "Who is this?", "Bu kim?"], ["Bekzod", "This is my son, Xalid.", "Bu o'g'lim, Xolid."], ["Dilnoza", "He's so cute! And who is this?", "Juda yoqimtoy! Bunisi kim?"], ["Bekzod", "This is my mother.", "Bu onam."]],
      q: [["This is ___ mother. (mening)", "my|your|I|me", 0], ["~\"Singlim\" =", "my small sister|my younger sister|my sister young|younger my sister", 1], ["___ is this? — This is my father.", "What|Who|How|Where", 1], ["~`daughter` =", "o'g'il|qiz farzand|buvi|opa", 1], ["Is this ___ son? (sizning)", "my|your|you|yours", 1]],
      o: [["This is my family.", "Bu mening oilam."], ["Who is this?", "Bu kim?"], ["My sister is ten.", "Singlim o'n yoshda."]],
      f: [["This is ___ brother. (mening)", "my", "Bu mening akam."], ["Who is ___?", "this", "Bu kim?"], ["I love my ___.", "family", "Men oilamni yaxshi ko'raman."]]
    }
  ]
};
