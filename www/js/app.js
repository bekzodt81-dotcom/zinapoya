// Zinapoya — ingliz tilini bosqichma-bosqich o'rganish ilovasi
import { createBackend, LS } from "./store.js";
import { PLACEMENT } from "./content.js";
import { t, esc, rich, md, dayKey, weekKey, addDays, daysBetween, WEEKDAYS, mondayOf, shuffle,
  speak, listen, canListen, similarity, getScript, setScript, getRate, setRate, plugin, isNative,
  saveFile, jpegToPdfBase64, icsBase64 } from "./util.js";

const PASS = 80;                 // keyingi darsga o'tish uchun minimal foiz
const DAILY_WORDS = 5;           // kunlik yangi so'zlar
const SRS = [1, 3, 7, 14, 30];   // takrorlash oraliqlari (kun)
const APP_VERSION = "1.0.0";

const S = { be: null, user: null, st: null, content: null, settings: {}, admin: false, tmp: {} };
const $app = document.getElementById("app");

// ======================= YORDAMCHI =======================
const T = s => esc(t(s));
// Savol matni: `inglizcha` belgilangan yoki uz:1 bo'lsa — yozuvga moslanadi, aks holda inglizcha o'zgarmaydi
const qtext = q => (q.uz || String(q.q).includes("`")) ? rich(q.q) : esc(q.q);
const otext = (q, o) => q.uzOpts ? T(o) : esc(o);
function toast(msg, ms = 2200) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = t(msg).replace(/`/g, "");
  document.body.appendChild(d); setTimeout(() => d.remove(), ms);
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }
const COLORS = ["#8b6cff", "#2ec4a0", "#ff7ab6", "#4c8dff", "#ff9a3c", "#e4574d", "#14a3b8"];
const avatar = (name, uid) => `<div class="av" style="background:${COLORS[[...(uid || name || "x")].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]}">${esc((name || "?").trim()[0] || "?").toUpperCase()}</div>`;
const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2.5 10.6c-.6.5-.3 1.4.5 1.4H5v7.5c0 .8.7 1.5 1.5 1.5H10v-5h4v5h3.5c.8 0 1.5-.7 1.5-1.5V12h2c.8 0 1.1-.9.5-1.4L12 3z"/></svg>',
  stairs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 20h5v-5h4v-5h4V5h5v3h-2v2h-3v5h-4v5H8v2H3z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4.5C4 3.7 4.7 3 5.5 3H11v17H5.5A1.5 1.5 0 0 1 4 18.5v-14zM13 3h5.5c.8 0 1.5.7 1.5 1.5v14c0 .8-.7 1.5-1.5 1.5H13V3z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3V3zm0 4H6v1a2 2 0 0 0 1 1.7V7zm10 0v2.7A2 2 0 0 0 18 8V7h-1z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>'
};
function top(title, back = "#/home", right = "") {
  return `<div class="top">${back ? `<button class="back" data-go="${back}">${ICON.back}</button>` : ""}<h1>${rich(title)}</h1>${right}</div>`;
}
function nav(cur) {
  const items = [["home", "Asosiy", "home"], ["lessons", "Darslar", "stairs"], ["vocab", "Lug'at", "book"], ["rating", "Reyting", "trophy"], ["more", "Ko'proq", "more"]];
  return `<nav class="nav"><div class="in">${items.map(([r, l, i]) =>
    `<button class="${cur === r ? "on" : ""}" data-go="#/${r}">${ICON[i]}<span>${T(l)}</span></button>`).join("")}</div></nav>`;
}

// ======================= HOLAT =======================
function newState(user) {
  return {
    v: 1, name: user.name, email: user.email || "", created: Date.now(), placement: null,
    units: {}, revs: {}, levelsDone: {}, words: {}, daily: null, mistakes: [], activity: {},
    xp: 0, streak: 0, best: 0, lastActive: null, reminder: "20:00", remindOn: false, ustoz: [], pron: { ok: 0, total: 0 }
  };
}
function act(day = dayKey()) {
  const a = S.st.activity;
  if (!a[day]) a[day] = { xp: 0, words: 0, reviews: 0, correct: 0, total: 0, sec: 0 };
  return a[day];
}
function touchStreak() {
  const today = dayKey(), st = S.st;
  if (st.lastActive === today) return;
  st.streak = st.lastActive && daysBetween(st.lastActive, today) === 1 ? st.streak + 1 : 1;
  st.best = Math.max(st.best || 0, st.streak);
  st.lastActive = today;
}
function liveStreak() {
  const st = S.st; if (!st.lastActive) return 0;
  return daysBetween(st.lastActive, dayKey()) <= 1 ? st.streak : 0;
}
function addXP(n) { S.st.xp += n; act().xp += n; touchStreak(); save(); }
function sumXP(fromKey, toKey) {
  let s = 0; for (const [k, v] of Object.entries(S.st.activity)) if (k >= fromKey && k <= toKey) s += v.xp || 0; return s;
}
let saveTimer = null;
function save(now = false) {
  clearTimeout(saveTimer);
  const run = async () => {
    try {
      const st = S.st, today = dayKey();
      await S.be.saveState(S.user.uid, st);
      await S.be.savePublic(S.user.uid, {
        name: st.name, xp: st.xp, level: currentLevelId(), streak: liveStreak(),
        weekKey: weekKey(), weekXp: sumXP(mondayOf(today), today),
        monthKey: today.slice(0, 7), monthXp: sumXP(today.slice(0, 7) + "-01", today), updated: Date.now()
      });
    } catch (e) { console.warn("saqlash", e); }
  };
  if (now) return run();
  saveTimer = setTimeout(run, 1200);
}
// faol vaqtni hisoblash
setInterval(() => { if (S.st && document.visibilityState === "visible") { act().sec += 15; if (act().sec % 120 === 0) save(); } }, 15000);

// ======================= MAZMUN: zinapoya ketma-ketligi =======================
function sequence() {
  const seq = [];
  S.content.levels.forEach((lv, li) => {
    lv.units.forEach((u, ui) => seq.push({ type: "unit", id: u.id, unit: u, level: lv, li, ui }));
    if (lv.units.length) seq.push({ type: "rev", id: "rev:" + lv.id, level: lv, li });
  });
  return seq;
}
function isPassed(node) {
  return node.type === "unit" ? !!(S.st.units[node.id] && S.st.units[node.id].passed) : !!(S.st.revs[node.level.id] && S.st.revs[node.level.id].passed);
}
function nodeState(seq, i) {
  if (isPassed(seq[i])) return "done";
  if (i === 0 || isPassed(seq[i - 1])) return "cur";
  return "lock";
}
function nextNode() { const seq = sequence(); const i = seq.findIndex((n, k) => nodeState(seq, k) === "cur"); return i >= 0 ? seq[i] : null; }
function currentLevelId() { const n = nextNode(); return n ? n.level.id : (S.content.levels.at(-1) || {}).id || "starter"; }
function levelPct(lv) {
  const seq = sequence().filter(n => n.level.id === lv.id);
  return seq.length ? Math.round(100 * seq.filter(isPassed).length / seq.length) : 0;
}
function findUnit(id) { for (const lv of S.content.levels) for (const u of lv.units) if (u.id === id) return { unit: u, level: lv }; return null; }
function allWords() {
  const out = []; const seen = new Set();
  const seq = sequence();
  seq.forEach((n, i) => { if (n.type !== "unit") return; const open = nodeState(seq, i) !== "lock";
    (n.unit.words || []).forEach(w => { const k = w.en.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ ...w, key: k, unit: n.unit.id, open }); } }); });
  return out;
}

// ======================= ROUTER =======================
const ROUTES = {};
function render() {
  if (!S.be) return;
  const [r, ...args] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (!S.user) return (r === "login" ? ROUTES.login : ROUTES.welcome)();
  if (!S.st) return ($app.innerHTML = '<div class="spin"></div>');
  if (S.st.placement === null && r !== "placement") return ROUTES.placementIntro();
  const fn = ROUTES[r] || ROUTES.home;
  fn(...args);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(g.dataset.go); return; }
  const a = e.target.closest("[data-act]"); if (a && ACT[a.dataset.act]) { e.preventDefault(); ACT[a.dataset.act](a, e); }
});
const ACT = {};

// ======================= KIRISH =======================
ROUTES.welcome = () => {
  $app.innerHTML = `
  <div class="hero"><div class="logo">🪜</div><h1>Zinapoya</h1>
  <p class="muted">${T("Ingliz tilini zinapoyadek — bosqichma-bosqich o'rganing")}</p></div>
  ${S.be.mode === "demo" ? `<div class="demo">${T("Demo rejim: ma'lumotlar faqat shu qurilmada saqlanadi.")}</div>` : ""}
  <div class="card">
    <h3>${T("Ro'yxatdan o'tish")}</h3>
    <label>${T("Ismingiz")}</label><input class="input" id="rn" placeholder="${T("Masalan: Bekzod")}">
    <label>Email</label><input class="input" id="re" type="email" placeholder="email@example.com">
    <label>${T("Parol (kamida 6 belgi)")}</label><input class="input" id="rp" type="password">
    <div style="height:14px"></div><button class="btn" data-act="register">${T("Boshlash")}</button>
  </div>
  <button class="btn ghost" data-go="#/login">${T("Akkauntim bor — kirish")}</button>
  <p class="center small muted" style="margin-top:16px">${T("Yozuv")}: <a href="#" data-act="script" data-s="lat">Lotin</a> · <a href="#" data-act="script" data-s="cyr">Кирилл</a></p>`;
};
ROUTES.login = () => {
  $app.innerHTML = `${top("Kirish", "#/welcome")}
  <div class="card"><label>Email</label><input class="input" id="le" type="email">
  <label>${T("Parol")}</label><input class="input" id="lp" type="password">
  <div style="height:14px"></div><button class="btn" data-act="login">${T("Kirish")}</button>
  <p class="center small"><a href="#" data-act="reset">${T("Parolni unutdingizmi?")}</a></p></div>`;
};
ACT.script = el => { setScript(el.dataset.s); render(); };
ACT.register = async () => {
  const n = val("rn").trim(), e = val("re").trim(), p = val("rp");
  if (n.length < 2) return toast("Ismingizni kiriting");
  if (!/^\S+@\S+\.\S+$/.test(e)) return toast("Email noto'g'ri");
  if (p.length < 6) return toast("Parol kamida 6 belgi bo'lsin");
  try { S.pendingName = n; await S.be.register(n, e, p); } catch (err) { toast(fbErr(err)); }
};
ACT.login = async () => { try { await S.be.login(val("le").trim(), val("lp")); } catch (err) { toast(fbErr(err)); } };
ACT.reset = async () => { const e = val("le").trim(); if (!e) return toast("Avval emailni yozing"); try { await S.be.resetPassword(e); toast("Parolni tiklash havolasi emailga yuborildi"); } catch (err) { toast(fbErr(err)); } };
function val(id) { const el = document.getElementById(id); return el ? el.value : ""; }
function fbErr(e) {
  const c = (e && e.code) || "";
  if (c.includes("email-already")) return "Bu email band";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Email yoki parol noto'g'ri";
  if (c.includes("network")) return "Internet aloqasi yo'q";
  if (c.includes("weak-password")) return "Parol juda oddiy";
  return (e && e.message) || "Xatolik";
}

// ======================= DARAJA TESTI =======================
ROUTES.placementIntro = () => {
  $app.innerHTML = `<div class="hero"><div class="logo">🎯</div><h1 style="font-size:28px">${T("Darajangizni aniqlaymiz")}</h1>
  <p class="muted">${T("12 ta savol, 3 daqiqa. Natijaga qarab mos darsdan boshlaysiz.")}</p></div>
  <button class="btn amber" data-go="#/placement">${T("Testni boshlash")}</button><div style="height:12px"></div>
  <button class="btn ghost" data-act="skipPlacement">${T("O'tkazib yuborish — boshidan boshlayman")}</button>`;
};
ACT.skipPlacement = () => { S.st.placement = { score: null, level: "starter", date: dayKey() }; save(); go("#/home"); };
ROUTES.placement = () => quiz({
  key: "placement", title: "Daraja testi", back: null,
  questions: PLACEMENT.map(q => ({ ...q })), noMistakes: true,
  onFinish: (ok, total) => {
    const pct = Math.round(100 * ok / total), lvl = ok >= 9 ? "beginner" : "starter";
    S.st.placement = { score: pct, level: lvl, date: dayKey() };
    if (lvl === "beginner") {
      const st = S.content.levels.find(l => l.id === "starter");
      if (st) { st.units.forEach(u => S.st.units[u.id] = S.st.units[u.id] || { best: null, passed: true, skipped: true }); S.st.revs.starter = { best: null, passed: true, skipped: true }; }
    }
    save(true);
    return `<div class="hero"><div class="logo">${lvl === "beginner" ? "🚀" : "🌱"}</div><h1 style="font-size:28px">${pct}%</h1>
      <p>${T(lvl === "beginner" ? "Ajoyib! Siz Beginner darajasidan boshlaysiz. Starter darslari ochiq qoldirildi — xohlasangiz takrorlashingiz mumkin." : "Siz Starter darajasidan boshlaysiz. Har bir qadam mustahkam bo'ladi!")}</p></div>
      <button class="btn" data-go="#/home">${T("Davom etish")}</button>`;
  }
});

// ======================= ASOSIY =======================
ROUTES.home = () => {
  const st = S.st, d = S.st.daily && S.st.daily.date === dayKey() ? S.st.daily : null;
  const learned = d ? d.done.length : 0, due = dueWords().length, nx = nextNode();
  const ann = (S.settings.announcement || "").trim();
  $app.innerHTML = `
  <div class="top">${avatar(st.name, S.user.uid)}<h1>${T("Salom")}, ${esc(st.name)}!</h1>
    <span class="pill streak" title="${T("Kunlik olov")}">🔥 ${liveStreak()}</span><span class="pill">⭐ ${st.xp}</span></div>
  ${S.be.mode === "demo" ? `<div class="demo">${rich("Demo rejim — `Firebase` ulanmagan. Reyting va admin faqat shu qurilmada.")}</div>` : ""}
  ${ann ? `<div class="card" style="border-color:var(--amber)">📢 ${rich(ann)}</div>` : ""}
  ${nx ? `<button class="tile t-amber" data-go="${nx.type === "unit" ? "#/unit/" + nx.id : "#/rev/" + nx.level.id}">
      <p style="margin:0">${T("Davom ettirish")} · ${esc(nx.level.title)}</p><h2>${rich(nx.type === "unit" ? nx.unit.title : "Takrorlash testi")}</h2>
      <p>${T("O'tish uchun testdan kamida")} ${PASS}%</p><span class="ico">🪜</span></button>`
    : `<button class="tile t-teal" data-go="#/certs"><h2>${T("Barcha darslar tugadi!")}</h2><p>${T("Sertifikatlaringizni ko'ring")}</p><span class="ico">🎓</span></button>`}
  <div class="card">
    <div class="row"><div class="grow"><h3>${T("Bugungi maqsad")}: ${DAILY_WORDS} ${T("ta so'z")}</h3>
    <div class="muted small">${T("Takrorlash kutilmoqda")}: ${due} ${T("ta")}</div></div><b style="font-size:22px">${learned}/${DAILY_WORDS}</b></div>
    <div class="bar" style="margin:12px 0"><i style="width:${Math.min(100, learned / DAILY_WORDS * 100)}%"></i></div>
    <button class="btn ${learned >= DAILY_WORDS && !due ? "ghost" : ""}" data-go="#/vocab">${T(learned >= DAILY_WORDS ? (due ? "So'zlarni takrorlash" : "Maqsad bajarildi ✓") : "So'z yodlash")}</button>
  </div>
  <div class="grid2">
    <button class="tile t-violet" data-go="#/ustoz"><h2>Ustoz</h2><p class="small">${T("Istalgan mavzuni sodda tushuntiradi")}</p><span class="ico" style="font-size:40px">🧑‍🏫</span></button>
    <button class="tile t-teal" data-go="#/stats"><h2>${T("Tahlil")}</h2><p class="small">${T("Hafta va oy natijalari")}</p><span class="ico" style="font-size:40px">📊</span></button>
    <button class="tile t-pink" data-go="#/mistakes"><h2>${T("Xatolar daftari")}</h2><p class="small">${st.mistakes.length} ${T("ta savol")}</p><span class="ico" style="font-size:40px">📕</span></button>
    <button class="tile t-blue" data-go="#/rating"><h2>${T("Reyting")}</h2><p class="small">${T("Haftalik TOP")}</p><span class="ico" style="font-size:40px">🏆</span></button>
  </div>
  ${nav("home")}`;
  checkReminder();
};

// ======================= DARSLAR (zinapoya) =======================
ROUTES.lessons = () => {
  const seq = sequence();
  let html = top("Darslar", null, `<span class="pill">⭐ ${S.st.xp}</span>`);
  S.content.levels.forEach((lv, li) => {
    const nodes = seq.map((n, i) => ({ n, i })).filter(x => x.n.level.id === lv.id);
    const anyOpen = nodes.some(x => nodeState(seq, x.i) !== "lock");
    html += `<div class="lvl"><h2>${esc(lv.title)}</h2><span class="pct">${levelPct(lv)}%</span></div>
      <div class="muted small">${rich(lv.desc || "")}</div>`;
    if (!anyOpen && li > 0) {
      html += `<div class="lockbox">🔒<br><b>${esc(lv.title)}</b><br>${T("Keyingi darajani ochish uchun oldingi darslarni yakunlang")}</div>`;
      return;
    }
    html += `<div class="stairs">`;
    nodes.forEach(({ n, i }, k) => {
      const s = nodeState(seq, i), off = [0, 7, 14, 20, 14, 7][k % 6];
      const r = n.type === "unit" ? S.st.units[n.id] : S.st.revs[lv.id];
      const sc = s === "lock" ? "🔒 " + t("Yopiq") : r && r.best != null ? `${t("Natija")}: ${r.best}%` : r && r.skipped ? t("Test orqali o'tilgan") : t("Boshlash");
      html += `<div class="step ${s} ${n.type === "rev" ? "rev" : ""}" style="margin-left:${off}%" data-act="openNode" data-id="${esc(n.id)}" data-st="${s}">
        <div class="blk"><div class="num">${n.type === "rev" ? "★" : `${li + 1}.${n.ui + 1}`}</div>
        <div><div class="nm">${rich(n.type === "unit" ? n.unit.title : "Takrorlash testi")}</div><div class="sc">${esc(sc)}</div></div></div></div>`;
    });
    html += `</div>`;
  });
  $app.innerHTML = html + nav("lessons");
};
ACT.openNode = el => {
  if (el.dataset.st === "lock") return toast("Avval oldingi darsni " + PASS + "% bilan yakunlang");
  const id = el.dataset.id;
  go(id.startsWith("rev:") ? "#/rev/" + id.slice(4) : "#/unit/" + id);
};

// ======================= DARS (UNIT) =======================
ROUTES.unit = (id, tab = "words") => {
  const f = findUnit(id); if (!f) return go("#/lessons");
  const seq = sequence(), i = seq.findIndex(n => n.id === id);
  if (nodeState(seq, i) === "lock") { toast("Bu dars hali yopiq"); return go("#/lessons"); }
  const u = f.unit, r = S.st.units[id] || {};
  const tabs = [["words", "So'zlar"], ["grammar", "Grammatika"], ...(u.video ? [["video", "Video"]] : []), ["test", "Test"]];
  let body = "";
  if (tab === "words") {
    body = `<div class="card">${(u.words || []).map(w => `<div class="wordrow">
      <button class="round" data-act="say" data-t="${esc(w.en)}">🔊</button>
      <div class="grow"><div class="e">${esc(w.en)}</div><div class="u">${T(w.uz)}</div>${w.ex ? `<div class="small muted" style="font-style:italic">${esc(w.ex)}</div>` : ""}</div>
      ${canListen() ? `<button class="round mic" data-act="pron" data-t="${esc(w.en)}">🎤</button>` : ""}</div>`).join("")}</div>
      <button class="btn" data-go="#/unit/${id}/grammar">${T("Keyingi: Grammatika")} →</button>`;
  } else if (tab === "grammar") {
    const g = u.grammar || {};
    body = `<div class="card"><h3>${rich(g.title || "")}</h3><div style="line-height:1.6">${rich(g.text || "")}</div></div>
      ${(g.examples || []).length ? `<div class="ex-list">${g.examples.map(([en, uz]) => `<div class="row"><div class="grow"><b class="en">${esc(en)}</b><div class="uz">${T(uz)}</div></div><button class="round" data-act="say" data-t="${esc(en)}">🔊</button></div>`).join("")}</div>` : ""}
      <button class="btn ghost" data-act="askUstoz" data-q="${esc(g.title ? g.title.replace(/`/g, "") : u.title)}">🧑‍🏫 ${T("Ustozdan batafsil so'rash")}</button><div style="height:10px"></div>
      <button class="btn" data-go="#/unit/${id}/${u.video ? "video" : "test"}">${T(u.video ? "Keyingi: Video" : "Keyingi: Test")} →</button>`;
  } else if (tab === "video") {
    body = `<div class="video"><iframe src="${esc(ytEmbed(u.video))}" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>
      <p class="muted small">${T("Agar video ochilmasa:")} <a href="${esc(u.video)}" target="_blank" rel="noopener">${rich("`YouTube`'da ochish")}</a></p>
      <button class="btn" data-go="#/unit/${id}/test">${T("Keyingi: Test")} →</button>`;
  } else if (tab === "test") {
    return unitTest(id);
  }
  $app.innerHTML = `${top(f.level.title + " · " + (seq[i].li + 1) + "." + (seq[i].ui + 1), "#/lessons", r.best != null ? `<span class="pill">${r.best}%</span>` : "")}
    <h2 style="margin:0 0 12px">${rich(u.title)}</h2>
    <div class="tabs">${tabs.map(([k, l]) => `<button class="${k === tab ? "on" : ""}" data-go="#/unit/${id}/${k}">${T(l)}${k === "test" && r.passed ? ' <span class="ck">✓</span>' : ""}</button>`).join("")}</div>
    ${body}`;
};
function ytEmbed(url) {
  const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
function vocabQs(words, n) {
  const pool = allWords();
  return shuffle(words).slice(0, n).map(w => {
    const wrong = shuffle(pool.filter(x => x.uz !== w.uz)).slice(0, 3).map(x => x.uz);
    const o = shuffle([w.uz, ...wrong]);
    return { q: `\`${w.en}\` — ${"tarjimasi"}?`, o, a: o.indexOf(w.uz), uzOpts: true };
  });
}
function unitTest(id) {
  const f = findUnit(id), u = f.unit;
  const qs = shuffle([...(u.questions || []).map(q => ({ ...q, unit: id })), ...vocabQs(u.words || [], 4).map(q => ({ ...q, unit: id }))]);
  quiz({
    key: id, title: u.title, back: `#/unit/${id}/grammar`, questions: qs,
    onFinish: (ok, total) => finishGate("unit", id, ok, total, f.level)
  });
}
ROUTES.rev = (levelId) => {
  const lv = S.content.levels.find(l => l.id === levelId); if (!lv) return go("#/lessons");
  const seq = sequence(), i = seq.findIndex(n => n.id === "rev:" + levelId);
  if (nodeState(seq, i) === "lock") { toast("Avval darajadagi barcha darslarni yakunlang"); return go("#/lessons"); }
  const qs = [];
  lv.units.forEach(u => { qs.push(...shuffle(u.questions || []).slice(0, 2).map(q => ({ ...q, unit: u.id }))); });
  const words = lv.units.flatMap(u => u.words || []);
  quiz({
    key: "rev:" + levelId, title: lv.title + " — " + t("Takrorlash testi"), back: "#/lessons",
    questions: shuffle([...qs, ...vocabQs(words, 4)]),
    onFinish: (ok, total) => finishGate("rev", levelId, ok, total, lv)
  });
};
function finishGate(type, id, ok, total, lv) {
  const pct = Math.round(100 * ok / total), passed = pct >= PASS;
  const bucket = type === "unit" ? S.st.units : S.st.revs;
  const prev = bucket[id] || {};
  const firstPass = passed && (!prev.passed || prev.skipped);
  bucket[id] = { best: Math.max(prev.best || 0, pct), passed: !!prev.passed || passed, attempts: (prev.attempts || 0) + 1, last: dayKey() };
  if (prev.skipped && passed) delete bucket[id].skipped;
  let gained = ok * 10 + (firstPass ? 50 : 0);
  let cert = false;
  if (type === "rev" && passed && !S.st.levelsDone[id]) { S.st.levelsDone[id] = dayKey(); gained += 200; cert = true; }
  addXP(gained); save(true);
  const nx = nextNode();
  return `<div class="hero"><div class="logo">${passed ? (cert ? "🎓" : "🎉") : "💪"}</div>
    <h1 style="font-size:40px">${pct}%</h1><p>${ok} / ${total} ${T("to'g'ri")} · +${gained} XP</p>
    <p class="${passed ? "" : "muted"}">${T(passed ? (cert ? "Tabriklaymiz! Daraja yakunlandi — sertifikat tayyor!" : "Barakalla! Keyingi zina ochildi.") : `O'tish uchun kamida ${PASS}% kerak. Xatolar daftarga yozildi — qayta urinib ko'ring!`)}</p></div>
    ${cert ? `<button class="btn amber" data-go="#/certs">🎓 ${T("Sertifikatni olish")}</button><div style="height:10px"></div>` : ""}
    ${passed && nx ? `<button class="btn" data-go="${nx.type === "unit" ? "#/unit/" + nx.id : "#/rev/" + nx.level.id}">${T("Keyingi dars")} →</button>`
      : !passed ? `<button class="btn" data-go="${type === "unit" ? "#/unit/" + id + "/test" : "#/rev/" + id}" >${T("Qayta topshirish")}</button>` : ""}
    <div style="height:10px"></div><button class="btn ghost" data-go="#/lessons">${T("Darslar ro'yxati")}</button>`;
}
ACT.noop = () => render();

// ======================= UNIVERSAL TEST =======================
function quiz(cfg) {
  const st = { i: 0, ok: 0, answered: false };
  const draw = () => {
    const q = cfg.questions[st.i];
    const opts = q.o.map((o, k) => ({ o, k }));
    $app.innerHTML = `${top(cfg.title, cfg.back)}
      <div class="row" style="margin-bottom:8px"><div class="bar grow"><i style="width:${st.i / cfg.questions.length * 100}%;background:var(--amber)"></i></div>
      <b class="small">${st.i + 1}/${cfg.questions.length}</b></div>
      <div class="q">${qtext(q)}</div>
      <div id="opts">${opts.map(({ o, k }) => `<button class="opt" data-k="${k}">${otext(q, o)}</button>`).join("")}</div>
      <div id="fb"></div>`;
    $app.querySelectorAll(".opt").forEach(b => b.onclick = () => answer(+b.dataset.k));
  };
  const answer = k => {
    if (st.answered) return; st.answered = true;
    const q = cfg.questions[st.i], right = k === q.a;
    if (right) st.ok++;
    if (!cfg.noMistakes) {
      const a = act(); a.total++; if (right) a.correct++;
      if (!right) addMistake(q); else if (cfg.mistakeMode) removeMistake(q);
    }
    $app.querySelectorAll(".opt").forEach(b => { const kk = +b.dataset.k; if (kk === q.a) b.classList.add("ok"); else if (kk === k) b.classList.add("bad"); });
    const last = st.i === cfg.questions.length - 1;
    document.getElementById("fb").innerHTML = `<div class="fb ${right ? "ok" : "bad"}">${T(right ? "To'g'ri! 👏" : "Noto'g'ri.")} ${!right ? T("To'g'ri javob") + ": " + otext(q, q.o[q.a]) : ""}${q.e ? "<br>" + rich(q.e) : ""}</div>
      <button class="btn" id="nx">${T(last ? "Natijani ko'rish" : "Keyingi")}</button>`;
    document.getElementById("nx").onclick = () => {
      if (last) { save(); $app.innerHTML = top(cfg.title, cfg.back) + cfg.onFinish(st.ok, cfg.questions.length); return; }
      st.i++; st.answered = false; draw();
    };
  };
  if (!cfg.questions.length) { $app.innerHTML = top(cfg.title, cfg.back) + `<div class="card center">${T("Savollar yo'q")}</div>`; return; }
  draw();
}

// ======================= XATOLAR DAFTARI =======================
function mKey(q) { return (q.q + "|" + q.o.join("|")).slice(0, 300); }
function addMistake(q) {
  const k = mKey(q), m = S.st.mistakes.find(x => x.k === k);
  if (m) { m.n++; m.d = dayKey(); } else S.st.mistakes.unshift({ k, q: q.q, o: q.o, a: q.a, unit: q.unit || null, uzOpts: !!q.uzOpts, uz: q.uz ? 1 : 0, n: 1, d: dayKey() });
  S.st.mistakes = S.st.mistakes.slice(0, 300);
}
function removeMistake(q) { S.st.mistakes = S.st.mistakes.filter(x => x.k !== mKey(q)); }
ROUTES.mistakes = (mode) => {
  const ms = S.st.mistakes;
  if (mode === "practice" && ms.length) {
    return quiz({ key: "mist", title: "Xatolar ustida ishlash", back: "#/mistakes", mistakeMode: true,
      questions: shuffle(ms).slice(0, 10).map(m => ({ q: m.q, o: m.o, a: m.a, unit: m.unit, uzOpts: m.uzOpts, uz: m.uz })),
      onFinish: (ok, total) => { addXP(ok * 5); return `<div class="hero"><div class="logo">📕</div><h1 style="font-size:32px">${ok}/${total}</h1>
        <p>${T("To'g'ri javob berilgan savollar daftardan o'chirildi.")} +${ok * 5} XP</p></div><button class="btn" data-go="#/mistakes">${T("Daftarga qaytish")}</button>`; } });
  }
  $app.innerHTML = `${top("Xatolar daftari")}
    <p class="muted">${T("Testlarda xato qilingan savollar shu yerga yig'iladi. To'g'ri javob bersangiz, daftardan o'chadi.")}</p>
    ${ms.length ? `<button class="btn amber" data-go="#/mistakes/practice">${T("Mashq qilish")} (${Math.min(10, ms.length)})</button><div style="height:14px"></div>
      <div class="card">${ms.slice(0, 60).map(m => `<div class="wordrow"><div class="grow"><div>${qtext(m)}</div>
      <div class="small" style="color:var(--teal)">✓ ${otext(m, m.o[m.a])}</div></div><span class="badge">×${m.n}</span></div>`).join("")}</div>`
      : `<div class="card center"><div style="font-size:50px">✨</div>${T("Daftar bo'sh. Barakalla!")}</div>`}`;
};

// ======================= LUG'AT (SRS) =======================
function dueWords() {
  const today = dayKey();
  return Object.entries(S.st.words).filter(([, w]) => w.due <= today && w.box < SRS.length).map(([k]) => k);
}
function ensureDaily() {
  const today = dayKey();
  if (S.st.daily && S.st.daily.date === today) return S.st.daily;
  const pool = allWords().filter(w => !S.st.words[w.key]);
  const pick = [...pool.filter(w => w.open), ...pool.filter(w => !w.open)].slice(0, DAILY_WORDS).map(w => w.key);
  S.st.daily = { date: today, ids: pick, done: [] }; save();
  return S.st.daily;
}
function wordByKey(k) { return allWords().find(w => w.key === k) || { en: k, uz: "", ex: "" }; }
ROUTES.vocab = () => {
  const d = ensureDaily(), due = dueWords(), total = Object.keys(S.st.words).length;
  const mastered = Object.values(S.st.words).filter(w => w.box >= 4).length;
  const week = []; const mon = mondayOf();
  for (let i = 0; i < 7; i++) { const k = addDays(mon, i); week.push((S.st.activity[k] || {}).words || 0); }
  const mx = Math.max(5, ...week);
  $app.innerHTML = `${top("Mening lug'atim", null)}
  <button class="tile t-violet" data-go="#/learn/new"><p style="margin:0">${T("Bugungi yangi so'zlar")}</p><h2>${d.done.length} / ${d.ids.length || DAILY_WORDS}</h2>
    <p>${T(d.ids.length && d.done.length >= d.ids.length ? "Bugungi maqsad bajarildi ✓" : "Yodlashni boshlash")}</p><span class="ico">🧠</span></button>
  <button class="tile t-pink" data-go="#/learn/review"><p style="margin:0">${T("Takrorlash (1-3-7-14 kun tizimi)")}</p><h2>${due.length} ${T("ta so'z")}</h2>
    <p>${T(due.length ? "Bugun takrorlash kerak" : "Hozircha takrorlash yo'q")}</p><span class="ico">🔁</span></button>
  <div class="stats"><div class="stat"><b>${total}</b><span>${T("Barcha so'zlar")}</span></div><div class="stat"><b>${mastered}</b><span>${T("To'liq o'zlashtirilgan")}</span></div></div>
  <div class="card"><h3>${T("Shu hafta yodlangan so'zlar")}</h3>
    <div class="chart">${week.map(v => `<div class="c"><em>${v || ""}</em><i style="height:${v / mx * 100}%"></i></div>`).join("")}</div>
    <div class="chart-l">${WEEKDAYS.map(w => `<span>${T(w)}</span>`).join("")}</div></div>
  <div class="card"><div class="row"><div class="grow"><h3>⏰ ${T("Kunlik eslatma")}</h3><div class="muted small">${T(S.st.remindOn ? "Har kuni soat " + S.st.reminder + " da" : "O'chirilgan")}</div></div>
    <button class="btn sm ghost" data-go="#/settings">${T("Sozlash")}</button></div></div>
  <button class="btn ghost" data-go="#/words">📚 ${T("Barcha so'zlar ro'yxati")}</button>
  ${nav("vocab")}`;
};
ROUTES.words = () => {
  const list = Object.entries(S.st.words).sort((a, b) => (b[1].learned || "").localeCompare(a[1].learned || ""));
  $app.innerHTML = `${top("Barcha so'zlar", "#/vocab")}
    <div class="card">${list.length ? list.map(([k, w]) => { const x = wordByKey(k); return `<div class="wordrow"><button class="round" data-act="say" data-t="${esc(x.en)}">🔊</button>
      <div class="grow"><div class="e">${esc(x.en)}</div><div class="u">${T(x.uz)}</div></div><span class="badge">${w.box >= 4 ? "✓" : (w.box + 1) + "/5"}</span></div>`; }).join("")
      : `<div class="center muted">${T("Hali so'z yodlanmagan")}</div>`}</div>`;
};
ROUTES.learn = (mode) => {
  const d = ensureDaily();
  let queue = mode === "review" ? shuffle(dueWords()) : d.ids.filter(k => !d.done.includes(k));
  if (!queue.length) {
    $app.innerHTML = `${top(mode === "review" ? "Takrorlash" : "Yangi so'zlar", "#/vocab")}<div class="card center"><div style="font-size:56px">🎉</div>
      <h3>${T(mode === "review" ? "Takrorlash uchun so'z qolmadi" : (d.ids.length ? "Bugungi 5 ta so'z yodlandi!" : "Yangi so'zlar tugadi — admin yangi darslar qo'shadi"))}</h3>
      <p class="muted">${T("Ertaga yana davom etamiz.")}</p></div><button class="btn" data-go="#/vocab">${T("Lug'atga qaytish")}</button>`;
    return;
  }
  let flipped = false;
  const draw = () => {
    const k = queue[0], w = wordByKey(k);
    $app.innerHTML = `${top(mode === "review" ? "Takrorlash" : "Yangi so'zlar", "#/vocab", `<span class="pill">${queue.length}</span>`)}
      <div class="flash" id="fl"><div class="w">${esc(w.en)}</div>
      ${flipped ? `<div class="tr">${T(w.uz)}</div>${w.ex ? `<div class="ex">${esc(w.ex)}</div>` : ""}` : `<div class="muted small" style="margin-top:14px">${T("Tarjimasini eslang va kartani bosing")}</div>`}</div>
      <div class="row center" style="justify-content:center;gap:16px;margin-bottom:16px">
        <button class="round" data-act="say" data-t="${esc(w.en)}">🔊</button>
        ${canListen() ? `<button class="round mic" data-act="pron" data-t="${esc(w.en)}">🎤</button>` : ""}</div>
      ${flipped ? `<div class="row"><button class="btn red" id="no">${T("Bilmadim")}</button><button class="btn" id="yes">${T("Bildim")}</button></div>`
        : `<button class="btn ghost" id="flip">${T("Tarjimani ko'rsatish")}</button>`}`;
    speak(w.en);
    const flip = () => { flipped = true; draw(); };
    document.getElementById("fl").onclick = flip;
    const fb = document.getElementById("flip"); if (fb) fb.onclick = flip;
    const y = document.getElementById("yes"), n = document.getElementById("no");
    if (y) y.onclick = () => grade(k, true);
    if (n) n.onclick = () => grade(k, false);
  };
  const grade = (k, ok) => {
    const today = dayKey(), w = S.st.words[k];
    if (mode === "new") {
      if (ok) {
        S.st.words[k] = { box: 0, due: addDays(today, SRS[0]), learned: today };
        d.done.push(k); act().words++; addXP(5); queue.shift();
      } else queue.push(queue.shift());
    } else {
      if (ok) { w.box++; w.due = addDays(today, SRS[Math.min(w.box, SRS.length - 1)]); act().reviews++; addXP(2); queue.shift(); }
      else { w.box = 0; w.due = addDays(today, 1); queue.push(queue.shift()); }
    }
    save(); flipped = false;
    if (!queue.length) return ROUTES.learn(mode);
    draw();
  };
  draw();
};
ACT.say = el => speak(el.dataset.t);
ACT.pron = async el => {
  const target = el.dataset.t;
  toast("🎤 " + t("Gapiring") + ": " + target, 2500);
  try {
    const res = await listen();
    const best = Math.max(0, ...res.map(r => similarity(r, target)));
    S.st.pron = S.st.pron || { ok: 0, total: 0 };
    S.st.pron.total++; const good = best >= 0.75; if (good) { S.st.pron.ok++; addXP(1); }
    save();
    toast(good ? `✅ ${t("Zo'r talaffuz!")} (${Math.round(best * 100)}%)` : `🔁 ${t("Yana urinib ko'ring")}. ${t("Eshitildi")}: "${res[0] || "—"}"`, 3200);
  } catch (e) { toast(e.message || "Mikrofon xatosi"); }
};

// ======================= REYTING =======================
ROUTES.rating = async (scope = "week", lvl = "all") => {
  $app.innerHTML = top("Reyting", null) + '<div class="spin"></div>' + nav("rating");
  let list = [];
  try { list = await S.be.listPublic(); } catch (e) { toast("Reyting yuklanmadi (internet?)"); }
  const wk = weekKey(), mk = dayKey().slice(0, 7);
  const score = p => scope === "week" ? (p.weekKey === wk ? p.weekXp || 0 : 0) : scope === "month" ? (p.monthKey === mk ? p.monthXp || 0 : 0) : p.xp || 0;
  let rows = list.filter(p => lvl === "all" || p.level === lvl).map(p => ({ ...p, s: score(p) })).filter(p => scope === "all" || p.s > 0 || p.uid === S.user.uid);
  rows.sort((a, b) => b.s - a.s);
  const myIdx = rows.findIndex(p => p.uid === S.user.uid);
  const nextReset = (() => { const now = new Date(), d = (8 - (now.getDay() || 7)) % 7 || 7; const r = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d); const h = Math.floor((r - now) / 3600000); return `${Math.floor(h / 24)} ${t("kun")} ${h % 24} ${t("soat")}`; })();
  $app.innerHTML = `${top("Reyting", null, scope === "week" ? `<span class="pill small">⏳ ${esc(nextReset)}</span>` : "")}
    <div class="chips">${[["all", "Hammasi"], ...S.content.levels.map(l => [l.id, l.title])].map(([id, n]) => `<button class="chip ${lvl === id ? "on" : ""}" data-go="#/rating/${scope}/${id}">${T(n)}</button>`).join("")}</div>
    <div class="seg">${[["week", "Haftalik"], ["month", "Oylik"], ["all", "Umumiy"]].map(([k, l]) => `<button class="${scope === k ? "on" : ""}" data-go="#/rating/${k}/${lvl}">${T(l)}</button>`).join("")}</div>
    <div class="row" style="justify-content:space-between;margin:4px 4px 8px"><h3 style="margin:0">TOP ${Math.min(rows.length, 50)}</h3>
      <b style="color:var(--blue)">${T("Siz")}: ${myIdx >= 0 ? "#" + (myIdx + 1) : "—"}</b></div>
    <div class="card">${rows.slice(0, 50).map((p, i) => `<div class="rk ${p.uid === S.user.uid ? "me" : ""}"><div class="p ${i < 3 ? "g" + (i + 1) : ""}">${i + 1}</div>${avatar(p.name, p.uid)}
      <div class="n">${esc(p.name)}${p.demo ? ' <span class="badge">demo</span>' : ""}<div class="small muted">${esc((S.content.levels.find(l => l.id === p.level) || {}).title || "")} · 🔥 ${p.streak || 0}</div></div>
      <span class="xp">⭐ ${p.s}</span></div>`).join("") || `<div class="center muted">${T("Hozircha ishtirokchilar yo'q")}</div>`}</div>
    <p class="small muted center">${rich("Ball (`XP`): to'g'ri javob — 10, dars birinchi marta o'tilsa — 50, yangi so'z — 5, takrorlash — 2.")}</p>
    ${nav("rating")}`;
};

// ======================= TAHLIL =======================
ROUTES.stats = (mode = "week") => {
  const today = dayKey();
  const days = [];
  if (mode === "week") { const m = mondayOf(today); for (let i = 0; i < 7; i++) days.push(addDays(m, i)); }
  else for (let i = 29; i >= 0; i--) days.push(addDays(today, -i));
  const A = days.map(k => S.st.activity[k] || { xp: 0, words: 0, reviews: 0, correct: 0, total: 0, sec: 0 });
  const sum = f => A.reduce((s, a) => s + (a[f] || 0), 0);
  const xp = sum("xp"), words = sum("words"), corr = sum("correct"), tot = sum("total"), min = Math.round(sum("sec") / 60);
  const activeDays = A.filter(a => a.xp > 0 || a.sec > 60).length;
  // oldingi davr bilan solishtirish
  const prevDays = days.map(k => addDays(k, -days.length));
  const prevXp = prevDays.reduce((s, k) => s + ((S.st.activity[k] || {}).xp || 0), 0);
  const diff = prevXp ? Math.round((xp - prevXp) / prevXp * 100) : null;
  const mx = Math.max(10, ...A.map(a => a.xp));
  // ko'nikmalar
  const wv = Object.values(S.st.words); const vocabPct = wv.length ? Math.round(100 * wv.reduce((s, w) => s + Math.min(w.box, 4), 0) / (wv.length * 4)) : 0;
  const us = Object.values(S.st.units).filter(u => u.best != null); const gramPct = us.length ? Math.round(us.reduce((s, u) => s + u.best, 0) / us.length) : 0;
  const pr = S.st.pron || { ok: 0, total: 0 }; const pronPct = pr.total ? Math.round(100 * pr.ok / pr.total) : 0;
  const accPct = tot ? Math.round(100 * corr / tot) : 0;
  // zaif mavzular
  const byUnit = {}; S.st.mistakes.forEach(m => { if (m.unit) byUnit[m.unit] = (byUnit[m.unit] || 0) + m.n; });
  const weak = Object.entries(byUnit).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => ({ f: findUnit(id), n })).filter(x => x.f);
  const lbl = mode === "week" ? WEEKDAYS.map(w => t(w)) : days.map((k, i) => i % 5 === 0 ? k.slice(8) : "");
  $app.innerHTML = `${top("Tahlil", "#/home")}
    <div class="seg">${[["week", "Haftalik"], ["month", "Oylik (30 kun)"]].map(([k, l]) => `<button class="${mode === k ? "on" : ""}" data-go="#/stats/${k}">${T(l)}</button>`).join("")}</div>
    <div class="card"><div class="row"><h3 class="grow">${rich("Ball (`XP`) dinamikasi")}</h3>${diff != null ? `<span class="badge" style="color:${diff >= 0 ? "var(--teal)" : "var(--red)"}">${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}%</span>` : ""}</div>
      <div class="chart" style="gap:${mode === "week" ? 6 : 2}px">${A.map(a => `<div class="c">${mode === "week" ? `<em>${a.xp || ""}</em>` : ""}<i style="height:${a.xp / mx * 100}%"></i></div>`).join("")}</div>
      <div class="chart-l" style="gap:${mode === "week" ? 6 : 2}px">${lbl.map(l => `<span>${esc(l)}</span>`).join("")}</div></div>
    <div class="stats">
      <div class="stat"><b>⭐ ${xp}</b><span>${T("To'plangan ball")}</span></div>
      <div class="stat"><b>🧠 ${words}</b><span>${T("Yangi so'zlar")}</span></div>
      <div class="stat"><b>🎯 ${accPct}%</b><span>${T("Javoblar aniqligi")} (${corr}/${tot})</span></div>
      <div class="stat"><b>⏱ ${min}</b><span>${T("Daqiqa o'qildi")}</span></div>
      <div class="stat"><b>📅 ${activeDays}/${days.length}</b><span>${T("Faol kunlar")}</span></div>
      <div class="stat"><b class="streak">🔥 ${liveStreak()}</b><span>${T("Kunlik olov")} (${T("rekord")}: ${S.st.best || 0})</span></div>
    </div>
    <div class="card"><h3>${T("Ko'nikmalar")}</h3>
      ${[["Lug'at (eslab qolish)", vocabPct, "var(--violet)"], ["Grammatika (test natijalari)", gramPct, "var(--teal)"], ["Talaffuz", pronPct, "var(--amber)"], ["Davr aniqligi", accPct, "var(--blue)"]].map(([n, p, c]) =>
        `<div class="skill"><div class="row"><span>${T(n)}</span><span>${p}%</span></div><div class="bar"><i style="width:${p}%;background:${c}"></i></div></div>`).join("")}</div>
    <div class="card"><h3>${T("Zaif joylar")}</h3>
      ${weak.length ? weak.map(w => `<div class="wordrow" data-go="#/unit/${w.f.unit.id}/grammar" style="cursor:pointer"><div class="grow"><b>${rich(w.f.unit.title)}</b><div class="small muted">${esc(w.f.level.title)}</div></div><span class="badge">${w.n} ${T("xato")}</span></div>`).join("")
        + `<div style="height:8px"></div><button class="btn sm amber" data-go="#/mistakes/practice">${T("Xatolar ustida ishlash")}</button>`
        : `<div class="muted">${T("Hozircha zaif mavzu aniqlanmadi. Barakalla!")}</div>`}</div>
    <div class="card"><h3>${T("Tavsiya")}</h3><div>${T(advice(words, accPct, activeDays, days.length))}</div></div>`;
};
function advice(words, acc, active, n) {
  if (active < n / 3) return "Har kuni oz-ozdan o'qish samaraliroq. Kuniga 10 daqiqa va 5 ta so'z — olovingizni o'chirmang!";
  if (acc && acc < 70) return "Javoblar aniqligi pastroq. Grammatika bo'limini qayta o'qing va Xatolar daftari bilan mashq qiling.";
  if (words < n * 3) return "So'z boyligini oshirish uchun kunlik 5 ta so'z maqsadini bajaring va takrorlashni qoldirmang.";
  return "Ajoyib sur'at! Keyingi zinaga o'ting va talaffuz mashqlarini ham bajaring.";
}

// ======================= USTOZ (Gemini AI) =======================
const QUICK = ["`Verb to be: am / is / are`", "`a / an` artikllari", "`this / that / these / those`", "`There is / there are`", "`Present Simple`", "`do / does` savollari", "`can / can't`", "Egalik olmoshlari: `my, his, her`", "Ko'plik: `-s, -es, children`", "`Present Continuous`"];
ROUTES.ustoz = (mode = "explain") => {
  const hist = S.st.ustoz || [];
  const q = S.tmp.ustozQ || ""; S.tmp.ustozQ = "";
  $app.innerHTML = `${top("Ustoz", "#/home", hist.length ? `<button class="back" data-go="#/ustozhist">🕘</button>` : "")}
    <div class="mascot">🧑‍🏫</div>
    <h2 class="center" style="margin:0 0 4px">${T(mode === "explain" ? "Bugun nimani tushuntirib beray?" : "Gapingizni yozing — xatosini tekshiraman")}</h2>
    <p class="center muted small">${T("Sodda o'zbek tilida, misollar bilan")}</p>
    <div class="seg">${[["explain", "✏️ Tushuntir"], ["check", "✓ Xatoni tekshir"]].map(([k, l]) => `<button class="${mode === k ? "on" : ""}" data-go="#/ustoz/${k}">${T(l)}</button>`).join("")}</div>
    <div class="card"><textarea id="uq" maxlength="300" placeholder="${T(mode === "explain" ? "Mavzu yoki savol yozing…" : "Masalan: She don't like coffee.")}">${esc(q)}</textarea>
      <div class="row" style="margin-top:10px"><span class="small muted grow" id="cnt">0 / 300</span><button class="btn sm" data-act="askAI" data-m="${mode}">${T("Boshlash")} ➤</button></div></div>
    <div id="ans"></div>
    ${mode === "explain" ? `<h3>${T("Tez boshlash")}</h3><div class="row wrap">${QUICK.map(x => `<button class="chip" data-act="quick" data-q="${esc(x.replace(/`/g, ""))}">✨ ${rich(x)}</button>`).join("")}</div>` : ""}`;
  const ta = document.getElementById("uq"), cnt = document.getElementById("cnt");
  ta.oninput = () => cnt.textContent = ta.value.length + " / 300"; ta.oninput();
  if (q) ACT.askAI({ dataset: { m: mode } });
};
ACT.quick = el => { document.getElementById("uq").value = el.dataset.q; ACT.askAI({ dataset: { m: "explain" } }); };
ACT.askUstoz = el => { S.tmp.ustozQ = el.dataset.q; go("#/ustoz/explain"); };
ACT.askAI = async el => {
  const mode = el.dataset.m, q = (document.getElementById("uq") || {}).value || "";
  if (q.trim().length < 2) return toast("Savol yozing");
  const box = document.getElementById("ans");
  box.innerHTML = '<div class="spin"></div>';
  const key = (S.settings.geminiKey || "").trim();
  if (!key) {
    // AI ulanmagan bo'lsa — darslardagi tayyor tushuntirishdan qidiramiz
    const words = q.toLowerCase().split(/[^a-z']+/).filter(w => w.length > 1);
    let best = null, bs = 0;
    S.content.levels.forEach(lv => lv.units.forEach(u => { const g = u.grammar || {}; const hay = ((g.title || "") + " " + (g.text || "") + " " + u.title).toLowerCase();
      const s = words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0); if (s > bs) { bs = s; best = u; } }));
    box.innerHTML = `<div class="demo">${rich("`AI` ulanmagan (admin `Gemini` kalitini kiritmagan). Darslardagi tushuntirish ko'rsatildi.")}</div>` +
      (best && mode === "explain" ? `<div class="ans"><h3>${rich(best.grammar.title)}</h3>${rich(best.grammar.text)}</div><div style="height:10px"></div><button class="btn ghost" data-go="#/unit/${best.id}/grammar">${T("Darsni ochish")}</button>` : `<div class="ans">${T("Mos tushuntirish topilmadi.")}</div>`);
    return;
  }
  const lang = getScript() === "cyr" ? "o'zbek tilida, KIRILL yozuvida" : "o'zbek tilida, LOTIN yozuvida";
  const sys = mode === "explain"
    ? `Sen "Zinapoya" ingliz tili ilovasidagi mehribon o'qituvchi "Ustoz"san. O'quvchi boshlang'ich darajada. Mavzuni ${lang}, juda sodda va qisqa tushuntir: 1) qoida 2–4 jumlada, 2) jadval yoki qolip, 3) 4–5 ta inglizcha misol tarjimasi bilan, 4) ko'p uchraydigan xato, 5) o'quvchi o'zini tekshirishi uchun 3 ta kichik mashq (javoblari oxirida). Inglizcha so'z va misollarni \`backtick\` ichida yoz. Markdown ishlat, 250 so'zdan oshma.`
    : `Sen "Zinapoya" ilovasidagi "Ustoz"san. O'quvchi yozgan inglizcha gapni tekshir. Javobni ${lang} ber: 1) To'g'ri varianti (inglizcha, \`backtick\` ichida), 2) har bir xato va nega xato ekanini sodda tushuntir, 3) shu qoidaga 2 ta qo'shimcha misol. Agar gap to'g'ri bo'lsa, maqtab, tabiiyroq variant taklif qil. Markdown, 150 so'zdan oshma.`;
  try {
    const model = (S.settings.geminiModel || "gemini-2.5-flash").trim();
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: q }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 1200 } })
    });
    const j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.message) || "AI xatosi");
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("") || "—";
    box.innerHTML = `<div class="ans">${md(text)}</div>`;
    S.st.ustoz = [{ q, a: text, m: mode, d: dayKey() }, ...(S.st.ustoz || [])].slice(0, 20);
    addXP(2);
  } catch (e) { box.innerHTML = `<div class="fb bad">${T("Ustoz javob bera olmadi")}: ${esc(e.message)}</div>`; }
};
ROUTES.ustozhist = (i) => {
  const h = S.st.ustoz || [];
  if (i != null && h[i]) { $app.innerHTML = `${top("Ustoz", "#/ustozhist")}<div class="card"><b>${esc(h[i].q)}</b></div><div class="ans">${md(h[i].a)}</div>`; return; }
  $app.innerHTML = `${top("Oldingi savollar", "#/ustoz")}${h.map((x, k) => `<button class="listbtn" data-go="#/ustozhist/${k}"><span class="grow">${esc(x.q)}<div class="small muted">${x.d}</div></span>›</button>`).join("")}`;
};

