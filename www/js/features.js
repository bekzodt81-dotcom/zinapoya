// Zinapoya 3.0 — qo'shimcha o'quv bo'limlari: shadowing, yaqin tovushlar, fe'llar, o'yinlar,
// so'zlashgich, grammatika ma'lumotnomasi, xatolar, rasmli lug'at, topshiriqlar, nishonlar, sinov imtihoni.
import VERBS_TXT from "./data/verbs.js";
import PHRASES from "./data/phrases.js";
import { PAIRS, UZMISTAKES, PICDICT } from "./data/extra.js";
import { STORIES, PODCASTS } from "./data/stories.js";
import { lineVoices } from "./content.js";

let X = null; // app.js dan beriladigan yordamchilar
export function install(ctx) { X = ctx; Object.assign(X.ROUTES, ROUTES); Object.assign(X.ACT, ACT); hookTapTranslate(); }
const ROUTES = {}, ACT = {};
const h = (...a) => X.T(...a);

// ======================= Ma'lumotlarni tayyorlash =======================
export const VERBS = (() => {
  const seen = new Set(), out = [];
  VERBS_TXT.split("\n").forEach(l => { const p = l.split("|"); if (p.length < 4 || seen.has(p[0])) return; seen.add(p[0]); out.push({ v1: p[0], v2: p[1], v3: p[2], uz: p[3] }); });
  return out;
})();
const phraseList = id => (PHRASES.find(c => c.id === id) || { p: "" }).p.split("\n").filter(l => l.includes("|")).map(l => { const [en, uz] = l.split("|"); return { en: en.trim(), uz: uz.trim() }; });
const picWords = i => PICDICT[i].w.split(";").map(x => { const [em, en, uz] = x.split("|"); return { em, en, uz }; });
export function extraTexts() {
  const t = [];
  VERBS.forEach(v => { t.push(v.v1); v.v2.split("/").forEach(x => t.push(x)); v.v3.split("/").forEach(x => t.push(x)); t.push(`${v.v1}, ${v.v2.split("/")[0]}, ${v.v3.split("/")[0]}`); });
  PHRASES.forEach(c => phraseList(c.id).forEach(p => t.push(p.en)));
  PAIRS.forEach(g => g.w.forEach(([a, b]) => { t.push(a); t.push(b); }));
  UZMISTAKES.forEach(m => m.r.split(" / ").forEach(x => t.push(x)));
  PICDICT.forEach((c, i) => picWords(i).forEach(w => t.push(w.en)));
  return t;
}

// ======================= Bosib tarjima qilish =======================
// Inglizcha matndagi har bir so'z bosiladigan bo'ladi: tw("I went home")
export function tw(text) {
  return String(text || "").split(/(\s+)/).map(p => /^\s+$/.test(p) || !/[A-Za-z]/.test(p) ? X.esc(p) : `<span class="w">${X.esc(p)}</span>`).join("");
}
const IRR = {};
function irrMap() {
  if (Object.keys(IRR).length) return IRR;
  VERBS.forEach(v => [...v.v2.split("/"), ...v.v3.split("/")].forEach(f => { IRR[f.toLowerCase()] = v.v1; }));
  return IRR;
}
export function lookup(raw) {
  const w = String(raw).toLowerCase().replace(/[^a-z'-]/g, "").replace(/^'+|'+$/g, "");
  if (!w) return null;
  const D = X.dictWords(), L = X.allWords();
  const find = k => L.find(x => x.key === k) || D.find(x => x.key === k);
  const cands = [w, w.replace(/'s$/, ""), irrMap()[w], w.replace(/ies$/, "y"), w.replace(/es$/, ""), w.replace(/s$/, ""), w.replace(/ied$/, "y"),
    w.replace(/ed$/, ""), w.replace(/d$/, ""), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/(.)\1ing$/, "$1"), w.replace(/(.)\1ed$/, "$1"),
    w.replace(/er$/, ""), w.replace(/est$/, ""), w.replace(/ly$/, ""), w.replace(/n't$/, "")].filter(Boolean);
  for (const c of cands) { const f = find(c); if (f) return { ...f, form: w }; }
  const v = VERBS.find(x => x.v1 === w); if (v) return { en: v.v1, uz: v.uz, key: v.v1, form: w };
  return { en: w, uz: "", key: w, form: w, none: true };
}
function hookTapTranslate() {
  document.addEventListener("click", e => {
    const s = e.target.closest(".w");
    if (!s) { if (!e.target.closest(".wpop")) closePop(); return; }
    e.stopPropagation(); e.preventDefault();
    const r = lookup(s.textContent);
    if (!r) return;
    closePop();
    const d = document.createElement("div"); d.className = "wpop";
    d.innerHTML = `<div class="row"><button class="say" data-act="say" data-t="${X.esc(r.en)}">${X.ICON.sound}</button>
      <div class="grow"><b class="en" style="font-size:20px">${X.esc(r.en)}</b>${r.form !== r.en.toLowerCase() ? ` <span class="muted small">(${X.esc(r.form)})</span>` : ""}
      <div>${r.none ? h("Lug'atda topilmadi — Ustozdan so'rang") : h(r.uz)}</div></div>
      ${r.none ? `<button class="btn sm ghost" data-act="askUstoz" data-q="${X.esc(r.en)} so'zining ma'nosi va misollar">${h("Ustoz")}</button>` :
        `<button class="btn sm" data-act="addWord" data-k="${X.esc(r.key)}">${X.S.st.words[r.key] ? X.ICON.check : "+ " + h("Lug'at")}</button>`}</div>`;
    document.body.appendChild(d);
    X.speak(r.en);
  }, true);
}
function closePop() { document.querySelectorAll(".wpop").forEach(x => x.remove()); }

// ======================= Ovoz yozish (shadowing uchun) =======================
let REC = null;
async function startRec() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mr = new MediaRecorder(stream), chunks = [];
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(res => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || "audio/webm" }))); }; });
  mr.start(); REC = mr;
  return { stop: () => { if (mr.state !== "inactive") mr.stop(); return done; } };
}
const canRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
function playBlob(url) { return new Promise(res => { const a = new Audio(url); a.onended = a.onerror = () => res(); a.play().catch(() => res()); }); }

