// Ilovada talaffuz qilinadigan barcha inglizcha matnlar ro'yxati (build/gen_audio.py uchun)
import { createHash } from "node:crypto";
import { DEFAULT_CONTENT, lineVoices } from "../www/js/content.js";
import { dictionary } from "../www/js/dict/index.js";
import { extraTexts, storyTexts } from "../www/js/features.js";
const LETTERS = { A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "gee", H: "aitch", I: "eye", J: "jay", K: "kay", L: "ell", M: "em",
  N: "en", O: "oh", P: "pee", Q: "cue", R: "ar", S: "ess", T: "tee", U: "you", V: "vee", W: "double you", X: "ex", Y: "why", Z: "zee" };
const norm = s => String(s || "").trim().replace(/\s+/g, " ");
const out = new Map();
const add = (text, v = "f") => {
  const t = norm(text); if (!t || !/[A-Za-z0-9]/.test(t)) return;
  const k = createHash("sha1").update(v + "|" + t, "utf8").digest("hex").slice(0, 12);
  const say = LETTERS[t] || (/^[A-Z] [a-z]$/.test(t) && LETTERS[t[0]]) || t;
  if (!out.has(k)) out.set(k, { k, v, t, say });
};
for (const lv of DEFAULT_CONTENT.levels) for (const u of lv.units) {
  u.words.forEach(w => { add(w.en); add(w.ex); });
  u.grammar.examples.forEach(e => add(e[0]));
  const vs = lineVoices(u.dialog);
  u.dialog.forEach((d, i) => { add(d.en); if (vs[i] !== "f") add(d.en, vs[i]); });
  u.order.forEach(o => { add(o.en); o.en.split(/\s+/).forEach(w => add(w)); });
  u.fill.forEach(f => add(f.s.replace("___", String(f.a).split("/")[0]).replace(/\(.*?\)/g, "")));
}
dictionary().forEach(w => add(w.en));
extraTexts().forEach(x => add(x));
storyTexts().forEach(([t, v]) => { add(t); if (v !== "f") add(t, v); });
add("Hello! Welcome to Zinapoya.");
process.stdout.write(JSON.stringify([...out.values()]));
