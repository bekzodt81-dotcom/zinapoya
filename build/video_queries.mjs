// Har bir dars uchun YouTube qidiruv so'rovlari (build/find_videos.py uchun).
// Darsda `vq` (inglizcha qidiruv) bo'lsa — o'sha, bo'lmasa quyidagi ro'yxat ishlatiladi.
import { DEFAULT_CONTENT } from "../www/js/content.js";
const VQ = {
  "a0-1": "English alphabet A to M pronunciation", "a0-2": "English alphabet N to Z spelling", "a0-3": "English phonics vowel sounds for beginners",
  "a0-4": "greetings and introductions English beginners my name is", "a0-5": "English numbers 0 to 20 pronunciation", "a0-6": "colors in English a an articles beginners",
  "a0-7": "classroom English phrases for beginners", "a0-8": "family members in English my your this is",
  "a1-1": "verb to be am is are English grammar", "a1-2": "this that these those English grammar", "a1-3": "there is there are English grammar",
  "a1-4": "have got has got English grammar", "a1-5": "present simple tense English grammar", "a1-6": "present simple negative and questions do does",
  "a1-7": "telling the time prepositions at on in English", "a1-8": "adverbs of frequency always usually never", "a1-9": "can can't ability English grammar",
  "a1-10": "prepositions of place in on under English", "a1-11": "some any countable uncountable nouns food", "a1-12": "asking for directions in English",
  "a1-13": "present continuous tense English grammar", "a1-14": "shopping English how much is it",
  "a2-1": "present simple vs present continuous", "a2-2": "past simple was were English grammar", "a2-3": "past simple regular verbs ed pronunciation",
  "a2-4": "past simple irregular verbs English", "a2-5": "past simple negatives and questions did didn't", "a2-6": "much many a lot of English grammar",
  "a2-7": "comparative and superlative adjectives", "a2-8": "be going to vs will future English", "a2-9": "travel and transport vocabulary English",
  "a2-10": "object pronouns and possessive pronouns English", "a2-11": "adverbs of manner quickly well hard", "a2-12": "should must have to English modal verbs",
  "a2-13": "health and body vocabulary at the doctor English", "a2-14": "present perfect ever never English grammar",
  "b1-1": "present perfect for since just already yet", "b1-2": "present perfect vs past simple", "b1-3": "past continuous tense English grammar",
  "b1-4": "used to English grammar", "b1-5": "first conditional English grammar", "b1-6": "second conditional English grammar if I were",
  "b1-7": "passive voice English grammar", "b1-8": "relative clauses who which that where", "b1-9": "gerunds and infinitives English grammar",
  "b1-10": "reported speech English grammar", "b1-11": "job interview English vocabulary career", "b1-12": "phrasal verbs for everyday English",
  "b1-13": "technology vocabulary English intermediate", "b1-14": "giving opinions agreeing disagreeing linking words English",
  "b2-1": "present perfect continuous English grammar", "b2-2": "past perfect narrative tenses English", "b2-3": "third conditional and mixed conditionals",
  "b2-4": "wish and if only English grammar", "b2-5": "modal verbs of deduction must might can't have", "b2-6": "have something done causative English",
  "b2-7": "linking words however although despite essay", "b2-8": "word formation prefixes suffixes English", "b2-9": "reporting verbs English advanced grammar",
  "b2-10": "collocations make do take have English", "b2-11": "how to write a formal email in English", "b2-12": "environment vocabulary English advanced",
  "c1-1": "inversion in English advanced grammar never have I", "c1-2": "cleft sentences English advanced grammar", "c1-3": "participle clauses English advanced grammar",
  "c1-4": "subjunctive and formal structures English advanced", "c1-5": "academic English hedging nominalisation", "c1-6": "common English idioms advanced",
  "c1-7": "formal vs informal English register synonyms", "c1-8": "cause and effect vocabulary advanced English", "c1-9": "English presentation phrases public speaking",
  "c1-10": "how to become fluent in English advanced learners"
};
const clean = s => String(s || "").replace(/`/g, "").replace(/[*_]/g, "").replace(/\s+/g, " ").trim();
const out = [];
for (const lv of DEFAULT_CONTENT.levels) for (const u of lv.units) {
  const en = u.vq || VQ[u.id] || clean(u.grammar.title || u.title) + " English lesson";
  const core = en.replace(/ English (lesson|grammar)| English$/i, "").replace(/ for beginners| advanced/gi, "");
  out.push({ id: u.id, level: lv.code, topic: core, en, uz: `${core} ingliz tili o'zbek tilida`, uz2: `${clean(u.title)} ingliz tili darsi` });
}
process.stdout.write(JSON.stringify(out));
