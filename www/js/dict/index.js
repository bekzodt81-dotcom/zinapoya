// Zinapoya lug'ati: ~3000 eng kerakli so'z, darajalarga bo'lingan.
import A1 from "./a1.js";
import A2 from "./a2.js";
import B1 from "./b1.js";
import B2 from "./b2.js";
function parse(txt, lv, seen, out) {
  txt.split("\n").forEach(line => {
    const i = line.indexOf("|"); if (i < 1) return;
    const en = line.slice(0, i).trim(), uz = line.slice(i + 1).trim(), k = en.toLowerCase();
    if (!en || !uz || seen.has(k)) return;
    seen.add(k); out.push({ en, uz, lv });
  });
}
let CACHE = null;
export function dictionary() {
  if (CACHE) return CACHE;
  const seen = new Set(), out = [];
  parse(A1, "A1", seen, out); parse(A2, "A2", seen, out); parse(B1, "B1", seen, out); parse(B2, "B2", seen, out);
  return (CACHE = out);
}