// ======================= SERTIFIKAT =======================
ROUTES.certs = () => {
  const done = S.content.levels.filter(l => S.st.levelsDone[l.id]);
  $app.innerHTML = `${top("Sertifikatlar", "#/more")}
    ${done.length ? done.map(l => `<div class="card"><div class="row"><div style="font-size:40px">🎓</div><div class="grow"><h3>${esc(l.title)}</h3><div class="muted small">${S.st.levelsDone[l.id]}</div></div></div>
      <div style="height:10px"></div><button class="btn amber" data-act="cert" data-l="${l.id}">${rich("`PDF` yuklab olish")}</button></div>`).join("")
      : `<div class="card center"><div style="font-size:50px">🎓</div>${T("Darajaning barcha darslari va takrorlash testini topshirsangiz, sertifikat beriladi.")}</div>`}`;
};
ACT.cert = async el => {
  const lv = S.content.levels.find(l => l.id === el.dataset.l), date = S.st.levelsDone[lv.id];
  const W = 1600, H = 1131, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ffb020"; g.lineWidth = 26; g.strokeRect(40, 40, W - 80, H - 80);
  g.strokeStyle = "#2ec4a0"; g.lineWidth = 6; g.strokeRect(80, 80, W - 160, H - 160);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#2ec4a0" : "#ffb020"; g.fillRect(140 + i * 46, 260 - i * 30, 46, 30 + i * 30); }
  g.textAlign = "center"; g.fillStyle = "#1a1d27";
  g.font = "900 54px sans-serif"; g.fillText("ZINAPOYA", W / 2, 210);
  g.font = "800 96px serif"; g.fillText(t("SERTIFIKAT"), W / 2, 380);
  g.font = "500 36px sans-serif"; g.fillStyle = "#555"; g.fillText(t("Ushbu sertifikat"), W / 2, 470);
  g.font = "900 84px serif"; g.fillStyle = "#16806a"; g.fillText(S.st.name, W / 2, 590);
  g.fillStyle = "#555"; g.font = "500 36px sans-serif";
  g.fillText(t("ingliz tili kursining"), W / 2, 680);
  g.font = "900 64px sans-serif"; g.fillStyle = "#e08a00"; g.fillText(`${lv.title} ${t("darajasini")}`, W / 2, 770);
  g.font = "500 36px sans-serif"; g.fillStyle = "#555"; g.fillText(t("muvaffaqiyatli yakunlaganini tasdiqlaydi."), W / 2, 840);
  const r = S.st.revs[lv.id] || {};
  g.font = "700 30px sans-serif"; g.fillStyle = "#1a1d27";
  g.fillText(`${t("Sana")}: ${date}    ${t("Yakuniy test")}: ${r.best != null ? r.best + "%" : "—"}    ID: ZP-${(S.user.uid || "").slice(-6).toUpperCase()}-${lv.id.slice(0, 3).toUpperCase()}`, W / 2, 960);
  const jpg = c.toDataURL("image/jpeg", 0.92);
  try { await saveFile(`Zinapoya-${lv.title}-sertifikat.pdf`, jpegToPdfBase64(jpg, W, H), "application/pdf"); toast("Sertifikat tayyor"); }
  catch (e) { toast("Saqlab bo'lmadi: " + e.message); }
};