// ======================= Mashqlar markazi =======================
ROUTES.practice = () => {
  const items = [
    ["#/roleplay", "board", "AI suhbatdosh", "Real vaziyatlarda gapiring", "violet"],
    ["#/club", "mic", "Speaking Club", "Haftalik mavzu, AI baho", "orange"],
    ["#/read", "headphones", "Hikoya va podkastlar", "Tinglab o'qing", "teal"],
    ["#/duel", "trophy", "Duel", "Do'st bilan bellashing", "pink"],
    ["#/shadow", "mic", "Shadowing", "Diktor bilan birga gapiring", "amber"],
    ["#/pairs", "headphones", "Yaqin tovushlar", "ship – sheep, bad – bed", "blue"],
    ["#/verbs", "notebook", "Noto'g'ri fe'llar", VERBS.length + " " + X.t("ta fe'l"), "pink"],
    ["#/games", "trophy", "O'yinlar", "So'z o'yinlari", "orange"],
    ["#/phrases", "board", "So'zlashgich", "Tayyor iboralar", "teal"],
    ["#/grammar", "stairs", "Grammatika", "Barcha qoidalar", "violet"],
    ["#/uzmistakes", "notebook", "Ko'p uchraydigan xatolar", "O'zbeklar uchun", "pink"],
    ["#/pics", "cards", "Rasmli lug'at", "Mavzular bo'yicha", "blue"],
    ["#/mock", "diploma", "Sinov imtihoni", "Darajangizni aniqlang", "amber"],
    ["#/badges", "trophy", "Nishonlar", "Yutuqlaringiz", "violet"]
  ];
  X.$app.innerHTML = `${X.top("Mashqlar markazi", null, X.pills())}
    ${questsCard()}
    <div class="grid2">${items.map(([hr, im, n, s, c]) => `<button class="tile t-${c}" data-go="${hr}"><h3>${h(n)}</h3><p>${h(s)}</p>${X.img(im, "t-img")}</button>`).join("")}</div>
    ${X.nav("practice")}`;
};

// ======================= Kunlik topshiriqlar =======================
const QUESTS = [
  { id: "xp50", t: "50 XP to'plang", m: "xp", n: 50 },
  { id: "xp100", t: "100 XP to'plang", m: "xp", n: 100 },
  { id: "w5", t: "5 ta yangi so'z yodlang", m: "words", n: 5 },
  { id: "c15", t: "15 ta to'g'ri javob bering", m: "correct", n: 15 },
  { id: "c30", t: "30 ta to'g'ri javob bering", m: "correct", n: 30 },
  { id: "r10", t: "10 ta so'zni takrorlang", m: "reviews", n: 10 },
  { id: "l1", t: "1 ta darsni yakunlang", m: "lessons", n: 1 },
  { id: "d1", t: "Tinglash yoki talaffuz mashqini bajaring", m: "drills", n: 1 },
  { id: "m15", t: "15 daqiqa o'qing", m: "min", n: 15 },
  { id: "g1", t: "Bitta o'yin o'ynang", m: "games", n: 1 },
  { id: "s3", t: "3 ta gapni shadowing qiling", m: "shadow", n: 3 }
];
function todayQuests() {
  const d = X.dayKey(); let seed = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const pool = [...QUESTS], out = [];
  while (out.length < 3 && pool.length) { seed = (seed * 1103515245 + 12345) >>> 0; out.push(pool.splice(seed % pool.length, 1)[0]); }
  return out;
}
function questVal(q) { const a = X.act(); return q.m === "min" ? Math.floor((a.sec || 0) / 60) : (a[q.m] || 0); }
export function questsCard() {
  const st = X.S.st, d = X.dayKey(); st.quests = st.quests || {}; const got = st.quests[d] || [];
  return `<div class="card quests"><div class="row"><h3 class="grow">${X.ic("target")} ${h("Kunlik topshiriqlar")}</h3><span class="small muted">+20 XP</span></div>
    ${todayQuests().map(q => { const v = Math.min(q.n, questVal(q)), ok = v >= q.n, cl = got.includes(q.id);
      return `<div class="quest ${cl ? "claimed" : ""}"><div class="grow"><div class="small"><b>${h(q.t)}</b></div><div class="bar"><i style="width:${v / q.n * 100}%"></i></div></div>
      ${cl ? `<span class="badge">✓</span>` : ok ? `<button class="btn sm amber" data-act="claimQuest" data-id="${q.id}">${h("Olish")}</button>` : `<span class="small muted">${v}/${q.n}</span>`}</div>`; }).join("")}</div>`;
}
ACT.claimQuest = el => {
  const st = X.S.st, d = X.dayKey(); st.quests = st.quests || {}; st.quests[d] = st.quests[d] || [];
  if (st.quests[d].includes(el.dataset.id)) return;
  st.quests[d].push(el.dataset.id); X.addXP(20); X.toast("+20 XP 🎁");
  Object.keys(st.quests).filter(k => k < X.addDays(d, -7)).forEach(k => delete st.quests[k]);
  X.render();
};

// ======================= Nishonlar =======================
const BADGES = [
  { id: "s3", e: "🔥", t: "3 kun olov", f: st => st.best >= 3 }, { id: "s7", e: "🔥", t: "7 kun olov", f: st => st.best >= 7 },
  { id: "s30", e: "🌋", t: "30 kun olov", f: st => st.best >= 30 }, { id: "s100", e: "☄️", t: "100 kun olov", f: st => st.best >= 100 },
  { id: "w50", e: "📗", t: "50 so'z", f: st => Object.keys(st.words).length >= 50 }, { id: "w200", e: "📘", t: "200 so'z", f: st => Object.keys(st.words).length >= 200 },
  { id: "w1000", e: "📚", t: "1000 so'z", f: st => Object.keys(st.words).length >= 1000 },
  { id: "l1", e: "🪜", t: "Birinchi zina", f: st => Object.values(st.units).some(u => u.passed && !u.skipped) },
  { id: "l10", e: "🧗", t: "10 ta dars", f: st => Object.values(st.units).filter(u => u.passed && !u.skipped).length >= 10 },
  { id: "l50", e: "🏔️", t: "50 ta dars", f: st => Object.values(st.units).filter(u => u.passed && !u.skipped).length >= 50 },
  { id: "p100", e: "💯", t: "100% natija", f: st => Object.values(st.units).some(u => u.best === 100) },
  { id: "c1", e: "🎓", t: "Birinchi sertifikat", f: st => Object.keys(st.levelsDone).length >= 1 },
  { id: "c3", e: "🏅", t: "3 ta sertifikat", f: st => Object.keys(st.levelsDone).length >= 3 },
  { id: "x1k", e: "⭐", t: "1000 XP", f: st => st.xp >= 1000 }, { id: "x10k", e: "🌟", t: "10 000 XP", f: st => st.xp >= 10000 },
  { id: "pr50", e: "🎤", t: "50 marta to'g'ri talaffuz", f: st => (st.pron || {}).ok >= 50 },
  { id: "g10", e: "🎮", t: "10 ta o'yin", f: st => (st.gamesPlayed || 0) >= 10 },
  { id: "sh20", e: "🦜", t: "20 ta shadowing", f: st => (st.shadowed || 0) >= 20 },
  { id: "mk", e: "📝", t: "Sinov imtihoni", f: st => !!st.mock }
];
export function checkBadges() {
  const st = X.S.st; st.badges = st.badges || {};
  BADGES.forEach(b => { if (!st.badges[b.id] && b.f(st)) { st.badges[b.id] = X.dayKey(); setTimeout(() => X.toast(`${b.e} ${X.t("Yangi nishon")}: ${X.t(b.t)}!`, 3200), 600); } });
}
ROUTES.badges = () => {
  const st = X.S.st; checkBadges();
  X.$app.innerHTML = `${X.top("Nishonlar", "#/practice")}
    <p class="muted center">${Object.keys(st.badges || {}).length} / ${BADGES.length} ${h("ta nishon olindi")} · ❄️ ${h("Olov muzlatgichi")}: ${st.freezes || 0}/2</p>
    <div class="badges">${BADGES.map(b => `<div class="bdg ${st.badges[b.id] ? "on" : ""}"><div class="be">${b.e}</div><b>${h(b.t)}</b><small>${st.badges[b.id] || h("Hali olinmagan")}</small></div>`).join("")}</div>
    <div class="card tip">${X.img("mascot-think", "tip-img")}<div><h3>❄️ ${h("Olov muzlatgichi")}</h3><div class="small">${h("Har 7 kunlik olov uchun bitta muzlatgich beriladi (ko'pi bilan 2 ta). Bir kun o'tkazib yuborsangiz, olov o'chmaydi — muzlatgich ishlatiladi.")}</div></div></div>`;
};

