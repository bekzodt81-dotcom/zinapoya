// Zinapoya — dars mazmuni: A0 (Starter) dan C1 (Advanced) gacha.
// Har bir daraja alohida faylda (levels/*.js) ixcham formatda yozilgan, bu yerda ilova formatiga o'giriladi.
// Admin paneldan o'zgartirilgan mazmun Firebase'da saqlanadi va shu fayl o'rnini bosadi.
import A0 from "./levels/a0.js";
import A1 from "./levels/a1.js";
import A2 from "./levels/a2.js";
import B1 from "./levels/b1.js";
import B2 from "./levels/b2.js";
import C1 from "./levels/c1.js";

export const SCHEMA = 2;

function unit(u) {
  const g = u.g || {};
  return {
    id: u.id, title: u.t, goal: u.goal || "", video: u.video || "", vq: u.vq || "",
    words: (u.w || []).map(([en, uz, em, ex]) => ({ en, uz, em: em || "", ex: ex || "" })),
    grammar: { title: g.t || "", text: g.x || "", table: g.tb || [], examples: g.e || [] },
    dialog: (u.d || []).map(([s, en, uz]) => ({ s, en, uz })),
    questions: (u.q || []).map(([q, o, a]) => {
      const uz = q.startsWith("~");
      return { q: uz ? q.slice(1) : q, o: o.split("|"), a, ...(uz ? { uz: 1 } : {}) };
    }),
    order: (u.o || []).map(([en, uz]) => ({ en, uz })),
    fill: (u.f || []).map(([s, a, uz]) => ({ s, a, uz }))
  };
}
function level(L) {
  return { id: L.id, code: L.code, title: L.title, name: L.name, color: L.color, desc: L.desc, units: L.units.map(unit) };
}

// rev — o'quv dasturi tahriri: yangi darslar qo'shilganda oshiriladi
export const DEFAULT_CONTENT = { schema: SCHEMA, rev: 3, version: 1, levels: [A0, A1, A2, B1, B2, C1].map(level) };

// Daraja testi: har darajadan 4 ta savol (lv — daraja id). 3/4 va undan ko'p — daraja "o'zlashtirilgan".
export const PLACEMENT = [
  { lv: "a0", q: "`A, B, C, ___`", o: ["E", "D", "F", "G"], a: 1, uz: 1 },
  { lv: "a0", q: "\"Salom\" inglizcha qanday?", o: ["Goodbye", "Hello", "Thanks", "Sorry"], a: 1, uz: 1 },
  { lv: "a0", q: "`seven` — bu qaysi son?", o: ["6", "7", "8", "17"], a: 1, uz: 1 },
  { lv: "a0", q: "___ apple", o: ["a", "an", "the two", "—"], a: 1 },
  { lv: "a1", q: "She ___ a doctor.", o: ["am", "is", "are", "be"], a: 1 },
  { lv: "a1", q: "He ___ football every Sunday.", o: ["play", "plays", "playing", "is play"], a: 1 },
  { lv: "a1", q: "___ you like tea?", o: ["Are", "Does", "Do", "Is"], a: 2 },
  { lv: "a1", q: "Look! The children ___ in the garden.", o: ["play", "plays", "are playing", "played"], a: 2 },
  { lv: "a2", q: "I ___ to Samarkand last summer.", o: ["go", "went", "gone", "goes"], a: 1 },
  { lv: "a2", q: "My brother is ___ than me.", o: ["tall", "taller", "tallest", "more tall"], a: 1 },
  { lv: "a2", q: "Have you ___ been to London?", o: ["ever", "yet", "already", "since"], a: 0 },
  { lv: "a2", q: "You ___ smoke here. It's forbidden.", o: ["mustn't", "don't have to", "shouldn't to", "can"], a: 0 },
  { lv: "b1", q: "I have lived here ___ 2015.", o: ["for", "since", "from", "during"], a: 1 },
  { lv: "b1", q: "If I ___ rich, I would travel the world.", o: ["am", "were", "will be", "had"], a: 1 },
  { lv: "b1", q: "This bridge ___ in 1990.", o: ["built", "was built", "has built", "is building"], a: 1 },
  { lv: "b1", q: "She told me that she ___ tired.", o: ["is", "was", "be", "will"], a: 1 },
  { lv: "b2", q: "By the time we arrived, the film ___.", o: ["started", "has started", "had started", "starts"], a: 2 },
  { lv: "b2", q: "If I had studied, I ___ the exam.", o: ["would pass", "would have passed", "will pass", "passed"], a: 1 },
  { lv: "b2", q: "He ___ be at home — his car isn't here.", o: ["must", "can't", "should", "has to"], a: 1 },
  { lv: "b2", q: "I wish I ___ more free time.", o: ["have", "had", "will have", "having"], a: 1 },
  { lv: "c1", q: "Never ___ such a beautiful sunset.", o: ["I have seen", "have I seen", "I saw", "did I saw"], a: 1 },
  { lv: "c1", q: "The doctor recommended that he ___ in bed.", o: ["stays", "stay", "stayed", "staying"], a: 1 },
  { lv: "c1", q: "___ you need any help, please call me.", o: ["Had", "Should", "Were", "Would"], a: 1 },
  { lv: "c1", q: "The crisis ___ from poor management.", o: ["resulted", "stemmed", "led", "caused"], a: 1 }
];

// Suhbatdagi har bir gap uchun ovoz: "f" — ayol, "m" — erkak (oldindan yozilgan ovozlar shu bo'yicha tanlanadi)
const MALE = new Set(["Ali", "Aziz", "Bekzod", "Vali", "Sardor", "Nodir", "Jasur", "Anvar", "Bobur", "Dilshod", "Kamol", "Murod", "Son", "Dad", "Man", "Grandson", "Grandpa", "Husband", "Father", "Brother", "Boy", "Mr"]);
const FEMALE = new Set(["Lola", "Kamola", "Mother", "Dilnoza", "Mom", "Dina", "Malika", "Woman", "Daughter", "Nodira", "Nilufar", "Wife", "Zarina", "Madina", "Sister", "Girl", "Grandma", "Mrs"]);
export function lineVoices(dialog) {
  const sp = [...new Set((dialog || []).map(d => d.s))], g = {};
  sp.forEach(s => { if (MALE.has(s)) g[s] = "m"; else if (FEMALE.has(s)) g[s] = "f"; });
  sp.forEach((s, i) => {
    if (g[s]) return;
    const taken = Object.values(g);
    g[s] = ["f", "m"].find(v => !taken.includes(v)) || (i % 2 ? "m" : "f");
  });
  return (dialog || []).map(d => g[d.s]);
}