// ======================= KO'PROQ / SOZLAMALAR =======================
ROUTES.more = () => {
  const items = [["#/settings", "⚙️", "Sozlamalar"], ["#/certs", "🎓", "Sertifikatlar"], ["#/mistakes", "📕", "Xatolar daftari"], ["#/stats", "📊", "Tahlil"], ["#/ustoz", "🧑‍🏫", "Ustoz"],
    ...(S.admin ? [["#/admin", "🛠️", "Admin panel"]] : []), ["#/about", "ℹ️", "Biz haqimizda"]];
  $app.innerHTML = `${top("Ko'proq", null)}
    <div class="card row">${avatar(S.st.name, S.user.uid)}<div class="grow"><b>${esc(S.st.name)}</b><div class="small muted">${esc(S.user.email || "")}</div></div><span class="pill">⭐ ${S.st.xp}</span></div>
    ${items.map(([h, i, l]) => `<button class="listbtn" data-go="${h}"><span>${i}</span><span class="grow">${T(l)}</span>›</button>`).join("")}
    <button class="listbtn" data-act="logout"><span>🚪</span><span class="grow">${T("Chiqish")}</span>›</button>
    ${nav("more")}`;
};
ACT.logout = async () => { if (!confirm(t("Akkauntdan chiqasizmi?"))) return; await save(true); S.st = null; await S.be.logout(); go("#/welcome"); };
ROUTES.about = () => {
  $app.innerHTML = `${top("Biz haqimizda", "#/more")}<div class="card"><div class="hero" style="padding:6px"><div class="logo">🪜</div><h1 style="font-size:28px">Zinapoya</h1></div>
    <p>${rich("`Zinapoya` — ingliz tilini bosqichma-bosqich o'rganish ilovasi. Har bir dars — bitta zina: so'zlar, grammatika, video va test. Testdan kamida 80% olsangiz, keyingi zina ochiladi.")}</p>
    <p class="muted small">${T("Versiya")} ${APP_VERSION} · ${S.be.mode === "demo" ? "Demo" : "Online"}</p></div>`;
};
ROUTES.settings = () => {
  const st = S.st;
  $app.innerHTML = `${top("Sozlamalar", "#/more")}
    <div class="card"><h3>${T("Yozuv")}</h3><div class="seg" style="margin:8px 0 0">
      <button class="${getScript() === "lat" ? "on" : ""}" data-act="setScript" data-s="lat">Lotin</button>
      <button class="${getScript() === "cyr" ? "on" : ""}" data-act="setScript" data-s="cyr">Кирилл</button></div></div>
    <div class="card"><h3>⏰ ${T("Kunlik eslatma")}</h3><p class="muted small">${T("Har kuni 5 ta so'z yodlashni eslatadi.")}</p>
      <label>${T("Vaqt")}</label><input class="input" type="time" id="rt" value="${esc(st.reminder || "20:00")}">
      <div style="height:12px"></div>
      <div class="row"><button class="btn ${st.remindOn ? "ghost" : ""}" data-act="remind" data-on="1">${T(st.remindOn ? "Yangilash" : "Yoqish")}</button>
      ${st.remindOn ? `<button class="btn red" data-act="remind" data-on="0">${T("O'chirish")}</button>` : ""}</div>
      ${!isNative() ? `<p class="small muted" style="margin-top:12px">${T("iPhone'da ishonchli eslatma uchun takroriy kalendar eslatmasini qo'shing:")}</p>
      <button class="btn ghost" data-act="ics">📅 ${T("Kalendarga qo'shish")}</button>` : ""}</div>
    <div class="card"><h3>🔊 ${T("Ovoz tezligi")}</h3><input type="range" min="0.6" max="1.2" step="0.1" value="${getRate()}" id="rate" style="width:100%">
      <button class="btn sm ghost" data-act="say" data-t="Hello! Welcome to Zinapoya.">${T("Sinab ko'rish")}</button></div>
    <div class="card"><h3>🎯 ${T("Daraja testi")}</h3><p class="muted small">${T("Natija")}: ${st.placement && st.placement.score != null ? st.placement.score + "%" : "—"}</p>
      <button class="btn sm ghost" data-go="#/placement">${T("Qayta topshirish")}</button></div>
    <div class="card"><h3>${T("Ism")}</h3><input class="input" id="nm" value="${esc(st.name)}"><div style="height:10px"></div><button class="btn sm" data-act="rename">${T("Saqlash")}</button></div>`;
  document.getElementById("rate").onchange = e => setRate(parseFloat(e.target.value));
};
ACT.setScript = el => { setScript(el.dataset.s); render(); };
ACT.rename = () => { const n = val("nm").trim(); if (n.length < 2) return; S.st.name = n; save(true); toast("Saqlandi"); };
ACT.ics = async () => { await saveFile("zinapoya-eslatma.ics", icsBase64(val("rt") || S.st.reminder), "text/calendar"); };
ACT.remind = async el => {
  const on = el.dataset.on === "1", time = val("rt") || "20:00";
  S.st.remindOn = on; S.st.reminder = time; save(true);
  const ln = plugin("LocalNotifications");
  if (ln) {
    try {
      await ln.cancel({ notifications: [{ id: 501 }] });
      if (on) {
        const p = await ln.requestPermissions(); if (p.display !== "granted") return toast("Bildirishnomaga ruxsat berilmadi");
        const [h, m] = time.split(":").map(Number);
        await ln.schedule({ notifications: [{ id: 501, title: "Zinapoya 🪜", body: t("Bugungi 5 ta yangi so'zni yodlash vaqti keldi!"), schedule: { on: { hour: h, minute: m }, allowWhileIdle: true } }] });
      }
    } catch (e) { return toast("Eslatma o'rnatilmadi: " + e.message); }
  } else if (on && "Notification" in window && Notification.permission === "default") { try { await Notification.requestPermission(); } catch (e) {} }
  toast(on ? "Eslatma yoqildi: " + time : "Eslatma o'chirildi"); render();
};
// Veb versiyada: ilova ochilganda vaqt o'tgan va maqsad bajarilmagan bo'lsa eslatish
function checkReminder() {
  if (isNative() || !S.st.remindOn) return;
  const now = new Date(), [h, m] = (S.st.reminder || "20:00").split(":").map(Number);
  const d = S.st.daily && S.st.daily.date === dayKey() ? S.st.daily.done.length : 0;
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m || d >= DAILY_WORDS) return;
  if (LS.get("zp_reminded", "") === dayKey()) return;
  LS.set("zp_reminded", dayKey());
  const msg = t("Bugungi 5 ta yangi so'zni hali yodlamadingiz!");
  if ("Notification" in window && Notification.permission === "granted") {
    navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification("Zinapoya 🪜", { body: msg, icon: "icons/icon-192.png" }) : new Notification("Zinapoya", { body: msg })).catch(() => {});
  } else toast("⏰ " + msg, 4000);
}

