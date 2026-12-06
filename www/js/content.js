// Zinapoya — boshlang'ich dars mazmuni (Starter va Beginner).
// Admin paneldan o'zgartirilgan mazmun Firebase'da saqlanadi va shu fayl o'rnini bosadi.
// Izoh matnlarida inglizcha so'zlar `...` ichida yoziladi (kirill yozuviga o'girilmaydi).

export const DEFAULT_CONTENT = {
  version: 1,
  levels: [
    {
      id: "starter",
      title: "Starter",
      desc: "Ingliz tiliga ilk qadam: salomlashish, sonlar, ranglar, oila",
      units: [
        {
          id: "s1",
          title: "Salomlashish va tanishish",
          video: "",
          words: [
            { en: "hello", uz: "salom", ex: "Hello! How are you?" },
            { en: "goodbye", uz: "xayr", ex: "Goodbye, see you tomorrow." },
            { en: "name", uz: "ism", ex: "My name is Aziz." },
            { en: "friend", uz: "do'st", ex: "She is my friend." },
            { en: "teacher", uz: "o'qituvchi", ex: "Our teacher is kind." },
            { en: "student", uz: "talaba, o'quvchi", ex: "I am a student." },
            { en: "thank you", uz: "rahmat", ex: "Thank you very much!" },
            { en: "please", uz: "iltimos", ex: "Sit down, please." }
          ],
          grammar: {
            title: "`I am` va `My name is`",
            text: "O'zingizni tanishtirishda ikki qolip ishlatiladi.\n\n1) `My name is` + ism — \"Mening ismim ...\". Masalan: `My name is Bekzod.`\n\n2) `I am` + ism yoki kasb — \"Men ...man\". Masalan: `I am Bekzod.` `I am a teacher.`\n\nQisqa shakli: `I am` = `I'm`. So'zlashuvda ko'pincha `I'm` ishlatiladi.\n\nSavol berish: `What is your name?` — \"Ismingiz nima?\" Javob: `My name is ...`",
            examples: [
              ["My name is Aziz.", "Mening ismim Aziz."],
              ["I'm a student.", "Men talabaman."],
              ["What is your name?", "Ismingiz nima?"],
              ["Nice to meet you!", "Tanishganimdan xursandman!"]
            ]
          },
          questions: [
            { q: "___ name is Laylo.", o: ["My", "I", "Me", "I'm"], a: 0 },
            { q: "I ___ a student.", o: ["is", "am", "are", "be"], a: 1 },
            { uz: 1, q: "\"Ismingiz nima?\" inglizcha qanday?", o: ["What is your name?", "Who are you name?", "What your name is?", "How is your name?"], a: 0 },
            { q: "`I am` ning qisqa shakli:", o: ["Im", "I'm", "Iam", "I'am"], a: 1 },
            { uz: 1, q: "Xayrlashganda nima deyiladi?", o: ["Hello", "Please", "Goodbye", "Thank you"], a: 2 },
            { uz: 1, q: "\"Tanishganimdan xursandman\" =", o: ["Nice to meet you", "See you later", "How are you", "Good night"], a: 0 }
          ]
        },
        {
          id: "s2",
          title: "Sonlar va yosh",
          video: "",
          words: [
            { en: "one", uz: "bir", ex: "I have one brother." },
            { en: "three", uz: "uch", ex: "Three apples, please." },
            { en: "five", uz: "besh", ex: "I am five years old." },
            { en: "seven", uz: "yetti", ex: "There are seven days in a week." },
            { en: "ten", uz: "o'n", ex: "Count to ten." },
            { en: "twelve", uz: "o'n ikki", ex: "There are twelve months." },
            { en: "twenty", uz: "yigirma", ex: "She is twenty years old." },
            { en: "age", uz: "yosh", ex: "What is your age?" }
          ],
          grammar: {
            title: "Yoshni aytish: `How old are you?`",
            text: "Yosh so'ralganda `How old are you?` — \"Necha yoshdasiz?\" deyiladi.\n\nJavob qolipi: `I am` + son + `years old`. Masalan: `I am 25 years old.`\n\nQisqacha faqat son ham aytish mumkin: `I'm 25.`\n\nBoshqa odam haqida: `He is 10 years old.` `She is 7 years old.`\n\nE'tibor bering: 13–19 sonlari `-teen` bilan tugaydi (`thirteen`, `fifteen`), 20, 30, 40 esa `-ty` bilan (`twenty`, `thirty`).",
            examples: [
              ["How old are you?", "Necha yoshdasiz?"],
              ["I'm thirty years old.", "Men o'ttiz yoshdaman."],
              ["He is fifteen.", "U o'n besh yoshda."],
              ["My son is three months old.", "O'g'lim uch oylik."]
            ]
          },
          questions: [
            { uz: 1, q: "\"Necha yoshdasiz?\" =", o: ["How old are you?", "How many are you?", "What old are you?", "How age you?"], a: 0 },
            { q: "I am 20 ___ old.", o: ["year", "years", "age", "olds"], a: 1 },
            { uz: 1, q: "15 inglizcha:", o: ["fifty", "fiveteen", "fifteen", "fivety"], a: 2 },
            { uz: 1, q: "30 inglizcha:", o: ["thirteen", "thirty", "threety", "thirdy"], a: 1 },
            { q: "She ___ seven years old.", o: ["am", "are", "is", "be"], a: 2 },
            { q: "7 + 5 = ?", o: ["eleven", "twelve", "ten", "thirteen"], a: 1 }
          ]
        },
        {
          id: "s3",
          title: "Ranglar va narsalar",
          video: "",
          words: [
            { en: "red", uz: "qizil", ex: "The apple is red." },
            { en: "blue", uz: "ko'k", ex: "The sky is blue." },
            { en: "green", uz: "yashil", ex: "Green tea, please." },
            { en: "white", uz: "oq", ex: "I have a white car." },
            { en: "black", uz: "qora", ex: "The cat is black." },
            { en: "book", uz: "kitob", ex: "This is a good book." },
            { en: "apple", uz: "olma", ex: "I eat an apple every day." },
            { en: "umbrella", uz: "soyabon", ex: "Take an umbrella." }
          ],
          grammar: {
            title: "Artikllar: `a` va `an`",
            text: "Bitta narsa haqida gapirganda otdan oldin `a` yoki `an` qo'yiladi. Ma'nosi \"bitta, qandaydir bir\".\n\n`a` — undosh tovush bilan boshlanadigan so'zlardan oldin: `a book`, `a car`, `a red apple`.\n\n`an` — unli tovush (a, e, i, o, u) bilan boshlanadigan so'zlardan oldin: `an apple`, `an umbrella`, `an egg`.\n\nQoida harfga emas, tovushga qaraydi: `an hour` (h o'qilmaydi), lekin `a university` (\"yu\" deb o'qiladi).\n\nSifat kelsa, artikl sifatga qarab tanlanadi: `an apple`, lekin `a red apple`.",
            examples: [
              ["This is a book.", "Bu kitob."],
              ["I have an apple.", "Menda bitta olma bor."],
              ["It's a black cat.", "Bu qora mushuk."],
              ["Wait an hour.", "Bir soat kuting."]
            ]
          },
          questions: [
            { q: "___ apple", o: ["a", "an", "the a", "—"], a: 1 },
            { q: "___ book", o: ["a", "an", "—", "two"], a: 0 },
            { q: "___ umbrella", o: ["a", "an", "—", "one an"], a: 1 },
            { q: "___ red apple", o: ["an", "a", "—", "the an"], a: 1 },
            { q: "___ hour", o: ["a", "an", "—", "one"], a: 1 },
            { uz: 1, q: "\"Osmon ko'k\" =", o: ["The sky is blue.", "The sky is green.", "The sky blue is.", "Sky are blue."], a: 0 }
          ]
        },
        {
          id: "s4",
          title: "Oila",
          video: "",
          words: [
            { en: "mother", uz: "ona", ex: "My mother is a doctor." },
            { en: "father", uz: "ota", ex: "His father works in a bank." },
            { en: "brother", uz: "aka, uka", ex: "I have two brothers." },
            { en: "sister", uz: "opa, singil", ex: "Her sister is a student." },
            { en: "son", uz: "o'g'il", ex: "Our son is three months old." },
            { en: "daughter", uz: "qiz (farzand)", ex: "Their daughter is clever." },
            { en: "wife", uz: "xotin, rafiqa", ex: "This is my wife." },
            { en: "husband", uz: "er", ex: "Her husband is a driver." }
          ],
          grammar: {
            title: "Egalik olmoshlari: `my, your, his, her, our, their`",
            text: "Narsa yoki odam kimga tegishliligini ko'rsatish uchun otdan oldin egalik olmoshi qo'yiladi:\n\n`I` → `my` (mening)\n`you` → `your` (sening, sizning)\n`he` → `his` (uning — erkak)\n`she` → `her` (uning — ayol)\n`it` → `its` (uning — narsa, hayvon)\n`we` → `our` (bizning)\n`they` → `their` (ularning)\n\nO'zbek tilidan farqi: ingliz tilida \"uning\" ikki xil — erkak uchun `his`, ayol uchun `her`.",
            examples: [
              ["This is my brother.", "Bu mening akam."],
              ["Her name is Malika.", "Uning (ayol) ismi Malika."],
              ["His car is black.", "Uning (erkak) mashinasi qora."],
              ["Our family is big.", "Bizning oilamiz katta."]
            ]
          },
          questions: [
            { q: "Ali is my friend. ___ father is a teacher.", o: ["Her", "His", "Its", "Their"], a: 1 },
            { q: "Nodira is a doctor. ___ sister is a student.", o: ["His", "Her", "My", "Our"], a: 1 },
            { q: "We have a cat. ___ cat is white.", o: ["Our", "We", "Us", "Their"], a: 0 },
            { q: "They are my neighbours. ___ house is big.", o: ["There", "They", "Their", "Them"], a: 2 },
            { uz: 1, q: "\"O'g'il\" inglizcha:", o: ["sun", "son", "daughter", "sister"], a: 1 },
            { q: "I → ___", o: ["me", "mine", "my", "I'm"], a: 2 }
          ]
        },
        {
          id: "s5",
          title: "Kunlar va vaqt",
          video: "",
          words: [
            { en: "Monday", uz: "dushanba", ex: "I work on Monday." },
            { en: "Friday", uz: "juma", ex: "See you on Friday." },
            { en: "Sunday", uz: "yakshanba", ex: "Sunday is a day off." },
            { en: "today", uz: "bugun", ex: "Today is Tuesday." },
            { en: "tomorrow", uz: "ertaga", ex: "Call me tomorrow." },
            { en: "morning", uz: "ertalab", ex: "Good morning!" },
            { en: "evening", uz: "kechqurun", ex: "I read in the evening." },
            { en: "o'clock", uz: "soat (aniq)", ex: "It's nine o'clock." }
          ],
          grammar: {
            title: "Vaqtni so'rash: `What time is it?`",
            text: "Vaqt so'ralganda: `What time is it?` — \"Soat necha?\"\n\nAniq soat: `It's` + son + `o'clock`. Masalan: `It's seven o'clock.`\n\nYarim: `It's half past seven.` (7:30)\n\nKunlar oldidan `on`, soatdan oldin `at`, kun qismlaridan oldin `in the` ishlatiladi:\n`on Monday`, `at 8 o'clock`, `in the morning`.\n\nHafta kunlari doim katta harf bilan yoziladi: `Monday`, `Friday`.",
            examples: [
              ["What time is it?", "Soat necha?"],
              ["It's ten o'clock.", "Soat o'n."],
              ["I go to work at 8.", "Ishga soat 8 da boraman."],
              ["We rest on Sunday.", "Yakshanba kuni dam olamiz."]
            ]
          },
          questions: [
            { uz: 1, q: "\"Soat necha?\" =", o: ["What time is it?", "How time is it?", "What hour it is?", "When time?"], a: 0 },
            { q: "I go to school ___ Monday.", o: ["in", "at", "on", "to"], a: 2 },
            { q: "The lesson starts ___ 9 o'clock.", o: ["on", "at", "in", "by"], a: 1 },
            { q: "I read ___ the evening.", o: ["at", "on", "in", "to"], a: 2 },
            { q: "7:30 =", o: ["half past seven", "half seven past", "seven half", "half to seven"], a: 0 },
            { uz: 1, q: "\"Ertaga\" =", o: ["today", "yesterday", "tomorrow", "morning"], a: 2 }
          ]
        },
        {
          id: "s6",
          title: "Ovqat va ichimliklar",
          video: "",
          words: [
            { en: "bread", uz: "non", ex: "Fresh bread is tasty." },
            { en: "water", uz: "suv", ex: "Drink more water." },
            { en: "tea", uz: "choy", ex: "I like green tea." },
            { en: "meat", uz: "go'sht", ex: "Plov has meat in it." },
            { en: "rice", uz: "guruch", ex: "Rice is cheap." },
            { en: "milk", uz: "sut", ex: "Children drink milk." },
            { en: "sugar", uz: "shakar", ex: "No sugar, please." },
            { en: "hungry", uz: "och (qorni)", ex: "I'm hungry." }
          ],
          grammar: {
            title: "`I like` va `I don't like`",
            text: "Nimani yoqtirishni aytish: `I like` + narsa. Masalan: `I like tea.`\n\nYoqtirmaslik: `I don't like` + narsa. `don't` = `do not`. Masalan: `I don't like milk.`\n\nSavol: `Do you like` + narsa + `?` Javob: `Yes, I do.` yoki `No, I don't.`\n\nIstak bildirish uchun muloyim shakl: `I would like` = `I'd like` — \"... istardim\". Masalan: `I'd like some water, please.`",
            examples: [
              ["I like plov.", "Men palovni yaxshi ko'raman."],
              ["I don't like coffee.", "Men qahvani yoqtirmayman."],
              ["Do you like tea? — Yes, I do.", "Choy yoqadimi? — Ha."],
              ["I'd like some bread, please.", "Iltimos, ozgina non bersangiz."]
            ]
          },
          questions: [
            { q: "`I ___ like milk.` (yoqtirmayman)", o: ["not", "don't", "doesn't", "no"], a: 1 },
            { q: "___ you like tea?", o: ["Are", "Is", "Do", "Does"], a: 2 },
            { q: "Do you like rice? — Yes, I ___.", o: ["like", "am", "do", "does"], a: 2 },
            { q: "Muloyim istak: `I'd like water` dagi `I'd` =", o: ["I did", "I would", "I do", "I had"], a: 1 },
            { uz: 1, q: "\"Non\" =", o: ["bread", "bed", "brad", "meat"], a: 0 },
            { uz: 1, q: "\"Men ochman\" =", o: ["I'm hungry.", "I'm angry.", "I hungry.", "I have hungry."], a: 0 }
          ]
        }
      ]
    },
    {
      id: "beginner",
      title: "Beginner",
      desc: "Asosiy grammatika: `to be`, olmoshlar, `there is`, `present simple`, `can`",
      units: [
        {
          id: "b1",
          title: "`To be: am / is / are`",
          video: "",
          words: [
            { en: "happy", uz: "xursand", ex: "I am happy today." },
            { en: "tired", uz: "charchagan", ex: "She is tired." },
            { en: "busy", uz: "band", ex: "Are you busy?" },
            { en: "ready", uz: "tayyor", ex: "We are ready." },
            { en: "late", uz: "kech qolgan", ex: "Sorry, I'm late." },
            { en: "hot", uz: "issiq", ex: "It is hot in summer." },
            { en: "cold", uz: "sovuq", ex: "The water is cold." },
            { en: "free", uz: "bo'sh, tekin", ex: "Are you free tonight?" }
          ],
          grammar: {
            title: "`to be` fe'li: am / is / are",
            text: "`to be` — \"bo'lmoq\" fe'li. O'zbek tilida ko'pincha tushib qoladi (\"Men talabaman\"), ingliz tilida esa doim aytiladi.\n\n`I` → `am`\n`he / she / it` → `is`\n`you / we / they` → `are`\n\nInkor: fe'ldan keyin `not`: `I am not`, `he is not` (`isn't`), `they are not` (`aren't`).\n\nSavol: fe'l oldinga chiqadi: `Are you busy?` `Is she a doctor?`\n\nQisqa javob: `Yes, I am.` / `No, she isn't.`",
            examples: [
              ["I am tired.", "Men charchadim."],
              ["She isn't at home.", "U uyda emas."],
              ["Are they ready? — Yes, they are.", "Ular tayyormi? — Ha."],
              ["It's cold today.", "Bugun sovuq."]
            ]
          },
          questions: [
            { q: "They ___ my friends.", o: ["is", "am", "are", "be"], a: 2 },
            { q: "My father ___ busy.", o: ["are", "is", "am", "be"], a: 1 },
            { q: "___ you ready?", o: ["Is", "Am", "Are", "Do"], a: 2 },
            { q: "She ___ not late.", o: ["are", "is", "am", "do"], a: 1 },
            { q: "Is it hot? — No, it ___.", o: ["isn't", "aren't", "not", "doesn't"], a: 0 },
            { q: "We ___ happy.", o: ["is", "are", "am", "be"], a: 1 }
          ]
        },
        {
          id: "b2",
          title: "Olmoshlar va `this / that / these / those`",
          video: "",
          words: [
            { en: "this", uz: "bu (yaqin, bitta)", ex: "This is my phone." },
            { en: "that", uz: "u (uzoq, bitta)", ex: "That is his house." },
            { en: "these", uz: "bular (yaqin, ko'p)", ex: "These are my keys." },
            { en: "those", uz: "ular (uzoq, ko'p)", ex: "Those are mountains." },
            { en: "phone", uz: "telefon", ex: "Where is my phone?" },
            { en: "key", uz: "kalit", ex: "I can't find the key." },
            { en: "bag", uz: "sumka", ex: "This bag is heavy." },
            { en: "chair", uz: "stul", ex: "Take that chair." }
          ],
          grammar: {
            title: "Ko'rsatish olmoshlari",
            text: "Yaqin va uzoqni, birlik va ko'plikni ajratish kerak:\n\nYaqin + bitta → `this` (`this book`)\nYaqin + ko'p → `these` (`these books`)\nUzoq + bitta → `that` (`that car`)\nUzoq + ko'p → `those` (`those cars`)\n\n`this / that` dan keyin `is`, `these / those` dan keyin `are` keladi: `This is...`, `These are...`\n\nKishilik olmoshlari: `I, you, he, she, it, we, they`. Narsa va hayvonlar uchun `it` ishlatiladi.",
            examples: [
              ["This is my bag.", "Bu mening sumkam."],
              ["These are my children.", "Bular mening bolalarim."],
              ["Is that your car?", "Anavi sizning mashinangizmi?"],
              ["Those houses are old.", "Anavi uylar eski."]
            ]
          },
          questions: [
            { q: "`___ are my keys.` (qo'limda, ko'p)", o: ["This", "That", "These", "Those"], a: 2 },
            { q: "`___ is my phone.` (qo'limda, bitta)", o: ["This", "These", "Those", "They"], a: 0 },
            { q: "`Look at ___ mountains!` (uzoqda)", o: ["this", "that", "these", "those"], a: 3 },
            { q: "These ___ new chairs.", o: ["is", "are", "am", "be"], a: 1 },
            { q: "The dog is small. ___ is cute.", o: ["He", "It", "She", "They"], a: 1 },
            { q: "That ___ his house.", o: ["are", "is", "am", "be"], a: 1 }
          ]
        },
        {
          id: "b3",
          title: "Ko'plik va `there is / there are`",
          video: "",
          words: [
            { en: "room", uz: "xona", ex: "There are three rooms." },
            { en: "table", uz: "stol", ex: "There is a table here." },
            { en: "window", uz: "deraza", ex: "Open the window." },
            { en: "child / children", uz: "bola / bolalar", ex: "There are two children." },
            { en: "man / men", uz: "erkak / erkaklar", ex: "Two men are here." },
            { en: "woman / women", uz: "ayol / ayollar", ex: "The women are teachers." },
            { en: "box / boxes", uz: "quti / qutilar", ex: "Put the boxes there." },
            { en: "shop", uz: "do'kon", ex: "There is a shop near my house." }
          ],
          grammar: {
            title: "Ko'plik va `there is / there are`",
            text: "Ko'plik odatda `-s` qo'shib yasaladi: `book → books`.\n`s, x, sh, ch` bilan tugasa `-es`: `box → boxes`, `bus → buses`.\nNoto'g'ri shakllar yodlanadi: `man → men`, `woman → women`, `child → children`, `person → people`.\n\nBiror joyda nimadir borligini aytish:\n`There is` + bitta narsa: `There is a shop near here.`\n`There are` + ko'p narsa: `There are two rooms.`\n\nSavol: `Is there a bank?` `Are there any shops?`\nInkor: `There isn't...` / `There aren't any...`",
            examples: [
              ["There is a table in the room.", "Xonada stol bor."],
              ["There are three children.", "Uchta bola bor."],
              ["Is there a pharmacy near here?", "Yaqin atrofda dorixona bormi?"],
              ["There aren't any boxes.", "Hech qanday quti yo'q."]
            ]
          },
          questions: [
            { q: "box → ?", o: ["boxs", "boxes", "boxies", "box"], a: 1 },
            { q: "child → ?", o: ["childs", "childes", "children", "childrens"], a: 2 },
            { q: "There ___ a shop near my house.", o: ["is", "are", "am", "be"], a: 0 },
            { q: "There ___ two windows.", o: ["is", "are", "has", "have"], a: 1 },
            { q: "___ there a bank here?", o: ["Are", "Is", "Do", "Has"], a: 1 },
            { q: "woman → ?", o: ["womans", "womens", "women", "woman"], a: 2 }
          ]
        },
        {
          id: "b4",
          title: "`Present Simple`: kundalik ishlar",
          video: "",
          words: [
            { en: "work", uz: "ishlamoq", ex: "I work in an office." },
            { en: "live", uz: "yashamoq", ex: "We live in Bekabad." },
            { en: "go", uz: "bormoq", ex: "She goes to school." },
            { en: "get up", uz: "turmoq (uyqudan)", ex: "I get up at six." },
            { en: "always", uz: "doim", ex: "He always drinks tea." },
            { en: "usually", uz: "odatda", ex: "I usually walk to work." },
            { en: "never", uz: "hech qachon", ex: "She never eats meat." },
            { en: "every day", uz: "har kuni", ex: "I learn 5 words every day." }
          ],
          grammar: {
            title: "`Present Simple` (oddiy hozirgi zamon)",
            text: "Doimiy, odatiy ishlar uchun ishlatiladi: \"men har kuni ishlayman\", \"u Toshkentda yashaydi\".\n\n`I / you / we / they` + fe'l: `I work.` `They live in Tashkent.`\n`he / she / it` + fe'l + `-s`: `He works.` `She lives here.`\n\n`-es` qo'shiladi: `go → goes`, `do → does`, `watch → watches`.\nUndosh + `y` → `-ies`: `study → studies`.\n`have` → `has`.\n\nTakrorlanish so'zlari (`always, usually, often, never`) fe'ldan oldin turadi: `I always get up early.`",
            examples: [
              ["I work every day.", "Men har kuni ishlayman."],
              ["She lives in Bekabad.", "U Bekobodda yashaydi."],
              ["He watches TV in the evening.", "U kechqurun televizor ko'radi."],
              ["We never drink coffee.", "Biz hech qachon qahva ichmaymiz."]
            ]
          },
          questions: [
            { q: "She ___ in a bank.", o: ["work", "works", "working", "is work"], a: 1 },
            { q: "They ___ in Tashkent.", o: ["lives", "live", "living", "is live"], a: 1 },
            { q: "He ___ to school by bus.", o: ["go", "gos", "goes", "going"], a: 2 },
            { q: "My brother ___ English every day.", o: ["study", "studys", "studies", "studyes"], a: 2 },
            { uz: 1, q: "To'g'ri tartib:", o: ["I get always up early.", "I always get up early.", "Always I get up early.", "I get up early always."], a: 1 },
            { q: "She ___ two children.", o: ["have", "has", "haves", "is have"], a: 1 }
          ]
        },
        {
          id: "b5",
          title: "`Present Simple`: inkor va savol (`do / does`)",
          video: "",
          words: [
            { en: "speak", uz: "gapirmoq", ex: "Do you speak English?" },
            { en: "understand", uz: "tushunmoq", ex: "I don't understand." },
            { en: "know", uz: "bilmoq", ex: "Does he know the answer?" },
            { en: "want", uz: "xohlamoq", ex: "She doesn't want tea." },
            { en: "need", uz: "kerak bo'lmoq", ex: "I need help." },
            { en: "drive", uz: "mashina haydamoq", ex: "Does your wife drive?" },
            { en: "often", uz: "tez-tez", ex: "Do you often read?" },
            { en: "sometimes", uz: "ba'zan", ex: "I sometimes cook." }
          ],
          grammar: {
            title: "`do / does` bilan inkor va savol",
            text: "Inkor:\n`I / you / we / they` + `don't` + fe'l: `I don't understand.`\n`he / she / it` + `doesn't` + fe'l: `He doesn't speak Russian.`\nDiqqat: `doesn't` dan keyin fe'lga `-s` qo'shilmaydi! (`He doesn't works` — xato)\n\nSavol:\n`Do` + `I / you / we / they` + fe'l: `Do you speak English?`\n`Does` + `he / she / it` + fe'l: `Does she drive?`\n\nQisqa javob: `Yes, I do. / No, I don't.` `Yes, she does. / No, she doesn't.`\n\nSavol so'zi bilan: `Where do you live?` `What does he do?`",
            examples: [
              ["Do you speak English? — A little.", "Inglizcha gapirasizmi? — Ozgina."],
              ["I don't understand.", "Tushunmayapman."],
              ["Does he know you? — No, he doesn't.", "U sizni taniydimi? — Yo'q."],
              ["Where do you work?", "Qayerda ishlaysiz?"]
            ]
          },
          questions: [
            { q: "___ you speak English?", o: ["Does", "Do", "Are", "Is"], a: 1 },
            { q: "She ___ like coffee.", o: ["don't", "doesn't", "not", "isn't"], a: 1 },
            { q: "He doesn't ___ a car.", o: ["drives", "drive", "driving", "drove"], a: 1 },
            { q: "Does she know you? — Yes, she ___.", o: ["do", "does", "is", "know"], a: 1 },
            { q: "Where ___ your brother live?", o: ["do", "does", "is", "are"], a: 1 },
            { q: "I ___ understand this word.", o: ["doesn't", "not", "don't", "am not"], a: 2 }
          ]
        },
        {
          id: "b6",
          title: "`can / can't`: qobiliyat va iltimos",
          video: "",
          words: [
            { en: "swim", uz: "suzmoq", ex: "I can swim." },
            { en: "cook", uz: "ovqat pishirmoq", ex: "He can cook plov." },
            { en: "help", uz: "yordam bermoq", ex: "Can you help me?" },
            { en: "open", uz: "ochmoq", ex: "Can I open the window?" },
            { en: "sing", uz: "qo'shiq aytmoq", ex: "She can sing well." },
            { en: "repeat", uz: "takrorlamoq", ex: "Can you repeat, please?" },
            { en: "well", uz: "yaxshi (ravish)", ex: "He speaks English well." },
            { en: "a little", uz: "ozgina", ex: "I can speak a little English." }
          ],
          grammar: {
            title: "`can / can't`",
            text: "`can` — \"... a olmoq\" (qobiliyat, imkoniyat). Hamma shaxslar uchun bir xil, `-s` qo'shilmaydi:\n`I can swim.` `She can cook.` (`She cans` — xato)\n\n`can` dan keyin fe'l `to` siz keladi: `I can speak` (`I can to speak` — xato).\n\nInkor: `cannot` = `can't`: `I can't drive.`\n\nSavol: `Can you help me?` Javob: `Yes, I can. / No, I can't.`\n\nMuloyim iltimos va ruxsat so'rashda ham ishlatiladi: `Can I come in?` — \"Kirsam maylimi?\"",
            examples: [
              ["I can speak a little English.", "Men ozgina inglizcha gapira olaman."],
              ["She can't swim.", "U suza olmaydi."],
              ["Can you repeat, please?", "Iltimos, takrorlay olasizmi?"],
              ["Can I open the window?", "Derazani ochsam maylimi?"]
            ]
          },
          questions: [
            { q: "She ___ sing very well.", o: ["cans", "can", "can to", "is can"], a: 1 },
            { q: "I can ___ English.", o: ["to speak", "speaks", "speak", "speaking"], a: 2 },
            { q: "___ you help me?", o: ["Do", "Can", "Are", "Does"], a: 1 },
            { q: "Can he drive? — No, he ___.", o: ["doesn't", "isn't", "can't", "not"], a: 2 },
            { uz: 1, q: "\"Kirsam maylimi?\" =", o: ["Can I come in?", "Do I come in?", "Am I come in?", "I can come in?"], a: 0 },
            { q: "`cannot` ning qisqa shakli:", o: ["cann't", "can't", "cant'", "ca'nt"], a: 1 }
          ]
        }
      ]
    }
  ]
};