// ======================= Shadowing =======================
ROUTES.shadow = (uid) => {
  const us = uid ? [X.findUnit(uid)?.unit].filter(Boolean) : X.openUnits().slice(-3);
  const sn = us.flatMap(u => X.sentences(u)).slice(0, 30);
  X.$app.innerHTML = `${X.top("Shadowing", uid ? "#/unit/" + uid + "/dialog" : "#/practice")}
    <div class="banner t-amber">${X.img("mic", "b-img")}<div><h3>${h("Diktor bilan birga gapiring")}</h3><p>${h("1) Tinglang. 2) \"Birga ayting\" — diktor bilan bir vaqtda takrorlang, ovozingiz yoziladi. 3) O'z ovozingizni diktornikiga solishtiring.")}</p></div></div>
    ${!canRec() ? `<div class="demo">${h("Bu qurilmada ovoz yozish imkoni yo'q. Tinglash va baholash ishlaydi.")}</div>` : ""}
    ${sn.map((s, i) => `<div class="card shd" data-i="${i}"><div class="en" style="font-size:17px">${tw(s.en)}</div><div class="uz small">${h(s.uz || "")}</div>
      <div class="row wrap" style="margin-top:10px">
        <button class="btn sm ghost" data-act="say" data-t="${X.esc(s.en)}">${X.ICON.sound} ${h("Tinglash")}</button>
        ${canRec() ? `<button class="btn sm amber" data-act="shadowGo" data-i="${i}">${X.ICON.mic} ${h("Birga ayting")}</button>
        <button class="btn sm ghost" data-act="shadowMine" data-i="${i}" disabled>${X.ICON.play} ${h("Mening ovozim")}</button>` : ""}
        ${X.canListen() ? `<button class="btn sm ghost" data-act="shadowScore" data-i="${i}">🎯 ${h("Baholash")}</button>` : ""}
      </div><div class="small muted sres"></div></div>`).join("") || `<div class="card center muted">${h("Avval darslarni boshlang")}</div>`}`;
  X.S.tmp.shadow = sn; X.S.tmp.shadowRec = {};
};
ACT.shadowGo = async el => {
  const i = +el.dataset.i, s = X.S.tmp.shadow[i], card = el.closest(".shd");
  try {
    el.disabled = true; el.innerHTML = "⏺ " + X.t("Yozilmoqda…");
    const r = await startRec();
    await new Promise(res => setTimeout(res, 250));
    await X.speakWait(s.en);
    await new Promise(res => setTimeout(res, 900));
    const url = await r.stop();
    X.S.tmp.shadowRec[i] = url;
    el.disabled = false; el.innerHTML = X.ICON.mic + " " + X.t("Yana");
    const mine = card.querySelector('[data-act="shadowMine"]'); mine.disabled = false;
    card.querySelector(".sres").textContent = X.t("Endi o'z ovozingizni tinglang va diktornikiga solishtiring.");
    X.S.st.shadowed = (X.S.st.shadowed || 0) + 1; X.act().shadow = (X.act().shadow || 0) + 1; X.addXP(2);
    await playBlob(url);
  } catch (e) { el.disabled = false; el.innerHTML = X.ICON.mic + " " + X.t("Birga ayting"); X.toast("Mikrofonga ruxsat bering"); }
};
ACT.shadowMine = async el => { const u = X.S.tmp.shadowRec[+el.dataset.i]; if (u) { await playBlob(u); await X.speakWait(X.S.tmp.shadow[+el.dataset.i].en); } };
ACT.shadowScore = async el => {
  const s = X.S.tmp.shadow[+el.dataset.i], out = el.closest(".shd").querySelector(".sres");
  out.textContent = "🎤 " + X.t("Gapiring…");
  try {
    const res = await X.listen(); const best = Math.max(0, ...res.map(r => X.similarity(r, s.en)));
    X.S.st.pron.total++; if (best >= 0.75) X.S.st.pron.ok++;
    out.innerHTML = `${best >= 0.85 ? "🌟" : best >= 0.7 ? "👍" : "🔁"} <b>${Math.round(best * 100)}%</b> · ${X.t("Eshitildi")}: "${X.esc(res[0] || "—")}"`;
    X.save();
  } catch (e) { out.textContent = e.message || "Mikrofon xatosi"; }
};

// ======================= Yaqin tovushlar =======================
ROUTES.pairs = (gi) => {
  if (gi == null) {
    X.$app.innerHTML = `${X.top("Yaqin tovushlar", "#/practice")}
      <p class="muted">${h("O'zbek tilida yo'q tovushlarni farqlashni o'rganing. Har guruhda tinglab, qaysi so'z aytilganini toping.")}</p>
      ${PAIRS.map((g, i) => `<button class="listbtn" data-go="#/pairs/${i}"><span class="badge">${X.esc(g.s)}</span><span class="grow">${g.w.slice(0, 3).map(p => p.join(" – ")).join(", ")}</span>›</button>`).join("")}`;
    return;
  }
  const g = PAIRS[+gi]; if (!g) return X.go("#/pairs");
  X.$app.innerHTML = `${X.top(g.s, "#/pairs")}
    <div class="card tip">${X.img("headphones", "tip-img")}<div class="small">${h(g.tip)}</div></div>
    <div class="card">${g.w.map(([a, b]) => `<div class="row pr"><button class="btn sm ghost" data-act="say" data-t="${a}">${X.ICON.sound} ${a}</button><span class="muted">vs</span><button class="btn sm ghost" data-act="say" data-t="${b}">${X.ICON.sound} ${b}</button></div>`).join("")}</div>
    <button class="btn amber" data-act="pairsQuiz" data-g="${gi}">${h("Eshitib toping (10 savol)")}</button>`;
};
ACT.pairsQuiz = el => {
  const g = PAIRS[+el.dataset.g];
  const items = Array.from({ length: 10 }, () => { const p = g.w[Math.floor(Math.random() * g.w.length)], k = Math.random() < .5 ? 0 : 1; return { k: "listen", say: p[k], o: [...p], a: k }; });
  X.session({ title: g.s, back: "#/pairs/" + el.dataset.g, items, noMistakes: true,
    onFinish: (ok, total) => { X.addXP(ok * 2); X.act().drills = (X.act().drills || 0) + 1; return X.resultView(Math.round(100 * ok / total), ok, total, ok * 2, "headphones", "Quloq mashq qilgan sari farqni aniqroq eshitadi!", `<button class="btn" data-go="#/pairs/${el.dataset.g}">${h("Qaytish")}</button>`); } });
};