// ======================= ADMIN PANEL =======================
ROUTES.admin = async (tab = "lessons", a1, a2) => {
  if (!S.admin) return go("#/home");
  const tabs = [["lessons", "Darslar"], ["settings", "Sozlamalar"], ["users", "Foydalanuvchilar"], ["backup", "Zaxira"]];
  const head = `${top("Admin panel", "#/more")}${S.be.mode === "demo" ? `<div class="demo">${T("Demo rejim: o'zgarishlar faqat shu qurilmada saqlanadi.")}</div>` : ""}
    <div class="tabs">${tabs.map(([k, l]) => `<button class="${tab === k ? "on" : ""}" data-go="#/admin/${k}">${T(l)}</button>`).join("")}</div>`;
  const C = S.content;
  if (tab === "lessons") {
    if (a1 === "unit") return adminUnit(head, a2);
    $app.innerHTML = head + C.levels.map((lv, li) => `<div class="card">
      <div class="row"><input class="input" value="${esc(lv.title)}" data-lv="${li}" data-f="title" style="font-weight:900"><button class="btn sm red" data-act="admDelLevel" data-li="${li}">🗑</button></div>
      <label>${T("Tavsif")}</label><input class="input" value="${esc(lv.desc || "")}" data-lv="${li}" data-f="desc">
      <label>${T("Darslar (unit)")}</label>
      ${lv.units.map((u, ui) => `<div class="adm-unit"><span class="badge">${li + 1}.${ui + 1}</span><span class="grow">${rich(u.title)}</span>
        <button class="btn sm ghost" data-act="admMove" data-li="${li}" data-ui="${ui}" data-d="-1">↑</button>
        <button class="btn sm ghost" data-act="admMove" data-li="${li}" data-ui="${ui}" data-d="1">↓</button>
        <button class="btn sm" data-go="#/admin/lessons/unit/${encodeURIComponent(u.id)}">✎</button></div>`).join("")}
      <button class="btn sm ghost" data-act="admAddUnit" data-li="${li}">+ ${T("Dars qo'shish")}</button></div>`).join("")
      + `<button class="btn ghost" data-act="admAddLevel">+ ${rich("Yangi daraja (masalan, `Elementary`)")}</button><div style="height:10px"></div>
      <button class="btn" data-act="admSaveLevels">💾 ${T("Saqlash")}</button>`;
    return;
  }
  if (tab === "settings") {
    const s = S.settings;
    $app.innerHTML = head + `<div class="card"><h3>🧑‍🏫 Ustoz — Gemini AI</h3>
      <p class="small muted">${rich("Kalitni `aistudio.google.com → Get API key` bo'limidan bepul oling.")}</p>
      <label>Gemini API key</label><input class="input" id="gk" value="${esc(s.geminiKey || "")}" placeholder="AIza...">
      <label>${T("Model")}</label><input class="input" id="gm" value="${esc(s.geminiModel || "gemini-2.5-flash")}">
      </div><div class="card"><h3>📢 ${T("E'lon (bosh sahifada ko'rinadi)")}</h3><textarea id="an">${esc(s.announcement || "")}</textarea></div>
      <button class="btn" data-act="admSaveSettings">💾 ${T("Saqlash")}</button>`;
    return;
  }
  if (tab === "users") {
    $app.innerHTML = head + '<div class="spin"></div>';
    let list = []; try { list = await S.be.listPublic(); } catch (e) {}
    list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    $app.innerHTML = head + `<div class="stats"><div class="stat"><b>${list.filter(p => !p.demo).length}</b><span>${T("Foydalanuvchilar")}</span></div>
      <div class="stat"><b>${list.filter(p => p.updated && Date.now() - p.updated < 7 * 864e5).length}</b><span>${T("7 kunda faol")}</span></div></div>
      <div class="card">${list.map((p, i) => `<div class="rk">${avatar(p.name, p.uid)}<div class="n">${esc(p.name)}<div class="small muted">${esc(p.level || "")} · 🔥 ${p.streak || 0} · ${p.updated ? new Date(p.updated).toLocaleDateString() : ""}</div></div><span class="xp">⭐ ${p.xp || 0}</span></div>`).join("")}</div>`;
    return;
  }
  if (tab === "backup") {
    $app.innerHTML = head + `<div class="card"><h3>${rich("Mazmunni yuklab olish (`JSON`)")}</h3><button class="btn ghost" data-act="admExport">⬇️ ${T("Yuklab olish")}</button></div>
      <div class="card"><h3>${rich("`JSON`'dan tiklash")}</h3><textarea id="imp" placeholder='{"levels":[...]}'></textarea><div style="height:10px"></div>
      <button class="btn" data-act="admImport">${T("Tiklash")}</button></div>
      <div class="card"><h3>${T("Boshlang'ich mazmunga qaytarish")}</h3><button class="btn red" data-act="admReset">${T("Qaytarish")}</button></div>`;
  }
};
function adminUnit(head, uid) {
  const f = findUnit(uid); if (!f) return go("#/admin/lessons");
  const u = f.unit, g = u.grammar || {};
  const L = (abc) => ["A", "B", "C", "D"][abc];
  $app.innerHTML = head + `<div class="card"><h3>${esc(f.level.title)}: ${T("dars tahriri")}</h3>
    <label>${T("Sarlavha")}</label><input class="input" id="u_t" value="${esc(u.title)}">
    <label>${rich("Video havolasi (`YouTube`)")}</label><input class="input" id="u_v" value="${esc(u.video || "")}" placeholder="https://youtu.be/...">
    <label>${T("So'zlar — har qatorda: inglizcha | tarjima | misol")}</label>
    <textarea id="u_w">${esc((u.words || []).map(w => [w.en, w.uz, w.ex || ""].join(" | ")).join("\n"))}</textarea>
    <label>${T("Grammatika sarlavhasi")}</label><input class="input" id="u_gt" value="${esc(g.title || "")}">
    <label>${T("Grammatika tushuntirishi (inglizcha so'zlarni `...` ichida yozing)")}</label>
    <textarea id="u_gx" style="min-height:180px">${esc(g.text || "")}</textarea>
    <label>${T("Misollar — har qatorda: inglizcha | tarjima")}</label>
    <textarea id="u_ge">${esc((g.examples || []).map(e => e.join(" | ")).join("\n"))}</textarea>
    <label>${T("Test savollari — har qatorda: savol | A | B | C | D | to'g'ri javob harfi")}</label>
    <textarea id="u_q" style="min-height:180px">${esc((u.questions || []).map(q => [q.q, ...q.o, L(q.a)].join(" | ")).join("\n"))}</textarea>
    <p class="small muted">${T("Testga yana 4 ta so'z savoli avtomatik qo'shiladi. Savolda bo'sh joyni ___ bilan belgilang.")}</p>
    <div class="row"><button class="btn red" data-act="admDelUnit" data-id="${esc(uid)}">🗑 ${T("O'chirish")}</button>
    <button class="btn" data-act="admSaveUnit" data-id="${esc(uid)}">💾 ${T("Saqlash")}</button></div></div>`;
}
const lines = id => val(id).split("\n").map(s => s.trim()).filter(Boolean).map(s => s.split("|").map(x => x.trim()));
ACT.admSaveUnit = async el => {
  const f = findUnit(el.dataset.id), u = f.unit;
  const qs = []; let bad = 0;
  lines("u_q").forEach(p => { const a = "ABCD".indexOf((p[5] || "").toUpperCase()); if (p.length >= 6 && a >= 0) qs.push({ q: p[0], o: p.slice(1, 5), a }); else bad++; });
  if (bad) return toast(`${bad} ta savol formati noto'g'ri (6 qism kerak: savol | A | B | C | D | harf)`);
  u.title = val("u_t").trim() || u.title; u.video = val("u_v").trim();
  u.words = lines("u_w").filter(p => p[0] && p[1]).map(p => ({ en: p[0], uz: p[1], ex: p[2] || "" }));
  u.grammar = { title: val("u_gt"), text: val("u_gx"), examples: lines("u_ge").filter(p => p[0]).map(p => [p[0], p[1] || ""]) };
  u.questions = qs;
  await persistContent(); go("#/admin/lessons");
};
ACT.admDelUnit = async el => {
  if (!confirm(t("Darsni o'chirasizmi?"))) return;
  S.content.levels.forEach(lv => lv.units = lv.units.filter(u => u.id !== el.dataset.id));
  await persistContent(); go("#/admin/lessons");
};
function readLevelInputs() { document.querySelectorAll("[data-lv]").forEach(i => S.content.levels[+i.dataset.lv][i.dataset.f] = i.value); }
ACT.admAddUnit = async el => {
  readLevelInputs();
  const lv = S.content.levels[+el.dataset.li], id = lv.id.slice(0, 3) + "_" + Date.now().toString(36);
  lv.units.push({ id, title: "Yangi dars", video: "", words: [], grammar: { title: "", text: "", examples: [] }, questions: [] });
  await persistContent(); go("#/admin/lessons/unit/" + id);
};
ACT.admMove = async el => {
  readLevelInputs();
  const lv = S.content.levels[+el.dataset.li], i = +el.dataset.ui, j = i + +el.dataset.d;
  if (j < 0 || j >= lv.units.length) return;
  [lv.units[i], lv.units[j]] = [lv.units[j], lv.units[i]]; await persistContent(); render();
};
ACT.admAddLevel = async () => {
  readLevelInputs();
  const title = prompt(t("Daraja nomi"), "Elementary"); if (!title) return;
  S.content.levels.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36).slice(-3), title, desc: "", units: [] });
  await persistContent(); render();
};
ACT.admDelLevel = async el => {
  const lv = S.content.levels[+el.dataset.li];
  if (!confirm(t("Daraja va undagi barcha darslar o'chiriladi. Davom etasizmi?") + " (" + lv.title + ")")) return;
  S.content.levels.splice(+el.dataset.li, 1); await persistContent(); render();
};
ACT.admSaveLevels = async () => { readLevelInputs(); await persistContent(); };
async function persistContent() {
  try { S.content.version = (S.content.version || 1) + 1; await S.be.saveContent(S.content); LS.set("zp_content_cache", S.content); toast("Saqlandi ✓"); }
  catch (e) { toast("Saqlanmadi: " + fbErr(e)); }
}
ACT.admSaveSettings = async () => {
  S.settings = { ...S.settings, geminiKey: val("gk").trim(), geminiModel: val("gm").trim() || "gemini-2.5-flash", announcement: val("an") };
  try { await S.be.saveSettings(S.settings); toast("Saqlandi ✓"); } catch (e) { toast("Saqlanmadi: " + fbErr(e)); }
};
ACT.admExport = () => saveFile("zinapoya-mazmun.json", btoa(unescape(encodeURIComponent(JSON.stringify(S.content, null, 2)))), "application/json");
ACT.admImport = async () => {
  try { const c = JSON.parse(val("imp")); if (!Array.isArray(c.levels)) throw new Error("levels topilmadi"); S.content = c; await persistContent(); }
  catch (e) { toast("`JSON` xato: " + e.message); }
};
ACT.admReset = async () => {
  if (!confirm(t("Barcha o'zgarishlar o'chib, boshlang'ich darslar qaytariladi. Davom etasizmi?"))) return;
  const { DEFAULT_CONTENT } = await import("./content.js");
  S.content = JSON.parse(JSON.stringify(DEFAULT_CONTENT)); await persistContent();
};

