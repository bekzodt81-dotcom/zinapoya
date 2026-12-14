// Darajaga mos kino, serial, podkast va YouTube kanallar tavsiyalari.
// Havolalar rasmiy sahifalar yoki YouTube qidiruvi (doim ishlaydi).
const yt = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
export const MEDIA = [
  // ---------- A0–A1 ----------
  { lv: "A0", t: "Peppa Pig", k: "serial", e: "🐷", d: "Juda sodda gaplar, aniq britancha talaffuz. Har bir qism 5 daqiqa — eng yaxshi boshlanish.", u: yt("Peppa Pig full episodes English") },
  { lv: "A0", t: "Super Simple Songs", k: "kanal", e: "🎵", d: "Alifbo, sonlar, ranglar haqida qo'shiqlar. Bolalar uchun, lekin kattalarga ham juda foydali.", u: yt("Super Simple Songs alphabet numbers colors") },
  { lv: "A0", t: "Bluey", k: "serial", e: "🐶", d: "Oilaviy kundalik hayot haqidagi multserial. Oddiy so'zlar, tabiiy dialoglar.", u: yt("Bluey full episodes") },
  { lv: "A1", t: "Extra English", k: "serial", e: "📺", d: "Ingliz tilini o'rganuvchilar uchun maxsus sitkom. Sekin nutq, kulgili vaziyatlar.", u: yt("Extra English episode 1") },
  { lv: "A1", t: "Easy English (Easy Languages)", k: "kanal", e: "🎤", d: "Ko'chada oddiy odamlar bilan suhbatlar, ikki tilli subtitr bilan.", u: yt("Easy English street interviews") },
  { lv: "A1", t: "Learn English with Bob the Canadian", k: "kanal", e: "🍁", d: "Sekin va aniq gapiradigan o'qituvchi. Kundalik mavzular, oddiy so'zlar.", u: yt("Bob the Canadian English lesson beginner") },
  { lv: "A1", t: "Toy Story", k: "kino", e: "🤠", d: "Tushunarli dialoglar va mashhur iboralar. Avval o'zbekcha, keyin inglizcha subtitr bilan ko'ring.", u: yt("Toy Story clip English") },
  { lv: "A1", t: "Finding Nemo", k: "kino", e: "🐠", d: "Sodda til, aniq hissiy vaziyatlar — so'zlarni kontekstdan tushunish oson.", u: yt("Finding Nemo clip English") },
  { lv: "A1", t: "ESL Podcast / Daily Easy English", k: "podkast", e: "🎧", d: "Har kuni 5–10 daqiqa sekin inglizcha. Yo'lda tinglash uchun ideal.", u: yt("daily easy English podcast beginner") },
  // ---------- A2 ----------
  { lv: "A2", t: "BBC Learning English — 6 Minute English", k: "podkast", e: "🎙️", d: "6 daqiqalik suhbatlar: qiziqarli mavzu, 6 ta yangi so'z va matn.", u: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english" },
  { lv: "A2", t: "English with Lucy", k: "kanal", e: "👩‍🏫", d: "Grammatika, lug'at va britancha talaffuz bo'yicha aniq darslar.", u: yt("English with Lucy beginner lesson") },
  { lv: "A2", t: "mmmEnglish", k: "kanal", e: "💬", d: "Kundalik iboralar va talaffuzni yaxshilash bo'yicha amaliy darslar.", u: yt("mmmEnglish speaking lesson") },
  { lv: "A2", t: "Paddington", k: "kino", e: "🧸", d: "Mehribon ayiqcha haqida oilaviy kino. Aniq britancha nutq.", u: yt("Paddington movie clip") },
  { lv: "A2", t: "The Lion King", k: "kino", e: "🦁", d: "Mashhur syujet — voqeani bilganingiz uchun inglizchasini tushunish oson.", u: yt("The Lion King clip English") },
  { lv: "A2", t: "Muzzy in Gondoland", k: "serial", e: "👾", d: "Klassik BBC til o'rganish multfilmi. Har bir ibora qayta-qayta takrorlanadi.", u: yt("Muzzy in Gondoland English") },
  // ---------- B1 ----------
  { lv: "B1", t: "Friends", k: "serial", e: "☕", d: "Kundalik amerikacha nutq, hazil va iboralar. Inglizcha subtitr bilan ko'ring.", u: yt("Friends best scenes English subtitles") },
  { lv: "B1", t: "Learn English with TV Series", k: "kanal", e: "🎬", d: "Mashhur film va seriallar sahnalari orqali til o'rgatadi.", u: yt("Learn English with TV Series") },
  { lv: "B1", t: "BBC — The English We Speak", k: "podkast", e: "🗣️", d: "Har qismda bitta zamonaviy ibora yoki slang, 3 daqiqada.", u: "https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak" },
  { lv: "B1", t: "Harry Potter", k: "kino", e: "⚡", d: "Britancha talaffuz, sehrli olam. Kitobni ham parallel o'qish tavsiya etiladi.", u: yt("Harry Potter scenes English") },
  { lv: "B1", t: "Forrest Gump", k: "kino", e: "🏃", d: "Sekin va tushunarli hikoya qilish uslubi, mashhur iboralar.", u: yt("Forrest Gump famous scenes") },
  { lv: "B1", t: "Speak English With Vanessa", k: "kanal", e: "🌸", d: "Tabiiy amerikacha nutq, suhbat ko'nikmalari va tinglash mashqlari.", u: yt("Speak English With Vanessa") },
  { lv: "B1", t: "Luke's English Podcast", k: "podkast", e: "🎧", d: "Britaniyalik o'qituvchining qiziqarli va uzun suhbatlari — tinglashni chuqurlashtiradi.", u: "https://teacherluke.co.uk/" },
  { lv: "B1", t: "Modern Family", k: "serial", e: "🏡", d: "Oilaviy komediya: kundalik vaziyatlar, zamonaviy nutq.", u: yt("Modern Family best scenes") },
  // ---------- B2 ----------
  { lv: "B2", t: "TED Talks", k: "kanal", e: "💡", d: "Dunyo mutaxassislarining qisqa ma'ruzalari, subtitr va transkript bilan.", u: "https://www.ted.com/talks" },
  { lv: "B2", t: "Sherlock", k: "serial", e: "🔍", d: "Tez va boy britancha nutq. Avval subtitr bilan, keyin subtitrsiz ko'ring.", u: yt("Sherlock BBC best scenes") },
  { lv: "B2", t: "The Pursuit of Happyness", k: "kino", e: "💼", d: "Ilhomlantiruvchi hayotiy hikoya, ish va oila mavzusidagi lug'at.", u: yt("The Pursuit of Happyness scenes") },
  { lv: "B2", t: "All Ears English", k: "podkast", e: "👂", d: "Amerikacha muloqot, tabiiy iboralar va IELTS bo'yicha maslahatlar.", u: yt("All Ears English podcast") },
  { lv: "B2", t: "The Office (US)", k: "serial", e: "🗂️", d: "Ofis hayoti haqida komediya: ish joyidagi til, hazil, kinoya.", u: yt("The Office best scenes") },
  { lv: "B2", t: "Oxford Online English", k: "kanal", e: "🎓", d: "IELTS va B2–C1 darajadagi grammatika, yozish va gapirish darslari.", u: yt("Oxford Online English lesson") },
  // ---------- C1–C2 ----------
  { lv: "C1", t: "The King's Speech", k: "kino", e: "👑", d: "Nutq, talaffuz va ishonch haqidagi tarixiy drama. Boy britancha til.", u: yt("The King's Speech scenes") },
  { lv: "C1", t: "The Crown", k: "serial", e: "🏰", d: "Rasmiy va yuqori registrdagi britancha nutq, tarixiy lug'at.", u: yt("The Crown series scenes") },
  { lv: "C1", t: "BBC Radio 4 — In Our Time", k: "podkast", e: "📻", d: "Tarix, fan va falsafa bo'yicha akademik muhokamalar.", u: "https://www.bbc.co.uk/programmes/b006qykl" },
  { lv: "C1", t: "The Economist / Vox", k: "kanal", e: "📰", d: "Iqtisod, siyosat va jamiyat bo'yicha tahliliy videolar — akademik lug'at.", u: yt("Vox explained") },
  { lv: "C1", t: "Suits", k: "serial", e: "⚖️", d: "Huquq va biznes olami: tez, ishontiruvchi nutq, muzokara tili.", u: yt("Suits best scenes") },
  { lv: "C2", t: "The Social Network", k: "kino", e: "💻", d: "Juda tez va murakkab dialoglar — eng yuqori darajadagi tinglash sinovi.", u: yt("The Social Network opening scene") },
  { lv: "C2", t: "Stuff You Should Know", k: "podkast", e: "🧠", d: "Har xil mavzularda tabiiy, tez amerikacha suhbat.", u: yt("Stuff You Should Know podcast") },
  { lv: "C2", t: "Lex Fridman / long interviews", k: "podkast", e: "🎙️", d: "Uzun, chuqur suhbatlar: fan, texnologiya, falsafa.", u: yt("Lex Fridman podcast") }
];
export const KINDS = { kino: "Kino", serial: "Serial", podkast: "Podkast", kanal: "YouTube kanal" };
export const TIPS = [
  "Avval o'zbekcha subtitr, keyin inglizcha subtitr, oxirida subtitrsiz ko'ring.",
  "Bitta sahnani 3 marta tinglang: 1) umumiy ma'no, 2) aniq so'zlar, 3) aktyor bilan birga takrorlash (shadowing).",
  "Yoqqan iborani yozib oling va Lug'atga qo'shing.",
  "Kuniga 15–20 daqiqa, lekin har kuni — bu hafta oxirida 3 soatdan samaraliroq."
];