// ======================= Noto'g'ri fe'llar =======================
ROUTES.verbs = (mode) => {
  if (mode === "train") {
    const vs = X.shuffle(VERBS.slice(0, 80)).slice(0, 10);
    return X.session({ title: "Noto'g'ri fe'llar", back: "#/verbs", items: vs.flatMap(v => [{ k: "fill", s: `${v.v1} — ___ (V2)`, a: v.v2, uz: v.uz }, { k: "fill", s: `${v.v1} — ${v.v2.split("/")[0]} — ___ (V3)`, a: v.v3, uz: v.uz }]),
      onFinish: (ok, total) => { X.addXP(ok * 2); return X.resultView(Math.round(100 * ok / total), ok, total, ok * 2, "notebook", "Har kuni 10 ta fe'l — bir oyda hammasini yod olasiz!", `<button class="btn" data-go="#/verbs/train">${h("Yana")}</button>`); } });
  }
  X.$app.innerHTML = `${X.top("Noto'g'ri fe'llar", "#/practice")}
    <button class="btn amber" data-go="#/verbs/train">${X.ic("pencil")} ${h("Trenajyor: 10 ta fe'l")}</button><div class="gap"></div>
    <input class="input" id="vq" placeholder="${h("Qidirish…")}"><div class="gap"></div>
    <div class="card tblwrap"><table class="gt"><thead><tr><th>V1</th><th>V2</th><th>V3</th><th>${h("Tarjima")}</th></tr></thead><tbody id="vt"></tbody></table></div>`;
  const draw = () => { const q = document.getElementById("vq").value.toLowerCase().trim();
    document.getElementById("vt").innerHTML = VERBS.filter(v => !q || (v.v1 + v.v2 + v.v3 + v.uz).toLowerCase().includes(q)).map(v =>
      `<tr data-act="say" data-t="${X.esc(`${v.v1}, ${v.v2.split("/")[0]}, ${v.v3.split("/")[0]}`)}"><td><b class="en">${v.v1}</b></td><td>${v.v2}</td><td>${v.v3}</td><td class="small">${h(v.uz)}</td></tr>`).join(""); };
  document.getElementById("vq").oninput = draw; draw();
};

// ======================= O'yinlar =======================
function gameWords(n = 40) {
  const st = X.S.st, mine = Object.keys(st.words).map(k => X.wordByKey(k)).filter(w => w.uz && /^[a-z]{3,10}$/i.test(w.en));
  const base = X.dictWords().filter(w => w.lv === "A1" && /^[a-z]{3,9}$/i.test(w.en));
  return X.shuffle([...mine, ...X.shuffle(base).slice(0, n)]).slice(0, n);
}
function gameDone(score, msg) { X.S.st.gamesPlayed = (X.S.st.gamesPlayed || 0) + 1; X.act().games = (X.act().games || 0) + 1; X.addXP(score); checkBadges(); return msg; }
ROUTES.games = (g) => {
  if (!g) {
    X.$app.innerHTML = `${X.top("O'yinlar", "#/practice")}
      ${[["scramble", "🔤", "So'z tuzish", "Aralash harflardan so'zni toping"], ["hangman", "🎯", "Dor (Hangman)", "Harfma-harf so'zni toping"], ["speed", "⚡", "Tezkor juftlik", "60 soniyada iloji boricha ko'p juftlik"]]
        .map(([id, e, n, d]) => `<button class="card media-card" data-go="#/games/${id}" style="text-align:left"><div class="mi">${e}</div><div class="grow"><h3>${h(n)}</h3><p>${h(d)}</p></div></button>`).join("")}`;
    return;
  }
  if (g === "scramble") return scramble();
  if (g === "hangman") return hangman();
  if (g === "speed") return speedMatch();
};
function scramble() {
  const ws = gameWords(10); let i = 0, score = 0;
  const draw = () => {
    if (i >= ws.length) { X.$app.innerHTML = X.top("So'z tuzish", "#/games") + gameDone(score, X.resultView(Math.round(score * 10), score, ws.length, score, "trophy", "Zo'r o'yin!", `<button class="btn" data-go="#/games">${h("O'yinlar")}</button>`)); return; }
    const w = ws[i], letters = X.shuffle([...w.en.toLowerCase()]); let picked = [];
    const render = () => {
      X.$app.innerHTML = `${X.top("So'z tuzish", "#/games", `<span class="pill">${i + 1}/${ws.length}</span>`)}
        <div class="picbox"><div class="muted">${h("Tarjimasi")}:</div><h2>${h(w.uz)}</h2></div>
        <div class="answer-line center-row">${picked.map(k => `<span class="tok on">${letters[k]}</span>`).join("") || "&nbsp;"}</div>
        <div class="tokpool">${letters.map((l, k) => `<button class="tok ${picked.includes(k) ? "used" : ""}" data-k="${k}">${l}</button>`).join("")}</div><div class="gap"></div>
        <div class="row"><button class="btn ghost" id="undo">⌫</button><button class="btn ghost" id="skip">${h("O'tkazish")}</button></div>`;
      document.querySelectorAll(".tok[data-k]").forEach(b => b.onclick = () => {
        picked.push(+b.dataset.k);
        if (picked.length === letters.length) {
          const ok = picked.map(k => letters[k]).join("") === w.en.toLowerCase();
          X.beep(ok); if (ok) score++; X.speak(w.en);
          X.toast(ok ? "✅ " + w.en : "❌ " + w.en, 1200); i++; setTimeout(draw, 900);
        } else render();
      });
      document.getElementById("undo").onclick = () => { picked.pop(); render(); };
      document.getElementById("skip").onclick = () => { X.toast(w.en, 1200); i++; draw(); };
    };
    render();
  };
  draw();
}
function hangman() {
  const w = gameWords(1)[0], word = w.en.toLowerCase(); let guessed = new Set(), wrong = 0;
  const draw = () => {
    const shown = [...word].map(c => guessed.has(c) ? c : "_").join(" ");
    const win = [...word].every(c => guessed.has(c)), lose = wrong >= 6;
    X.$app.innerHTML = `${X.top("Dor (Hangman)", "#/games")}
      <div class="picbox"><div class="muted">${h("Tarjimasi")}: <b>${h(w.uz)}</b></div><div class="hang">${"❤️".repeat(6 - wrong)}${"🖤".repeat(wrong)}</div>
      <h1 style="letter-spacing:4px">${win || lose ? word : shown}</h1></div>
      ${win || lose ? `<p class="center big">${win ? "🎉 " + h("Topdingiz!") : "😔 " + h("Keyingi safar!")}</p><button class="btn" data-go="#/games/hangman" id="again">${h("Yana")}</button>`
        : `<div class="keys">${"abcdefghijklmnopqrstuvwxyz".split("").map(c => `<button class="key ${guessed.has(c) ? (word.includes(c) ? "ok" : "bad") : ""}" data-c="${c}" ${guessed.has(c) ? "disabled" : ""}>${c}</button>`).join("")}</div>`}`;
    if (win || lose) { X.speak(w.en); gameDone(win ? 5 : 1, ""); document.getElementById("again").onclick = e => { e.preventDefault(); hangman(); }; return; }
    document.querySelectorAll(".key[data-c]").forEach(b => b.onclick = () => { const c = b.dataset.c; guessed.add(c); if (!word.includes(c)) wrong++; X.beep(word.includes(c)); draw(); });
  };
  draw();
}
function speedMatch() {
  const ws = gameWords(40); let score = 0, left = 60, idx = 0, timer = null;
  const round = () => {
    const set = ws.slice(idx, idx + 4); idx += 4; if (set.length < 4) { idx = 0; return round(); }
    const L = X.shuffle(set.map((w, i) => ({ i, s: w.en }))), R = X.shuffle(set.map((w, i) => ({ i, s: w.uz })));
    document.getElementById("sm").innerHTML = `<div class="match"><div>${L.map(x => `<button class="mt" data-side="l" data-i="${x.i}">${X.esc(x.s)}</button>`).join("")}</div><div>${R.map(x => `<button class="mt" data-side="r" data-i="${x.i}">${h(x.s)}</button>`).join("")}</div></div>`;
    let sel = null, rest = 4;
    document.querySelectorAll("#sm .mt").forEach(b => b.onclick = () => {
      if (b.classList.contains("ok")) return;
      if (!sel || sel.dataset.side === b.dataset.side) { document.querySelectorAll("#sm .mt.sel").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = b; return; }
      if (sel.dataset.i === b.dataset.i) { [sel, b].forEach(x => { x.classList.remove("sel"); x.classList.add("ok"); }); score++; rest--; document.getElementById("sc").textContent = score; if (!rest) round(); }
      else { [sel, b].forEach(x => { x.classList.add("bad"); setTimeout(() => x.classList.remove("bad", "sel"), 300); }); left = Math.max(0, left - 3); }
      sel = null;
    });
  };
  X.$app.innerHTML = `${X.top("Tezkor juftlik", "#/games", `<span class="pill">⏱ <span id="tm">60</span></span><span class="pill">⭐ <span id="sc">0</span></span>`)}<div id="sm"></div>`;
  round();
  timer = setInterval(() => {
    if (!document.getElementById("tm")) return clearInterval(timer);
    left--; document.getElementById("tm").textContent = left;
    if (left <= 0) { clearInterval(timer); X.$app.innerHTML = X.top("Tezkor juftlik", "#/games") + gameDone(Math.min(30, score), X.resultView(Math.min(100, score * 5), score, score, Math.min(30, score), "trophy", "Vaqt tugadi! Rekordingizni yangilashga harakat qiling.", `<button class="btn" data-go="#/games/speed">${h("Yana")}</button>`)); }
  }, 1000);
}