// ======================= ISHGA TUSHIRISH =======================
async function boot() {
  $app.innerHTML = '<div class="hero"><div class="logo">🪜</div><h1>Zinapoya</h1></div><div class="spin"></div>';
  S.be = await createBackend();
  // offlayn uchun keshdan mazmun
  S.content = LS.get("zp_content_cache", null);
  S.be.loadContent().then(c => { S.content = c; LS.set("zp_content_cache", c); if (S.st) render(); }).catch(() => {});
  S.be.loadSettings().then(s => { S.settings = s; }).catch(() => {});
  if (!S.content) S.content = await S.be.loadContent();
  S.settings = await S.be.loadSettings().catch(() => ({}));
  S.be.onAuth(async user => {
    S.user = user; S.st = null;
    if (!user) { S.admin = false; if (!/login/.test(location.hash)) location.hash = "#/welcome"; render(); return; }
    S.admin = S.be.isAdmin(user);
    S.be.loadSettings().then(x => { S.settings = x; }).catch(() => {});
    render();
    let st = null;
    try { st = await S.be.loadState(user.uid); } catch (e) { st = LS.get("zp_state_cache_" + user.uid, null); }
    if (!st) { st = newState({ ...user, name: S.pendingName || user.name }); }
    S.st = st;
    S.st.activity = S.st.activity || {}; S.st.units = S.st.units || {}; S.st.revs = S.st.revs || {}; S.st.words = S.st.words || {}; S.st.mistakes = S.st.mistakes || []; S.st.levelsDone = S.st.levelsDone || {};
    LS.set("zp_state_cache_" + user.uid, st);
    save(true);
    if (/welcome|login/.test(location.hash) || !location.hash) location.hash = "#/home"; else render();
  });
}
window.addEventListener("beforeunload", () => { if (S.st) { LS.set("zp_state_cache_" + S.user.uid, S.st); } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && S.st) { LS.set("zp_state_cache_" + S.user.uid, S.st); save(true); } });
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNative()) navigator.serviceWorker.register("sw.js").catch(() => {});
window.__zp = S;
boot();