// Daraja aniqlash testi: 12 savol. 9 va undan ko'p to'g'ri — Beginner'dan boshlanadi.
export const PLACEMENT = [
  { q: "My name ___ Aziz.", o: ["am", "is", "are", "be"], a: 1 },
  { q: "___ apple", o: ["a", "an", "—", "two"], a: 1 },
  { q: "How old ___ you?", o: ["is", "am", "are", "do"], a: 2 },
  { q: "This is Lola. ___ brother is a doctor.", o: ["His", "Her", "Its", "Our"], a: 1 },
  { q: "I go to work ___ 8 o'clock.", o: ["on", "in", "at", "to"], a: 2 },
  { q: "There ___ three rooms in my flat.", o: ["is", "are", "be", "has"], a: 1 },
  { q: "`___ are my keys.` (qo'limda)", o: ["This", "That", "These", "Those"], a: 2 },
  { q: "She ___ in a hospital.", o: ["work", "works", "working", "is work"], a: 1 },
  { q: "___ he speak English?", o: ["Do", "Does", "Is", "Are"], a: 1 },
  { q: "They ___ like coffee.", o: ["doesn't", "don't", "isn't", "not"], a: 1 },
  { q: "I can ___ well.", o: ["to swim", "swims", "swim", "swimming"], a: 2 },
  { q: "child → ?", o: ["childs", "children", "childrens", "childes"], a: 1 }
];