// ======================= So'zlashgich =======================
ROUTES.phrases = (id) => {
  if (!id) {
    X.$app.innerHTML = `${X.top("So'zlashgich", "#/practice")}
      <div class="grid2">${PHRASES.map(c => `<button class="card media-card" data-go="#/phrases/${c.id}" style="text-align:left"><div class="mi">${c.e}</div><div class="grow"><h3>${h(c.t)}</h3><p>${phraseList(c.id).length} ${h("ta ibora")}</p></div></button>`).join("")}</div>`;
    return;
  }
  const c = PHRASES.find(x => x.id === id); if (!c) return X.go("#/phrases");
  X.$app.innerHTML = `${X.top(c.e + " " + X.t(c.t), "#/phrases")}
    <div class="ex-list">${phraseList(id).map(p => `<div class="exrow" data-act="say" data-t="${X.esc(p.en)}"><span class="mini">${X.ICON.sound}</span><div class="grow"><b class="en">${tw(p.en)}</b><div class="uz">${h(p.uz)}</div></div></div>`).join("")}</div>
    <button class="btn amber" data-act="phraseQuiz" data-id="${id}">${h("Mashq qilish")}</button>`;
};
ACT.phraseQuiz = el => {
  const list = phraseList(el.dataset.id);
  const items = X.shuffle(list).slice(0, 8).map(p => { const o = X.shuffle([p.en, ...X.shuffle(list.filter(x => x !== p)).slice(0, 3).map(x => x.en)]); return { k: "mcq", q: `"${p.uz}" — inglizcha qanday?`, uz: 1, o, a: o.indexOf(p.en) }; });
  X.session({ title: "So'zlashgich", back: "#/phrases/" + el.dataset.id, items, onFinish: (ok, total) => { X.addXP(ok * 2); return X.resultView(Math.round(100 * ok / total), ok, total, ok * 2, "board", "Bu iboralar real hayotda albatta asqotadi!", `<button class="btn" data-go="#/phrases/${el.dataset.id}">${h("Qaytish")}</button>`); } });
};

// ======================= Grammatika ma'lumotnomasi =======================
ROUTES.grammar = (uid) => {
  if (uid) {
    const f = X.findUnit(uid); if (!f) return X.go("#/grammar");
    const g = f.unit.grammar || {}, tb = g.table || [];
    X.$app.innerHTML = `${X.top("`" + X.lvLabel(f.level) + "`", "#/grammar")}
      <div class="card gram"><h3>${X.rich(g.title || f.unit.title)}</h3><div class="gtext">${X.rich(g.text || "")}</div></div>
      ${tb.length ? `<div class="card tblwrap"><table class="gt"><thead><tr>${tb[0].map(c => `<th>${h(c)}</th>`).join("")}</tr></thead><tbody>${tb.slice(1).map(r => `<tr>${r.map(c => `<td>${X.auto(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      <div class="ex-list">${(g.examples || []).map(([en, uz]) => `<div class="exrow" data-act="say" data-t="${X.esc(en)}"><span class="mini">${X.ICON.sound}</span><div class="grow"><b class="en">${tw(en)}</b><div class="uz">${h(uz)}</div></div></div>`).join("")}</div>
      <button class="btn ghost" data-go="#/unit/${uid}/grammar">${h("Darsni ochish")}</button>`;
    return;
  }
  const q = X.S.tmp.gq || "";
  X.$app.innerHTML = `${X.top("Grammatika", "#/practice")}<input class="input" id="gq" placeholder="${h("Qidirish: Present Perfect, artikl…")}" value="${X.esc(q)}"><div class="gap"></div><div id="gl"></div>`;
  const draw = () => {
    const v = document.getElementById("gq").value.toLowerCase(); X.S.tmp.gq = v;
    document.getElementById("gl").innerHTML = X.S.content.levels.map(lv => {
      const us = lv.units.filter(u => !v || ((u.grammar?.title || "") + " " + u.title + " " + (u.grammar?.text || "")).toLowerCase().includes(v));
      return us.length ? `<h3 class="sec"><span class="lvchip" style="--c:${lv.color}">${lv.code}</span> ${X.esc(lv.title)}</h3>` + us.map(u => `<button class="listbtn" data-go="#/grammar/${u.id}"><span class="grow">${X.rich(u.grammar?.title || u.title)}<div class="small muted">${X.rich(u.title)}</div></span>›</button>`).join("") : "";
    }).join("") || `<div class="card center muted">${h("Topilmadi")}</div>`;
  };
  document.getElementById("gq").oninput = draw; draw();
};

// ======================= O'zbeklar ko'p qiladigan xatolar =======================
ROUTES.uzmistakes = (mode) => {
  if (mode === "quiz") {
    const items = X.shuffle(UZMISTAKES).slice(0, 10).map(m => { const right = m.r.split(" / ")[0]; const o = X.shuffle([right, m.w]); return { k: "mcq", q: "Qaysi variant to'g'ri?", uz: 1, o, a: o.indexOf(right), e: m.x }; });
    return X.session({ title: "Xatolar testi", back: "#/uzmistakes", items, onFinish: (ok, total) => { X.addXP(ok * 2); return X.resultView(Math.round(100 * ok / total), ok, total, ok * 2, "notebook", "Bu tuzoqlarni endi bilasiz!", `<button class="btn" data-go="#/uzmistakes">${h("Qaytish")}</button>`); } });
  }
  X.$app.innerHTML = `${X.top("Ko'p uchraydigan xatolar", "#/practice")}
    <button class="btn amber" data-go="#/uzmistakes/quiz">${h("O'zingizni sinang (10 savol)")}</button><div class="gap"></div>
    ${UZMISTAKES.map(m => `<div class="card mistake"><div class="wrong">✗ ${X.esc(m.w)}</div><div class="right" data-act="say" data-t="${X.esc(m.r.split(" / ")[0])}">✓ ${X.esc(m.r)}</div><div class="small muted">${X.rich(m.x)}</div></div>`).join("")}`;
};

// ======================= Rasmli lug'at =======================
ROUTES.pics = (i) => {
  if (i == null) {
    X.$app.innerHTML = `${X.top("Rasmli lug'at", "#/practice")}<div class="grid3">${PICDICT.map((c, k) => `<button class="mtile" data-go="#/pics/${k}"><span style="font-size:44px">${c.e}</span><span>${h(c.t)}</span></button>`).join("")}</div>`;
    return;
  }
  const c = PICDICT[+i]; if (!c) return X.go("#/pics"); const ws = picWords(+i);
  X.$app.innerHTML = `${X.top(c.e + " " + X.t(c.t), "#/pics")}
    <div class="picgrid">${ws.map(w => `<button class="pic" data-act="say" data-t="${X.esc(w.en)}"><span class="pe">${w.em}</span><b>${X.esc(w.en)}</b><small>${h(w.uz)}</small></button>`).join("")}</div>
    <div class="gap"></div><button class="btn amber" data-act="picQuiz" data-i="${i}">${h("Rasmga qarab toping")}</button>`;
};
ACT.picQuiz = el => {
  const ws = picWords(+el.dataset.i);
  const items = X.shuffle(ws).slice(0, 10).map(w => { const o = X.shuffle([w.en, ...X.shuffle(ws.filter(x => x !== w)).slice(0, 3).map(x => x.en)]); return { k: "pic", em: w.em, uz: "", o, a: o.indexOf(w.en) }; });
  X.session({ title: "Rasmli lug'at", back: "#/pics/" + el.dataset.i, items, onFinish: (ok, total) => { X.addXP(ok * 2); return X.resultView(Math.round(100 * ok / total), ok, total, ok * 2, "cards", "Rasm orqali so'zlar tez yodda qoladi!", `<button class="btn" data-go="#/pics/${el.dataset.i}">${h("Qaytish")}</button>`); } });
};

// ======================= Sinov imtihoni =======================
const BAND = { A0: "1–2", A1: "2.5–3", A2: "3.5–4", B1: "4.5–5", B2: "5.5–6.5", C1: "7–8", C2: "8.5–9" };
ROUTES.mock = (go) => {
  if (go !== "start") {
    const m = X.S.st.mock;
    X.$app.innerHTML = `${X.top("Sinov imtihoni", "#/practice")}
      <div class="hero">${X.img("diploma", "mascot float")}<h1>${h("CEFR sinov imtihoni")}</h1>
      <p class="muted">${h("Har bir darajadan savollar: grammatika, lug'at va tinglash. Natijada taxminiy CEFR darajangiz va unga mos IELTS ball oralig'i ko'rsatiladi.")}</p></div>
      ${m ? `<div class="card center"><div class="muted small">${h("Oxirgi natija")} (${m.date})</div><div class="lvbig" style="margin:8px auto">${m.level}</div><div>IELTS ≈ ${BAND[m.level]}</div></div>` : ""}
      <button class="btn amber" data-go="#/mock/start">${h("Boshlash")} (≈ 40 ${h("savol")})</button>
      <p class="small muted center">${h("Bu rasmiy imtihon emas — faqat taxminiy baho.")}</p>`;
    return;
  }
  const items = [];
  X.S.content.levels.forEach(lv => {
    X.shuffle(lv.units.flatMap(u => (u.questions || []).map(q => ({ k: "mcq", ...q, lv: lv.code })))).slice(0, 5).forEach(q => items.push(q));
    const ws = lv.units.flatMap(u => u.words || []);
    X.shuffle(ws).slice(0, 1).forEach(w => { const o = X.shuffle([w.en, ...X.shuffle(ws.filter(x => x !== w)).slice(0, 3).map(x => x.en)]); items.push({ k: "listen", say: w.en, o, a: o.indexOf(w.en), lv: lv.code }); });
  });
  X.session({ title: "Sinov imtihoni", back: "#/mock", items, noMistakes: true, graded: true,
    onFinish: (ok, total, res) => {
      const by = {}; res.forEach(r => { const l = r.item.lv; by[l] = by[l] || { ok: 0, n: 0 }; by[l].n++; if (r.right) by[l].ok++; });
      let level = "A0";
      for (const lv of X.S.content.levels) { const b = by[lv.code]; if (b && b.ok / b.n >= 0.6) level = lv.code; else break; }
      X.S.st.mock = { level, score: Math.round(100 * ok / total), date: X.dayKey() }; X.addXP(ok * 2); checkBadges(); X.save(true);
      return `<div class="hero">${X.img("diploma", "mascot float")}<div class="lvbig" style="margin:8px auto">${level}</div><h2>IELTS ≈ ${BAND[level]}</h2>
        <p>${ok}/${total} ${h("to'g'ri")}</p></div>
        <div class="card">${X.S.content.levels.map(lv => { const b = by[lv.code] || { ok: 0, n: 0 }; return `<div class="row" style="margin:6px 0"><span class="lvchip" style="--c:${lv.color}">${lv.code}</span><div class="bar grow"><i style="width:${b.n ? b.ok / b.n * 100 : 0}%"></i></div><b class="small">${b.ok}/${b.n}</b></div>`; }).join("")}</div>
        <p class="small muted center">${h("Taxminiy natija. Rasmiy imtihon uchun IELTS yoki CEFR markazlariga murojaat qiling.")}</p>
        <button class="btn" data-go="#/practice">${h("Mashqlar markazi")}</button>`;
    } });
};

// ======================= Maqsad tanlash =======================
export const GOALS = [["general", "🌍", "Umumiy ingliz tili"], ["travel", "✈️", "Sayohat"], ["work", "💼", "Ish va karyera"], ["ielts", "🎓", "IELTS / imtihon"], ["school", "🏫", "Maktab / o'qish"]];
ROUTES.goal = () => {
  const st = X.S.st, g = st.goal || "general", m = st.dailyMin || 15;
  X.$app.innerHTML = `${X.top("Maqsadingiz", st.goal ? "#/settings" : null)}
    <div class="hero">${X.img("mascot-wave", "mascot-sm float")}<h2>${h("Ingliz tili sizga nima uchun kerak?")}</h2></div>
    <div class="opts">${GOALS.map(([id, e, n]) => `<button class="opt ${g === id ? "sel" : ""}" data-act="pickGoal" data-g="${id}"><span style="font-size:24px">${e}</span>${h(n)}</button>`).join("")}</div>
    <h3 class="sec">${h("Kuniga qancha vaqt ajratasiz?")}</h3>
    <div class="seg">${[5, 10, 15, 20, 30].map(x => `<button class="${m === x ? "on" : ""}" data-act="pickMin" data-m="${x}">${x} ${h("daq")}</button>`).join("")}</div>
    <button class="btn" data-act="saveGoal">${h("Saqlash")}</button>`;
};
ACT.pickGoal = el => { X.S.tmp.goal = el.dataset.g; document.querySelectorAll("[data-act=pickGoal]").forEach(b => b.classList.toggle("sel", b === el)); };
ACT.pickMin = el => { X.S.tmp.min = +el.dataset.m; document.querySelectorAll("[data-act=pickMin]").forEach(b => b.classList.toggle("on", b === el)); };
ACT.saveGoal = () => {
  const st = X.S.st; st.goal = X.S.tmp.goal || st.goal || "general"; st.dailyMin = X.S.tmp.min || st.dailyMin || 15;
  X.save(true); X.toast("Saqlandi ✓"); X.go("#/home");
};
export function goalCard() {
  const st = X.S.st, min = Math.floor((X.act().sec || 0) / 60), target = st.dailyMin || 15;
  const gl = GOALS.find(g => g[0] === (st.goal || "general")) || GOALS[0];
  const tips = { travel: ["#/phrases/airport", "So'zlashgich: Aeroport"], work: ["#/phrases/work", "So'zlashgich: Ish"], ielts: ["#/mock", "Sinov imtihoni"], school: ["#/grammar", "Grammatika"], general: ["#/media", "Kino va podkastlar"] }[gl[0]];
  return `<div class="card goalc row"><div class="ring-wrap">${X.ring(Math.min(100, Math.round(min / target * 100)), "var(--amber)", 62, min + "/" + target)}</div>
    <div class="grow"><div class="small muted">${gl[1]} ${h(gl[2])} · ${h("kunlik maqsad")}</div><b>${h(min >= target ? "Bugungi maqsad bajarildi! 🎉" : "Bugun yana " + (target - min) + " daqiqa")}</b>
    <div><a href="${tips[0]}" class="small">${h("Tavsiya")}: ${h(tips[1])} →</a></div></div></div>`;
}

// ======================= Aqlli eslatmalar (Android) =======================
let lastSched = 0;
export async function smartNotify() {
  const ln = X.plugin("LocalNotifications"); if (!ln || Date.now() - lastSched < 60000) return; lastSched = Date.now();
  try {
    const st = X.S.st, p = await ln.checkPermissions(); if (p.display !== "granted") return;
    await ln.cancel({ notifications: [{ id: 502 }, { id: 503 }] });
    const now = new Date(), activeToday = (X.act().xp || 0) > 0, list = [];
    const at = (d, hh) => { const x = new Date(d); x.setHours(hh, 0, 0, 0); return x; };
    if (!activeToday && X.liveStreak() > 0 && now.getHours() < 21) list.push({ id: 502, title: "🔥 Zinapoya", body: X.t(`${X.liveStreak()} kunlik olovingiz o'chib qolmasin! 5 daqiqa yetarli.`), schedule: { at: at(now, 21), allowWhileIdle: true } });
    const due = Object.values(st.words).filter(w => w.due <= X.addDays(X.dayKey(), 1) && w.box < 5).length;
    if (due >= 10) { const t = new Date(now); t.setDate(t.getDate() + 1); list.push({ id: 503, title: "📚 Zinapoya", body: X.t(`${due} ta so'zni takrorlash vaqti keldi.`), schedule: { at: at(t, 9), allowWhileIdle: true } }); }
    if (list.length) await ln.schedule({ notifications: list });
  } catch (e) {}
}

// ======================= Sertifikat tekshiruvi (QR) =======================
ROUTES.verify = async (id) => {
  X.$app.innerHTML = X.top("Sertifikat tekshiruvi", "#/home") + '<div class="spin"></div>';
  let c = null; try { c = await X.S.be.loadCert(id); } catch (e) {}
  X.$app.innerHTML = X.top("Sertifikat tekshiruvi", "#/home") + (c ? `<div class="hero">${X.img("diploma", "mascot")}<h2>✅ ${h("Sertifikat haqiqiy")}</h2></div>
    <div class="card"><div class="row"><span class="muted grow">${h("Ism")}</span><b>${X.esc(c.name)}</b></div><div class="row"><span class="muted grow">${h("Daraja")}</span><b>${X.esc(c.level)}</b></div>
    <div class="row"><span class="muted grow">${h("Sana")}</span><b>${X.esc(c.date)}</b></div><div class="row"><span class="muted grow">${h("Natija")}</span><b>${c.score != null ? c.score + "%" : "—"}</b></div><div class="row"><span class="muted grow">ID</span><b>${X.esc(id)}</b></div></div>`
    : `<div class="card center">❌ ${h("Bunday sertifikat topilmadi")}</div>`);
};
export function qrCanvas(text, size) {
  if (!window.qrcode) return null;
  const q = window.qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(), c = document.createElement("canvas"), s = Math.floor(size / (n + 4)); c.width = c.height = s * (n + 4);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#1a1d27";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + 2) * s, (r + 2) * s, s, s);
  return c;
}

// ======================= Hikoyalar va mini-podkastlar =======================
export function storyTexts() {
  const t = [];
  STORIES.forEach(s => s.s.forEach(([en]) => t.push([en, "f"])));
  PODCASTS.forEach(p => { const vs = lineVoices(p.l.map(([s]) => ({ s }))); p.l.forEach(([, en], i) => t.push([en, vs[i]])); });
  return t;
}
const LVS = ["A1", "A2", "B1", "B2", "C1"];
ROUTES.read = (id) => {
  if (!id || LVS.includes(id)) {
    const cur = id || "A1";
    X.$app.innerHTML = `${X.top("Hikoyalar va podkastlar", "#/practice")}
      <div class="chips">${LVS.map(l => `<button class="chip ${cur === l ? "on" : ""}" data-go="#/read/${l}">${l}</button>`).join("")}</div>
      <h3 class="sec">📖 ${h("Hikoyalar")}</h3>
      ${STORIES.filter(s => s.lv === cur).map(s => `<button class="card media-card" data-go="#/read/${s.id}" style="text-align:left"><div class="mi">${s.e}</div><div class="grow"><h3>${X.esc(s.t)}</h3><p>${s.s.length} ${h("ta gap")} · ${s.q.length} ${h("ta savol")}</p></div>${X.S.st.read && X.S.st.read[s.id] ? "✅" : ""}</button>`).join("") || `<div class="muted small">${h("Bu daraja uchun hikoyalar tez orada")}</div>`}
      <h3 class="sec">🎧 ${h("Mini-podkastlar")}</h3>
      ${PODCASTS.filter(p => p.lv === cur).map(p => `<button class="card media-card" data-go="#/pod/${p.id}" style="text-align:left"><div class="mi">${p.e}</div><div class="grow"><h3>${X.esc(p.t)}</h3><p>${h(p.d)}</p></div>${X.S.st.read && X.S.st.read[p.id] ? "✅" : ""}</button>`).join("") || `<div class="muted small">${h("Bu daraja uchun podkastlar tez orada")}</div>`}`;
    return;
  }
  const s = STORIES.find(x => x.id === id); if (!s) return X.go("#/read");
  X.$app.innerHTML = `${X.top(s.e + " " + s.t, "#/read/" + s.lv)}
    <div class="row gap-s"><button class="btn sm" data-act="playStory" data-id="${id}">${X.ICON.play} ${h("Tinglash")}</button><button class="btn sm ghost" data-act="toggleTr2">${h("Tarjimani ko'rsatish")}</button></div>
    <p class="muted small">${h("Notanish so'zni bosing — tarjimasi chiqadi.")}</p>
    <div class="card story hidetr" id="story">${s.s.map(([en, uz], i) => `<p class="sl" data-i="${i}"><span class="mini" data-act="say" data-t="${X.esc(en)}">${X.ICON.sound}</span> <span class="en">${tw(en)}</span><span class="uz">${h(uz)}</span></p>`).join("")}</div>
    <button class="btn amber" data-act="storyQuiz" data-id="${id}">${h("Tushunganimni tekshirish")} (${s.q.length})</button>`;
};
ACT.toggleTr2 = el => { const c = document.querySelector(".story, .podt"); c.classList.toggle("hidetr"); el.textContent = X.t(c.classList.contains("hidetr") ? "Tarjimani ko'rsatish" : "Tarjimani yashirish"); };
ACT.playStory = async el => {
  if (X.S.tmp.reading) { X.S.tmp.reading = false; return; }
  const s = STORIES.find(x => x.id === el.dataset.id) || PODCASTS.find(x => x.id === el.dataset.id);
  X.S.tmp.reading = true;
  const lines = s.s ? s.s.map(([en]) => [en, "f"]) : (() => { const vs = lineVoices(s.l.map(([sp]) => ({ s: sp }))); return s.l.map(([, en], i) => [en, vs[i]]); })();
  const els = [...document.querySelectorAll(".sl")];
  for (let i = 0; i < lines.length && X.S.tmp.reading; i++) {
    els.forEach(e => e.classList.remove("on")); if (els[i]) { els[i].classList.add("on"); els[i].scrollIntoView({ block: "center", behavior: "smooth" }); }
    await X.speakWait(lines[i][0], lines[i][1]); await new Promise(r => setTimeout(r, 300));
  }
  els.forEach(e => e.classList.remove("on")); X.S.tmp.reading = false;
};
function quizFor(item, back) {
  const items = item.q.map(([q, o, a]) => ({ k: "mcq", q, o: o.split("|"), a }));
  X.session({ title: item.t, back, items, noMistakes: true, onFinish: (ok, total) => {
    X.S.st.read = X.S.st.read || {}; X.S.st.read[item.id] = Math.max(X.S.st.read[item.id] || 0, Math.round(100 * ok / total));
    X.addXP(ok * 5); X.act().drills = (X.act().drills || 0) + 1;
    return X.resultView(Math.round(100 * ok / total), ok, total, ok * 5, "headphones", "Ajoyib! Har kuni bitta hikoya — tez natija.", `<button class="btn" data-go="#/read/${item.lv}">${h("Boshqa hikoyalar")}</button>`);
  } });
}
ACT.storyQuiz = el => { const s = STORIES.find(x => x.id === el.dataset.id) || PODCASTS.find(x => x.id === el.dataset.id); quizFor(s, (s.s ? "#/read/" : "#/pod/") + s.id); };
ROUTES.pod = (id) => {
  const p = PODCASTS.find(x => x.id === id); if (!p) return X.go("#/read");
  const vs = lineVoices(p.l.map(([s]) => ({ s })));
  X.$app.innerHTML = `${X.top(p.e + " " + p.t, "#/read/" + p.lv)}
    <div class="card pod-player"><div class="pod-art">${X.img("headphones", "")}</div><div class="grow"><b>${X.esc(p.t)}</b><div class="small muted">${h(p.d)}</div>
      <button class="btn sm amber" style="margin-top:8px" data-act="playStory" data-id="${id}">${X.ICON.play} ${h("Tinglash")}</button></div></div>
    <p class="muted small">${h("Avval matnsiz tinglang, keyin savollarga javob bering. Qiyin bo'lsa — matnni oching.")}</p>
    <details class="card"><summary><b>${h("Matn (transkript)")}</b></summary>
      <div class="podt hidetr">${p.l.map(([sp, en, uz], i) => `<p class="sl"><small class="muted">${X.esc(sp)}</small><br><span class="mini" data-act="say" data-v="${vs[i]}" data-t="${X.esc(en)}">${X.ICON.sound}</span> <span class="en">${tw(en)}</span><span class="uz">${h(uz)}</span></p>`).join("")}</div>
      <button class="btn sm ghost" data-act="toggleTr2">${h("Tarjimani ko'rsatish")}</button></details>
    <button class="btn amber" data-act="storyQuiz" data-id="${id}">${h("Savollar")} (${p.q.length})</button>`;
};
