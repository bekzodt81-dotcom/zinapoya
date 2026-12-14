// Zinapoya — ingliz tilini noldan C2 gacha bosqichma-bosqich o'rganish ilovasi
import { createBackend, LS } from "./store.js";
import { PLACEMENT, SCHEMA, DEFAULT_CONTENT, lineVoices } from "./content.js";
import { dictionary } from "./dict/index.js";
import { MEDIA, KINDS, TIPS } from "./media.js";
import { install, tw, questsCard, goalCard, checkBadges, smartNotify, qrCanvas } from "./features.js";
import { installAI } from "./ai.js";
import { installSocial, rollLeague, leagueView } from "./social.js";
import { t, esc, rich, md, dayKey, weekKey, addDays, daysBetween, WEEKDAYS, mondayOf, shuffle,
  speak, speakWait, stopSpeak, loadAudio, listen, canListen, similarity, getScript, setScript, getRate, setRate, plugin, isNative,
  saveFile, jpegToPdfBase64, icsBase64 } from "./util.js";

const PASS = 80;                 // keyingi darsga o'tish uchun minimal foiz
const DAILY_WORDS = 5;           // kunlik yangi so'zlar
const SRS = [1, 3, 7, 14, 30];   // takrorlash oraliqlari (kun)
const APP_VERSION = "2.0.0";
const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-flash-latest"];

const S = { be: null, user: null, st: null, content: null, settings: {}, admin: false, tmp: {} };
const $app = document.getElementById("app");

// ======================= YORDAMCHI =======================
const T = s => esc(t(s));
const IMG = n => `img/${n}.webp`;
const img = (n, cls = "") => `<img class="${cls}" src="${IMG(n)}" alt="" loading="lazy" draggable="false">`;
function toast(msg, ms = 2200) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = t(msg).replace(/`/g, "");
  document.body.appendChild(d); setTimeout(() => d.remove(), ms);
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }
const COLORS = ["#8b6cff", "#2ec4a0", "#ff5d8f", "#4c8dff", "#ff9a3c", "#e4574d", "#14a3b8"];
const avatar = (name, uid, big, photo) => {
  const ph = photo || (S.user && uid === S.user.uid && S.st && S.st.photo) || "";
  return `<div class="av ${big ? (big === 2 ? "huge" : "big") : ""}" style="background:${COLORS[[...(uid || name || "x")].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]}">${ph && /^data:image\//.test(ph) ? `<img src="${ph}" alt="">` : esc((name || "?").trim()[0] || "?").toUpperCase()}</div>`;
};

// Inglizcha matnni aniqlash (kirill rejimida inglizchani o'girmaslik uchun)
let EN_SET = null;
function enSet() {
  if (EN_SET) return EN_SET;
  const s = new Set(), add = str => String(str || "").toLowerCase().split(/[^a-z']+/).forEach(w => w && s.add(w));
  S.content.levels.forEach(lv => lv.units.forEach(u => {
    (u.words || []).forEach(w => { add(w.en); add(w.ex); });
    (u.grammar?.examples || []).forEach(e => add(e[0]));
    (u.dialog || []).forEach(d => add(d.en)); (u.order || []).forEach(o => add(o.en));
    (u.questions || []).forEach(q => { if (!q.uz) { add(q.q); q.o.forEach(add); } });
    (String(u.grammar?.text || "").match(/`[^`]*`/g) || []).forEach(add);
  }));
  return (EN_SET = s);
}
function isEn(str) {
  const toks = String(str).toLowerCase().split(/[^a-z']+/).filter(Boolean);
  if (!toks.length) return true;
  const set = enSet();
  return toks.filter(w => set.has(w)).length / toks.length >= 0.6;
}
const auto = s => { s = String(s ?? ""); return s.includes("`") ? rich(s) : isEn(s) ? esc(s) : T(s); };
const qtext = q => (q.uz || String(q.q).includes("`")) ? rich(q.q) : esc(q.q);
const otext = (q, o) => q.uzOpts ? T(o) : q.uz ? auto(o) : esc(o);
const norm = s => String(s || "").toLowerCase().replace(/[’‘`ʻʼ]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

// Kichik ovozli signal (to'g'ri/noto'g'ri)
let AC = null;
function beep(ok) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, AC.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.18, AC.currentTime + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + i * 0.12 + 0.18);
      o.connect(g).connect(AC.destination); o.start(AC.currentTime + i * 0.12); o.stop(AC.currentTime + i * 0.12 + 0.2);
    });
  } catch (e) {}
}

// ======================= IKONKALAR (o'z SVG to'plamimiz) =======================
const G = (id, c1, c2) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
const ICON = {
  home: `<svg viewBox="0 0 24 24"><defs>${G("ih1", "#ff8a7a", "#e84a5f")}${G("ih2", "#fff6e0", "#ffd9a0")}</defs><path fill="url(#ih2)" d="M5 10.5 12 5l7 5.5V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z"/><path fill="url(#ih1)" d="M12 2.6 1.9 10.4c-.7.6-.3 1.6.6 1.6.3 0 .6-.1.8-.3L12 5l8.7 6.7c.2.2.5.3.8.3.9 0 1.3-1 .6-1.6z"/><rect x="10" y="14" width="4" height="6.5" rx="1.4" fill="#8b6cff"/><circle cx="16.3" cy="12.6" r="1.4" fill="#4cc9f0"/></svg>`,
  stairs: `<svg viewBox="0 0 24 24"><defs>${G("is1", "#ffe08a", "#f5a524")}${G("is2", "#7cf0cf", "#22b38f")}</defs><path fill="url(#is1)" d="M2.5 20.5h5v-4.5h4v-4.5h4V7h4V3.5h2v17z"/><path fill="#c27e00" opacity=".35" d="M2.5 20.5h19v1.2h-19z"/><path fill="url(#is2)" d="M16.5 2.2v4.6M16.5 2.2l3.6 1.4-3.6 1.4" stroke="#22b38f" stroke-width="1.2"/></svg>`,
  book: `<svg viewBox="0 0 24 24"><defs>${G("ib1", "#7db4ff", "#3d6fe0")}${G("ib2", "#c3a8ff", "#7a55ec")}</defs><path fill="url(#ib1)" d="M3 5.2C3 4 4 3 5.2 3.2c2.3.3 4.4 1 6.3 2.3V21c-1.9-1.3-4-2-6.3-2.3C4 18.6 3 17.6 3 16.4z"/><path fill="url(#ib2)" d="M21 5.2C21 4 20 3 18.8 3.2c-2.3.3-4.4 1-6.3 2.3V21c1.9-1.3 4-2 6.3-2.3 1.2-.1 2.2-1.1 2.2-2.3z"/><path d="M5.5 7.5c1.6.2 3 .7 4 1.3M5.5 10.5c1.6.2 3 .7 4 1.3M14.5 8.8c1-.6 2.4-1.1 4-1.3" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7" fill="none"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24"><defs>${G("it1", "#ffe27a", "#f39c12")}</defs><path fill="none" stroke="#f39c12" stroke-width="2" d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11"/><path fill="url(#it1)" d="M6.5 3h11v5.5a5.5 5.5 0 0 1-11 0z"/><rect x="10.8" y="13.5" width="2.4" height="4" fill="#e08a00"/><rect x="7.5" y="17.5" width="9" height="3.5" rx="1.2" fill="#8b6cff"/><path fill="#fff" opacity=".6" d="M9 4.5h1.6v5.2c-.9-.6-1.6-1.6-1.6-2.8z"/></svg>`,
  more: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2.6" fill="#ff6b9a"/><rect x="13" y="3" width="8" height="8" rx="2.6" fill="#ffc54d"/><rect x="3" y="13" width="8" height="8" rx="2.6" fill="#3ee0b6"/><circle cx="17" cy="17" r="4.2" fill="#8b6cff"/></svg>`,
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  flame: `<svg viewBox="0 0 24 24"><defs>${G("gf", "#ffd23f", "#ff5a2c")}</defs><path fill="url(#gf)" d="M12 22a7 7 0 0 1-7-7c0-3.3 2-5.3 3.4-7 .6 1.7 1.6 2.4 1.6 2.4.2-3.3 2.5-6.4 4.8-8.2-.3 3.5 1.5 5.4 2.6 7A9 9 0 0 1 19 15a7 7 0 0 1-7 7z"/><path fill="#ffe680" d="M12 21a3.6 3.6 0 0 1-3.6-3.6c0-2 1.6-3.2 2.4-4.6.3 1 .9 1.5.9 1.5.3-1.6 1.2-2.6 2.2-3.3-.1 1.9.9 3 1.4 4a4 4 0 0 1 .3 2.4A3.6 3.6 0 0 1 12 21z"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><defs>${G("gs", "#ffe27a", "#ffa516")}</defs><path fill="url(#gs)" stroke="#e08a00" stroke-width=".8" stroke-linejoin="round" d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/><path fill="#fff" opacity=".55" d="M10.2 8.9 12 5.2l.9 1.9z"/></svg>`,
  lock: `<svg viewBox="0 0 24 24"><defs>${G("il1", "#d7dcf5", "#8f96c2")}</defs><path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="#b9bfe3" stroke-width="2.4"/><rect x="4.5" y="10" width="15" height="11" rx="3" fill="url(#il1)"/><circle cx="12" cy="14.8" r="1.7" fill="#5a608c"/><rect x="11.2" y="15.5" width="1.6" height="3" rx=".8" fill="#5a608c"/></svg>`,
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10.2-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.2v5.6c0 .6.4 1 1 1h3l4.3 3.6c.6.5 1.7.1 1.7-.8V5.4c0-.9-1-1.3-1.7-.8L8 8.2H5c-.6 0-1 .4-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  chat: `<svg viewBox="0 0 24 24"><path fill="#4cc9f0" d="M4 3.5h10.5a2 2 0 0 1 2 2V11a2 2 0 0 1-2 2H9l-3.8 3.2V13H4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2z"/><path fill="#ff6b9a" d="M19 8h1a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-1v3l-3.5-3H11a2 2 0 0 1-2-2v-.5h5.5a4.5 4.5 0 0 0 4.5-4.5z"/><circle cx="6.5" cy="8.2" r="1.1" fill="#fff"/><circle cx="9.3" cy="8.2" r="1.1" fill="#fff"/><circle cx="12.1" cy="8.2" r="1.1" fill="#fff"/></svg>`,
  puzzle: `<svg viewBox="0 0 24 24"><path fill="#8b6cff" d="M3 4a1 1 0 0 1 1-1h7v3.2a1.8 1.8 0 1 0 0 3.3V12H8.8a1.8 1.8 0 1 1-3.3 0H3z"/><path fill="#ffc54d" d="M21 4a1 1 0 0 0-1-1h-7v3.2a1.8 1.8 0 1 1 0 3.3V12h2.2a1.8 1.8 0 1 0 3.3 0H21z"/><path fill="#3ee0b6" d="M3 20a1 1 0 0 0 1 1h7v-3.2a1.8 1.8 0 1 1 0-3.3V12H3z"/><path fill="#ff6b9a" d="M21 20a1 1 0 0 1-1 1h-7v-9h8z"/></svg>`,
  pencil: `<svg viewBox="0 0 24 24"><path fill="#ffc54d" d="M14.8 5.4l3.8 3.8-9.9 9.9-3.8-3.8z"/><path fill="#ff6b9a" d="M16.3 3.9a1.6 1.6 0 0 1 2.2 0l1.6 1.6a1.6 1.6 0 0 1 0 2.2l-1.5 1.5-3.8-3.8z"/><path fill="#f6d7b0" d="M4.9 15.3l3.8 3.8L3 21z"/><path fill="#3a3355" d="M3.9 19.2 3 21l1.8-.9z"/></svg>`,
  target: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ff5a6a"/><circle cx="12" cy="12" r="6.8" fill="#fff"/><circle cx="12" cy="12" r="4.2" fill="#ff5a6a"/><circle cx="12" cy="12" r="1.8" fill="#fff"/><path d="M12 12 20.5 3.5" stroke="#3a3355" stroke-width="1.6" stroke-linecap="round"/><path fill="#ffc54d" d="M18.6 2.6h2.8v2.8l-1.4 1.4-2.8-2.8z"/></svg>`,
  cards: `<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="12" height="15" rx="2.5" fill="#4cc9f0" transform="rotate(-10 8.5 13.5)"/><rect x="9" y="3" width="12.5" height="15.5" rx="2.5" fill="#8b6cff"/><path d="M12.5 8h5.5M12.5 11h5.5M12.5 14h3.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  bell: `<svg viewBox="0 0 24 24"><defs>${G("ibl", "#ffe27a", "#f39c12")}</defs><path fill="url(#ibl)" d="M12 2.5a6 6 0 0 0-6 6v3.6L4.3 15c-.4.7.1 1.5.9 1.5h13.6c.8 0 1.3-.8.9-1.5L18 12.1V8.5a6 6 0 0 0-6-6z"/><path fill="#ff6b9a" d="M9.5 18a2.5 2.5 0 0 0 5 0z"/><path fill="#fff" opacity=".5" d="M8.3 8.5a3.7 3.7 0 0 1 2.4-3.4c-.6 1-1 2.2-1 3.6v3.8L8.3 14z"/></svg>`,
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>',
  video: `<svg viewBox="0 0 24 24"><rect x="2" y="4.5" width="20" height="15" rx="4.5" fill="#ff3d57"/><path fill="#fff" d="M10 8.8v6.4c0 .5.5.8.9.5l5-3.2a.6.6 0 0 0 0-1l-5-3.2c-.4-.3-.9 0-.9.5z"/></svg>`,
  film: `<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="3" fill="#3a3355"/><g fill="#ffc54d"><rect x="4" y="6" width="2" height="2" rx=".5"/><rect x="4" y="11" width="2" height="2" rx=".5"/><rect x="4" y="16" width="2" height="2" rx=".5"/><rect x="18" y="6" width="2" height="2" rx=".5"/><rect x="18" y="11" width="2" height="2" rx=".5"/><rect x="18" y="16" width="2" height="2" rx=".5"/></g><rect x="7.5" y="6" width="9" height="12" rx="1.5" fill="#8b6cff"/><path fill="#fff" d="M10.5 9.6v4.8l4-2.4z"/></svg>`,
  camera: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 4.5 7.2 6.5H5a2.5 2.5 0 0 0-2.5 2.5v8A2.5 2.5 0 0 0 5 19.5h14a2.5 2.5 0 0 0 2.5-2.5V9A2.5 2.5 0 0 0 19 6.5h-2.2l-1.3-2zM12 9a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/></svg>'
};
const ic = (n, cls = "") => `<i class="ic ${cls}">${ICON[n]}</i>`;
function top(title, back = "#/home", right = "") {
  return `<header class="top">${back ? `<button class="back" data-go="${back}">${ICON.back}</button>` : ""}<h1>${rich(title)}</h1>${right}</header>`;
}
function nav(cur) {
  const items = [["home", "Asosiy", "home"], ["lessons", "Darslar", "stairs"], ["practice", "Mashq", "puzzle"], ["vocab", "Lug'at", "book"], ["more", "Ko'proq", "more"]];
  return `<nav class="nav"><div class="in">${items.map(([r, l, i]) =>
    `<button class="${cur === r ? "on" : ""}" data-go="#/${r}">${ICON[i]}<span>${T(l)}</span></button>`).join("")}</div></nav>`;
}
const pills = () => `<span class="pill fire">${ic("flame")}${liveStreak()}</span><span class="pill">${ic("star")}${S.st.xp}</span>`;
function ring(pct, color, size = 64, label = "") {
  const r = 26, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" stroke="rgba(255,255,255,.12)" stroke-width="8" fill="none"/>
    <circle cx="32" cy="32" r="${r}" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(100, pct) / 100)}" transform="rotate(-90 32 32)"/>
    <text x="32" y="37" text-anchor="middle" font-size="15" font-weight="900" fill="currentColor">${label || pct + "%"}</text></svg>`;
}

// ======================= HOLAT =======================
function newState(user) {
  return {
    v: 2, name: user.name, email: user.email || "", created: Date.now(), placement: null,
    units: {}, revs: {}, levelsDone: {}, words: {}, daily: null, mistakes: [], activity: {},
    xp: 0, streak: 0, best: 0, lastActive: null, reminder: "20:00", remindOn: false, ustoz: [], pron: { ok: 0, total: 0 }
  };
}
function migrate(st) {
  st.activity = st.activity || {}; st.units = st.units || {}; st.revs = st.revs || {}; st.words = st.words || {};
  st.mistakes = st.mistakes || []; st.levelsDone = st.levelsDone || {}; st.pron = st.pron || { ok: 0, total: 0 };
  if ((st.v || 1) < 2) {
    // Yangi o'quv dasturi (A0–C1): eski dars natijalari mos kelmaydi, daraja testi qayta topshiriladi. XP va so'zlar saqlanadi.
    st.v = 2; st.units = {}; st.revs = {}; st.levelsDone = {}; st.placement = null; st.daily = null; st.mistakes = [];
  }
  return st;
}
function act(day = dayKey()) {
  const a = S.st.activity;
  if (!a[day]) a[day] = { xp: 0, words: 0, reviews: 0, correct: 0, total: 0, sec: 0 };
  return a[day];
}
function touchStreak() {
  const today = dayKey(), st = S.st;
  if (st.lastActive === today) return;
  const gap = st.lastActive ? daysBetween(st.lastActive, today) : 99;
  if (gap === 2 && (st.freezes || 0) > 0) { st.freezes--; st.streak = st.streak + 1; setTimeout(() => toast("❄️ Olov muzlatgichi ishlatildi — olovingiz saqlandi!", 3500), 800); }
  else st.streak = gap === 1 ? st.streak + 1 : 1;
  if (st.streak > 0 && st.streak % 7 === 0) st.freezes = Math.min(2, (st.freezes || 0) + 1);
  st.best = Math.max(st.best || 0, st.streak);
  st.lastActive = today;
}
function liveStreak() {
  const st = S.st; if (!st || !st.lastActive) return 0;
  const g = daysBetween(st.lastActive, dayKey());
  return g <= 1 || (g === 2 && (st.freezes || 0) > 0) ? st.streak : 0;
}
function addXP(n) { S.st.xp += n; act().xp += n; touchStreak(); save(); }
function sumXP(fromKey, toKey) {
  let s = 0; for (const [k, v] of Object.entries(S.st.activity)) if (k >= fromKey && k <= toKey) s += v.xp || 0; return s;
}
const keyDate = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
let saveTimer = null;
function save(now = false) {
  clearTimeout(saveTimer);
  const run = async () => {
    try { checkBadges(); smartNotify(); } catch (e) {}
    try {
      const st = S.st, today = dayKey();
      LS.set("zp_state_cache_" + S.user.uid, st);
      await S.be.saveState(S.user.uid, st);
      await S.be.savePublic(S.user.uid, {
        name: st.name, xp: st.xp, level: currentLevelId(), streak: liveStreak(), photo: st.photo || "",
        weekKey: weekKey(), weekXp: sumXP(mondayOf(today), today),
        monthKey: today.slice(0, 7), monthXp: sumXP(today.slice(0, 7) + "-01", today), updated: Date.now(),
        league: (st.league || {}).tier || 0, lwKey: weekKey(keyDate(addDays(mondayOf(today), -7))), lwXp: sumXP(addDays(mondayOf(today), -7), addDays(mondayOf(today), -1)),
        classCode: st.classCode || "", done: Object.entries(st.units).filter(([, u]) => u.passed && !u.skipped).map(([k]) => k)
      });
    } catch (e) { console.warn("saqlash", e); }
  };
  if (now) return run();
  saveTimer = setTimeout(run, 1200);
}
setInterval(() => { if (S.st && document.visibilityState === "visible") { act().sec += 15; if (act().sec % 120 === 0) save(); } }, 15000);

// ======================= MAZMUN: zinapoya ketma-ketligi =======================
function sequence() {
  if (S.tmp.seq && S.tmp.seqC === S.content) return S.tmp.seq;
  const seq = [];
  S.content.levels.forEach((lv, li) => {
    lv.units.forEach((u, ui) => seq.push({ type: "unit", id: u.id, unit: u, level: lv, li, ui }));
    if (lv.units.length) seq.push({ type: "rev", id: "rev:" + lv.id, level: lv, li, ui: lv.units.length });
  });
  S.tmp.seq = seq; S.tmp.seqC = S.content;
  return seq;
}
function isPassed(node) {
  return node.type === "unit" ? !!(S.st.units[node.id] && S.st.units[node.id].passed) : !!(S.st.revs[node.level.id] && S.st.revs[node.level.id].passed);
}
// Oxirgi o'tilgan tugun indeksi: undan oldingi yangi qo'shilgan darslar ochiq turadi (bloklamaydi)
function lastPassedIdx(seq) { for (let k = seq.length - 1; k >= 0; k--) if (isPassed(seq[k])) return k; return -1; }
function nodeState(seq, i, lp) {
  if (isPassed(seq[i])) return "done";
  if (lp === undefined) lp = lastPassedIdx(seq);
  if (i === 0 || isPassed(seq[i - 1]) || i < lp) return "cur";
  return "lock";
}
function nextNode() { const seq = sequence(), lp = lastPassedIdx(seq); let i = seq.findIndex((n, k) => k > lp && nodeState(seq, k, lp) === "cur"); if (i < 0) i = seq.findIndex((n, k) => nodeState(seq, k, lp) === "cur"); return i >= 0 ? seq[i] : null; }
function currentLevel() { const n = nextNode(); return n ? n.level : S.content.levels.at(-1); }
function currentLevelId() { return (currentLevel() || {}).id || "a0"; }
const lvLabel = lv => lv ? `${lv.code || ""} · ${lv.title}` : "";
function levelPct(lv) {
  const seq = sequence().filter(n => n.level.id === lv.id);
  return seq.length ? Math.round(100 * seq.filter(isPassed).length / seq.length) : 0;
}
function findUnit(id) { for (const lv of S.content.levels) for (const u of lv.units) if (u.id === id) return { unit: u, level: lv }; return null; }
function openUnits() { const seq = sequence(); return seq.filter((n, i) => n.type === "unit" && nodeState(seq, i) !== "lock").map(n => n.unit); }
function allWords() {
  if (S.tmp.aw && S.tmp.awC === S.content && S.tmp.awP === JSON.stringify(Object.keys(S.st.units).length)) return S.tmp.aw;
  const out = [], seen = new Set(), seq = sequence();
  seq.forEach((n, i) => {
    if (n.type !== "unit") return; const open = nodeState(seq, i) !== "lock";
    (n.unit.words || []).forEach(w => { const k = w.en.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ ...w, key: k, unit: n.unit.id, open }); } });
  });
  S.tmp.aw = out; S.tmp.awC = S.content; S.tmp.awP = JSON.stringify(Object.keys(S.st.units).length);
  return out;
}
const nodeHref = n => n.type === "unit" ? "#/unit/" + n.id : "#/rev/" + n.level.id;

// ======================= ROUTER =======================
const ROUTES = {};
function render() {
  if (!S.be) return;
  stopSpeak();
  const [r, ...args] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  document.body.classList.remove("ex-mode");
  if (!S.user) return (r === "login" ? ROUTES.login : ROUTES.welcome)();
  if (!S.st) return ($app.innerHTML = '<div class="splash">' + img("mascot-wave", "float") + '<div class="spin"></div></div>');
  if (S.st.placement === null && r !== "placement") return ROUTES.placementIntro();
  if (!S.st.goal && r !== "goal" && r !== "placement") return ROUTES.goal();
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
  <div class="welcome">
    <div class="wl-art">${img("mascot-wave", "float")}<div class="wl-stairs">${img("stairs")}</div></div>
    <h1 class="brand">Zinapoya</h1>
    <p class="muted center">${T("Ingliz tilini noldan C2 gacha — zinama-zina, o'yin kabi qiziqarli")}</p>
    <div class="chips center-chips">${["A0", "A1", "A2", "B1", "B2", "C1", "C2"].map((c, i) => `<span class="lvchip" style="--c:${DEFAULT_CONTENT.levels[i].color}">${c}</span>`).join("")}</div>
  </div>
  ${S.be.mode === "demo" ? `<div class="demo">${T("Demo rejim: ma'lumotlar faqat shu qurilmada saqlanadi.")}</div>` : ""}
  <div class="card">
    <h3>${T("Ro'yxatdan o'tish")}</h3>
    <label>${T("Ismingiz")}</label><input class="input" id="rn" placeholder="${T("Masalan: Bekzod")}">
    <label>Email</label><input class="input" id="re" type="email" placeholder="email@example.com">
    <label>${T("Parol (kamida 6 belgi)")}</label><input class="input" id="rp" type="password">
    <div class="gap"></div><button class="btn" data-act="register">${T("Boshlash")}</button>
  </div>
  <button class="btn ghost" data-go="#/login">${T("Akkauntim bor — kirish")}</button>
  <p class="center small muted" style="margin-top:16px">${T("Yozuv")}: <a href="#" data-act="script" data-s="lat">Lotin</a> · <a href="#" data-act="script" data-s="cyr">Кирилл</a></p>`;
};
ROUTES.login = () => {
  $app.innerHTML = `${top("Kirish", "#/welcome")}
  <div class="center">${img("mascot-wave", "mascot-sm float")}</div>
  <div class="card"><label>Email</label><input class="input" id="le" type="email">
  <label>${T("Parol")}</label><input class="input" id="lp" type="password">
  <div class="gap"></div><button class="btn" data-act="login">${T("Kirish")}</button>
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
  $app.innerHTML = `<div class="hero">${img("mascot-think", "mascot float")}<h1>${T("Darajangizni aniqlaymiz")}</h1>
  <p class="muted">${T("24 ta savol, taxminan 5 daqiqa. Oson savollardan boshlanib, asta-sekin qiyinlashadi. Natijaga qarab o'zingizga mos darajadan boshlaysiz.")}</p></div>
  <div class="card steps-explain">
    ${S.content.levels.map(l => `<div class="row"><span class="lvchip" style="--c:${l.color}">${esc(l.code)}</span><div class="grow"><b>${esc(l.title)}</b> <span class="muted small">— ${T(l.name || "")}</span></div></div>`).join("")}
  </div>
  <button class="btn amber" data-go="#/placement">${T("Testni boshlash")}</button><div class="gap"></div>
  <button class="btn ghost" data-act="skipPlacement">${T("Ingliz tilini umuman bilmayman — noldan boshlayman")}</button>`;
};
ACT.skipPlacement = () => { S.st.placement = { score: null, level: S.content.levels[0].id, date: dayKey() }; save(true); go("#/home"); };
ROUTES.placement = () => session({
  title: "Daraja testi", back: S.st.placement ? "#/settings" : null, noMistakes: true, graded: true,
  items: PLACEMENT.map(q => ({ k: "mcq", ...q })),
  onFinish: (ok, total, res) => {
    const byLv = {};
    res.forEach(r => { const lv = r.item.lv; byLv[lv] = byLv[lv] || { ok: 0, n: 0 }; byLv[lv].n++; if (r.right) byLv[lv].ok++; });
    let start = 0;
    for (const lv of S.content.levels) { const b = byLv[lv.id]; if (b && b.ok >= Math.ceil(b.n * 0.75)) start++; else break; }
    start = Math.min(start, S.content.levels.length - 1);
    const startLv = S.content.levels[start];
    S.content.levels.slice(0, start).forEach(lv => {
      lv.units.forEach(u => { if (!(S.st.units[u.id] && S.st.units[u.id].passed)) S.st.units[u.id] = { best: null, passed: true, skipped: true }; });
      if (!(S.st.revs[lv.id] && S.st.revs[lv.id].passed)) S.st.revs[lv.id] = { best: null, passed: true, skipped: true };
    });
    const pct = Math.round(100 * ok / total);
    S.st.placement = { score: pct, level: startLv.id, date: dayKey() };
    save(true);
    return `<div class="hero">${img(start ? "mascot-jump" : "mascot-wave", "mascot float")}
      <div class="lvbig" style="--c:${startLv.color}">${esc(startLv.code)}</div>
      <h1>${esc(startLv.title)}</h1><p class="muted">${T("To'g'ri javoblar")}: ${ok}/${total} (${pct}%)</p>
      <p>${T(start ? "Ajoyib! Oldingi darajalar o'tilgan deb belgilandi — xohlasangiz ularni ham takrorlashingiz mumkin." : "Noldan boshlaymiz — har bir qadam puxta va tushunarli bo'ladi!")}</p></div>
      <button class="btn" data-go="#/lessons">${T("Darslarni ko'rish")}</button>`;
  }
});

// ======================= ASOSIY =======================
ROUTES.home = () => {
  ensureDaily();
  const st = S.st, d = S.st.daily && S.st.daily.date === dayKey() ? S.st.daily : null;
  const learned = d ? d.done.length : 0, due = dueWords().length, nx = nextNode(), lv = currentLevel();
  const ann = (S.settings.announcement || "").trim();
  const mon = mondayOf(), today = dayKey();
  const week = WEEKDAYS.map((w, i) => { const k = addDays(mon, i), a = st.activity[k]; return { w, on: a && (a.xp > 0), today: k === today }; });
  $app.innerHTML = `
  <header class="top home-top"><span class="av-edit" data-go="#/profile">${avatar(st.name, S.user.uid)}</span><div class="grow hello"><small>${T("Salom")},</small><b>${esc(st.name)}</b></div>${pills()}</header>
  ${S.be.mode === "demo" ? `<div class="demo">${rich("Demo rejim — `Firebase` ulanmagan. Reyting va admin faqat shu qurilmada.")}</div>` : ""}
  ${ann ? `<div class="card ann">${ic("bell")} <div>${rich(ann)}</div></div>` : ""}
  ${nx ? `<button class="hero-card" style="--c:${nx.level.color}" data-go="${nodeHref(nx)}">
      <div class="hc-txt"><span class="tag">${esc(lvLabel(nx.level))}</span>
      <small>${T(nx.type === "unit" ? `${nx.ui + 1}-dars` : "Daraja yakuni")}</small>
      <h2>${rich(nx.type === "unit" ? nx.unit.title : "Takrorlash testi")}</h2>
      <div class="bar light"><i style="width:${levelPct(nx.level)}%"></i></div>
      <span class="hc-btn">${ic("play")} ${T(st.units[nx.id] && st.units[nx.id].steps ? "Davom ettirish" : "Boshlash")}</span></div>
      ${img("mascot-jump", "hc-img")}</button>`
    : `<button class="hero-card" style="--c:#2ec4a0" data-go="#/certs"><div class="hc-txt"><h2>${T("Barcha darslar tugadi!")}</h2><p>${T("Sertifikatlaringizni oling")}</p></div>${img("diploma", "hc-img")}</button>`}
  ${goalCard()}
  <div class="card week"><div class="row"><h3 class="grow">${T("Haftalik faollik")}</h3><span class="small muted">${T("Rekord")}: ${st.best || 0}</span></div>
    <div class="wk">${week.map(x => `<div class="d ${x.on ? "on" : ""} ${x.today ? "today" : ""}">${x.on ? ICON.flame : ""}<span>${T(x.w)}</span></div>`).join("")}</div></div>
  <button class="card daily" data-go="#/vocab">
    ${img("cards", "dl-img")}
    <div class="grow"><h3>${T("Bugungi")} ${DAILY_WORDS} ${T("ta so'z")}</h3>
    <p class="muted small">${T(learned >= DAILY_WORDS ? "Maqsad bajarildi! Barakalla" : "Yangi so'zlarni yodlang")} · ${T("takrorlash")}: ${due}</p>
    <div class="dwords">${todayWords().map(w => `<span class="dword ${w.done ? "done" : ""}"><span class="e">${esc(w.en)}</span><span class="u">${T(w.uz)}</span></span>`).join("")}</div>
    <div class="bar"><i style="width:${Math.min(100, learned / DAILY_WORDS * 100)}%"></i></div></div>
    ${ring(Math.round(learned / DAILY_WORDS * 100), "var(--teal)", 56, learned + "/" + DAILY_WORDS)}</button>
  ${questsCard()}
  <div class="grid2">
    ${[["#/ustoz", "board", "Ustoz", "Istalgan mavzuni sodda tushuntiradi", "violet"],
      ["#/stats", "calendar", "Tahlil", "Hafta va oy natijalari", "teal"],
      ["#/drill/listen", "headphones", "Tinglash", "Quloqni charxlash mashqi", "blue"],
      ["#/drill/speak", "mic", "Talaffuz", "Gapiring — ilova baholaydi", "amber"],
      ["#/mistakes", "notebook", "Xatolar daftari", st.mistakes.length + " " + t("ta savol"), "pink"],
      ["#/rating", "trophy", "Reyting", "Haftalik TOP", "orange"],
      ["#/media", "headphones", "Kino va podkast", "Darajangizga mos", "violet"], ["#/dict", "cards", "Lug'at", "3000 ta kerakli so'z", "teal"]].map(([h, im, n, s, c]) =>
      `<button class="tile t-${c}" data-go="${h}"><h3>${T(n)}</h3><p>${T(s)}</p>${img(im, "t-img")}</button>`).join("")}
  </div>
  ${nav("home")}`;
  checkReminder();
};

// ======================= DARSLAR (zinapoya yo'li) =======================
ROUTES.lessons = (focus) => {
  const seq = sequence();
  const cur = nextNode();
  let html = `${top("Darslar", null, pills())}
    <div class="lvtabs">${S.content.levels.map(lv => `<button class="lvchip ${levelPct(lv) === 100 ? "full" : ""}" style="--c:${lv.color}" data-act="scrollLv" data-id="${lv.id}">${esc(lv.code)}<small>${levelPct(lv)}%</small></button>`).join("")}</div>`;
  S.content.levels.forEach((lv, li) => {
    const nodes = seq.map((n, i) => ({ n, i })).filter(x => x.n.level.id === lv.id);
    const anyOpen = nodes.some(x => nodeState(seq, x.i) !== "lock");
    const pct = levelPct(lv);
    html += `<section class="lv" id="lv-${lv.id}" style="--c:${lv.color}">
      <div class="lv-banner"><div class="lvbig">${esc(lv.code)}</div><div class="grow"><h2>${esc(lv.title)} <small>· ${T(lv.name || "")}</small></h2>
      <p>${rich(lv.desc || "")}</p><div class="bar light"><i style="width:${pct}%"></i></div>
      <div class="small">${lv.units.length} ${T("ta dars")} · ${pct}%${S.st.levelsDone[lv.id] ? " · 🎓" : ""}</div></div></div>`;
    if (!anyOpen) {
      html += `<div class="lockbox">${ic("lock")}<div><b>${T("Daraja yopiq")}</b><br><span class="small">${T("Oldingi darajani yakunlang yoki daraja testini qayta topshiring")}</span></div></div>
        <details class="peek"><summary>${T("Mavzular ro'yxati")}</summary><ol>${lv.units.map(u => `<li>${rich(u.title)}</li>`).join("")}</ol></details></section>`;
      return;
    }
    html += `<div class="path">`;
    nodes.forEach(({ n, i }, k) => {
      const s = nodeState(seq, i), off = [0, 14, 26, 14, 0, -12][k % 6];
      const r = n.type === "unit" ? S.st.units[n.id] : S.st.revs[lv.id];
      const isCur = cur && cur.id === n.id;
      const sc = s === "lock" ? t("Yopiq") : r && r.best != null ? `${t("Natija")}: ${r.best}%` : r && r.skipped ? t("Test orqali o'tilgan") : t("Boshlash");
      const inner = n.type === "rev" ? img("trophy", "nimg") : s === "done" ? ic("check") : s === "lock" ? ic("lock") : `<b>${n.ui + 1}</b>`;
      html += `<div class="node ${s} ${n.type} ${isCur ? "now" : ""}" style="--off:${off}%" data-act="openNode" data-id="${esc(n.id)}" data-st="${s}" ${isCur ? 'id="now"' : ""}>
        <div class="disc">${inner}${isCur ? `<span class="bubble">${T(r && r.steps ? "Davom" : "Start")}</span>` : ""}</div>
        <div class="nlabel"><small>${n.type === "rev" ? T("Daraja yakuni") : T(`${n.ui + 1}-dars`)}</small>
          <b>${rich(n.type === "unit" ? n.unit.title : "Takrorlash testi va sertifikat")}</b>
          ${n.type === "unit" && n.unit.goal && s !== "lock" ? `<span class="goal">${rich(n.unit.goal)}</span>` : ""}
          <span class="sc">${esc(sc)}</span></div></div>`;
      if (k === 3 && nodes.length > 6) html += `<div class="path-art">${img(li % 2 ? "mascot-think" : "mascot-wave", "float")}</div>`;
    });
    html += `</div></section>`;
  });
  $app.innerHTML = html + nav("lessons");
  const target = focus ? document.getElementById("lv-" + focus) : document.getElementById("now");
  if (target) setTimeout(() => target.scrollIntoView({ block: focus ? "start" : "center" }), 30);
};
ACT.scrollLv = el => { const x = document.getElementById("lv-" + el.dataset.id); if (x) x.scrollIntoView({ behavior: "smooth", block: "start" }); };
ACT.openNode = el => {
  if (el.dataset.st === "lock") return toast("Avval oldingi darsni " + PASS + "% bilan yakunlang");
  const id = el.dataset.id;
  go(id.startsWith("rev:") ? "#/rev/" + id.slice(4) : "#/unit/" + id);
};

// ======================= DARS (UNIT) — 5 qadam =======================
const STEPS = [["words", "So'zlar", "cards"], ["grammar", "Qoida", "book"], ["dialog", "Suhbat", "chat"], ["practice", "Mashq", "puzzle"], ["test", "Test", "target"]];
function markStep(id, step) {
  const r = S.st.units[id] = S.st.units[id] || { best: null, passed: false };
  r.steps = r.steps || {};
  if (!r.steps[step]) { r.steps[step] = 1; save(); }
}
ROUTES.unit = (id, tab) => {
  const f = findUnit(id); if (!f) return go("#/lessons");
  const seq = sequence(), i = seq.findIndex(n => n.id === id);
  if (nodeState(seq, i) === "lock") { toast("Bu dars hali yopiq"); return go("#/lessons"); }
  const u = f.unit, r = S.st.units[id] || {};
  if (!tab) tab = (STEPS.find(([k]) => k !== "test" && !(r.steps || {})[k]) || ["words"])[0];
  if (tab === "test") return unitTest(id);
  if (tab === "practice") return unitPractice(id);
  markStep(id, tab);
  const si = STEPS.findIndex(([k]) => k === tab), next = STEPS[si + 1];
  let body = "";
  if (tab === "words") {
    body = `${u.goal ? `<div class="goalcard">${ic("target")}<div><small>${T("Dars maqsadi")}</small><div>${rich(u.goal)}</div></div></div>` : ""}
      <p class="muted small">${T("Kartani bosing — talaffuzini eshitasiz. Mikrofon bilan o'zingiz aytib ko'ring.")}</p>
      <div class="wgrid">${(u.words || []).map(w => `<div class="wcard" data-act="say" data-t="${esc(w.en)}">
        <div class="em">${esc(w.em || "🔤")}</div><div class="e">${esc(w.en)}</div><div class="u">${T(w.uz)}</div>
        ${w.ex ? `<div class="x">${tw(w.ex)}</div>` : ""}
        <div class="wbtns"><span class="mini">${ICON.sound}</span>${canListen() ? `<button class="mini mic" data-act="pron" data-t="${esc(w.en)}">${ICON.mic}</button>` : ""}</div></div>`).join("")}</div>`;
  } else if (tab === "grammar") {
    const g = u.grammar || {};
    const tb = g.table || [];
    body = `${videoBlock(u)}<div class="card gram"><h3>${rich(g.title || "")}</h3><div class="gtext">${rich(g.text || "")}</div></div>
      ${tb.length ? `<div class="card tblwrap"><table class="gt"><thead><tr>${tb[0].map(c => `<th>${T(c)}</th>`).join("")}</tr></thead>
        <tbody>${tb.slice(1).map(row => `<tr>${row.map(c => `<td>${auto(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      ${(g.examples || []).length ? `<h3 class="sec">${T("Misollar")}</h3><div class="ex-list">${g.examples.map(([en, uz]) => `<div class="exrow" data-act="say" data-t="${esc(en)}"><span class="mini">${ICON.sound}</span><div class="grow"><b class="en">${tw(en)}</b><div class="uz">${T(uz)}</div></div></div>`).join("")}</div>` : ""}
      <button class="btn ghost" data-act="askUstoz" data-q="${esc(g.title ? g.title.replace(/`/g, "") : u.title.replace(/`/g, ""))}">${img("board", "btn-img")} ${T("Ustozdan batafsil so'rash")}</button>`;
  } else if (tab === "dialog") {
    const sp = [...new Set((u.dialog || []).map(d => d.s))], vs = lineVoices(u.dialog || []);
    body = `<p class="muted small">${T("Suhbatni tinglang, keyin har bir gapni o'zingiz takrorlang. Tarjimani yashirib, tushunishingizni sinang.")}</p>
      <div class="row gap-s"><button class="btn sm" data-act="playDialog">${ic("play")} ${T("Hammasini tinglash")}</button>
      <button class="btn sm ghost" data-act="toggleTr">${T("Tarjimani yashirish")}</button><button class="btn sm amber" data-go="#/shadow/${id}">${ICON.mic} Shadowing</button></div>
      <div class="chatbox" id="chat">${(u.dialog || []).map((d, k) => `<div class="msg ${sp.indexOf(d.s) % 2 ? "r" : "l"}" data-k="${k}">
        ${avatar(d.s, d.s)}<div class="bub" data-act="say" data-v="${vs[k]}" data-t="${esc(d.en)}"><small>${esc(d.s)}</small><div class="en">${tw(d.en)}</div><div class="uz">${T(d.uz)}</div></div></div>`).join("")}</div>`;
  }
  $app.innerHTML = `${top("`" + lvLabel(f.level) + "` · " + t(`${seq[i].ui + 1}-dars`), "#/lessons/" + f.level.id, r.best != null ? `<span class="pill">${r.best}%</span>` : "")}
    <h2 class="utitle">${rich(u.title)}</h2>
    ${stepper(id, tab)}
    <div class="ubody">${body}</div>
    <div class="ufoot">${next ? `<button class="btn" data-go="#/unit/${id}/${next[0]}">${T("Keyingi")}: ${T(next[1])} →</button>` : ""}</div>`;
};
// ---------- Video darslik ----------
let VIDEOS = {};
async function loadVideos() { try { const r = await fetch("js/videos.json", { cache: "no-cache" }); if (r.ok) VIDEOS = await r.json(); } catch (e) {} }
const ytQ = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
function vidCard(v, label) {
  if (!v || !v.id) return "";
  const url = "https://www.youtube.com/watch?v=" + v.id;
  return `<a class="vid" href="${url}" target="_blank" rel="noopener" data-id="${esc(v.id)}">
    <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="pl">${ICON.video}</span>
    <span class="vt"><small style="opacity:.8">${T(label)} · ${esc(v.c || "")}</small><br>${esc(v.t || "")}</span></a>`;
}
function videoBlock(u) {
  const v = VIDEOS[u.id] || {}, custom = u.video && (u.video.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];
  const topic = String((u.grammar && u.grammar.title) || u.title).replace(/`/g, "");
  return `<h3 class="sec">${ic("video")} ${T("Video darslik")}</h3>
    ${custom ? vidCard({ id: custom, t: topic, c: "" }, "Ustoz tavsiyasi") : vidCard(v.en, "Ingliz tilida")}
    ${vidCard(v.uz, "O'zbek tilida tushuntirish")}
    <a class="linkrow" href="${ytQ(topic + " English lesson")}" target="_blank" rel="noopener">${ic("video")}<span class="grow">${T("YouTube'da boshqa videolar")}<small>${esc(topic)}</small></span>›</a>
    ${(u.questions || []).length ? `<button class="btn sm ghost" data-act="vidQuiz" data-id="${u.id}" style="margin-bottom:14px">${ic("target")} ${T("Videodan keyin: 3 ta savol")}</button>` : ""}`;
}
ACT.vidQuiz = el => {
  const u = findUnit(el.dataset.id).unit;
  session({ title: "Video bo'yicha savollar", back: `#/unit/${u.id}/grammar`, items: shuffle(u.questions).slice(0, 3).map(q => ({ k: "mcq", ...q })), unit: u.id,
    onFinish: (ok, total) => { addXP(ok * 3); return resultView(Math.round(100 * ok / total), ok, total, ok * 3, "board", "Mavzuni tushunganingizni tekshirdingiz!", `<button class="btn" data-go="#/unit/${u.id}/grammar">${T("Qoidaga qaytish")}</button>`); } });
};
ACT.vid = (el, e) => {
  if (isNative()) return; // ilovada — YouTube ilovasida ochiladi
  e.preventDefault();
  el.outerHTML = `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${el.dataset.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
};
// data-act ishlashi uchun havolalarni ham ushlaymiz
document.addEventListener("click", e => { const a = e.target.closest("a.vid"); if (a && !isNative()) { e.preventDefault(); ACT.vid(a, e); } }, true);

// ---------- Lug'at (3000 so'z) ----------
ROUTES.dict = (lv = "all") => {
  const q = S.tmp.dq || "";
  $app.innerHTML = `${top("Lug'at", "#/vocab", `<span class="pill">${dictWords().length}</span>`)}
    <div class="dict-search"><input class="input" id="dq" placeholder="${T("Qidirish: inglizcha yoki o'zbekcha…")}" value="${esc(q)}" autocomplete="off">
    <div class="chips" style="margin-top:10px">${["all", "A1", "A2", "B1", "B2"].map(l => `<button class="chip ${lv === l ? "on" : ""}" data-go="#/dict/${l}">${l === "all" ? T("Hammasi") : l}</button>`).join("")}</div></div>
    <div class="card" id="dl"></div>`;
  const inp = document.getElementById("dq"), box = document.getElementById("dl");
  const draw = () => {
    const v = inp.value.trim().toLowerCase(); S.tmp.dq = inp.value;
    let list = dictWords().filter(w => lv === "all" || w.lv === lv);
    if (v) list = list.filter(w => w.key.includes(v) || w.uz.toLowerCase().includes(v) || t(w.uz).toLowerCase().includes(v));
    const shown = list.slice(0, 200);
    box.innerHTML = shown.map(w => `<div class="wordrow" data-act="say" data-t="${esc(w.en)}"><span class="badge">${w.lv}</span>
      <div class="grow"><div class="e">${esc(w.en)}</div><div class="u">${T(w.uz)}</div></div>
      <button class="mini" data-act="addWord" data-k="${esc(w.key)}">${S.st.words[w.key] ? ICON.check : "+"}</button></div>`).join("")
      + (list.length > 200 ? `<p class="center muted small">${T("Yana")} ${list.length - 200} ${T("ta — qidiruvdan foydalaning")}</p>` : "")
      || `<p class="center muted">${T("Topilmadi")}</p>`;
  };
  inp.oninput = draw; draw();
};
ACT.addWord = (el, e) => {
  e.stopPropagation();
  const k = el.dataset.k; if (S.st.words[k]) return;
  S.st.words[k] = { box: 0, due: addDays(dayKey(), 1), learned: dayKey() }; act().words++; addXP(2); save();
  el.innerHTML = ICON.check; toast("Takrorlash ro'yxatiga qo'shildi");
};

// ---------- Kino, serial, podkastlar ----------
ROUTES.media = (lv) => {
  const cur = lv || (currentLevel() || {}).code || "A1";
  const lvls = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
  const list = MEDIA.filter(m => m.lv === cur);
  $app.innerHTML = `${top("Kino va podkastlar", "#/more")}
    <div class="banner t-blue">${img("headphones", "b-img")}<div><h3>${T("Tinglab o'rganing")}</h3><p>${T("Darajangizga mos kino, serial, podkast va kanallar. Har kuni 15 daqiqa — tinglash tez rivojlanadi.")}</p></div></div>
    <div class="chips">${lvls.map(l => `<button class="chip ${cur === l ? "on" : ""}" data-go="#/media/${l}">${l}</button>`).join("")}</div>
    ${list.map(m => `<a class="card media-card" href="${esc(m.u)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">
      <div class="mi">${m.e}</div><div class="grow"><h3>${esc(m.t)}</h3><p>${T(m.d)}</p><div class="tags"><span class="badge">${T(KINDS[m.k])}</span><span class="badge">${m.lv}</span></div></div></a>`).join("")
      || `<div class="card center muted">${T("Bu daraja uchun tavsiyalar tez orada")}</div>`}
    <div class="card tip">${img("mascot-think", "tip-img")}<div><h3>${T("Qanday ko'rish kerak?")}</h3>${TIPS.map(x => `<div class="small" style="margin:4px 0">• ${T(x)}</div>`).join("")}</div></div>`;
};

function stepper(id, tab) {
  const r = S.st.units[id] || {}, done = r.steps || {};
  return `<div class="stepper">${STEPS.map(([k, l, i], n) => `<button class="stp ${k === tab ? "on" : ""} ${done[k] || (k === "test" && r.passed) ? "done" : ""}" data-go="#/unit/${id}/${k}">
    <span class="dot">${(done[k] || (k === "test" && r.passed)) && k !== tab ? ICON.check : ICON[i]}</span><span>${T(l)}</span></button>`).join("")}</div>`;
}
ACT.toggleTr = el => { const c = document.getElementById("chat"); c.classList.toggle("hidetr"); el.textContent = t(c.classList.contains("hidetr") ? "Tarjimani ko'rsatish" : "Tarjimani yashirish"); };
ACT.playDialog = async el => {
  if (S.tmp.playing) { S.tmp.playing = false; stopSpeak(); return; }
  S.tmp.playing = true;
  const msgs = [...document.querySelectorAll("#chat .msg")];
  for (const m of msgs) {
    if (!S.tmp.playing || !document.body.contains(m)) break;
    msgs.forEach(x => x.classList.remove("speaking")); m.classList.add("speaking");
    m.scrollIntoView({ block: "nearest", behavior: "smooth" });
    await speakWait(m.querySelector(".en").textContent, m.querySelector(".bub").dataset.v);
    await new Promise(r => setTimeout(r, 350));
  }
  msgs.forEach(x => x.classList.remove("speaking")); S.tmp.playing = false;
};

// ---------- Mashq va test elementlari ----------
function distract(pool, right, key, n = 3) { return shuffle(pool.filter(x => x[key] !== right[key])).slice(0, n); }
function vocabMcq(w, pool) {
  const o = shuffle([w.uz, ...distract(pool, w, "uz").map(x => x.uz)]);
  return { k: "mcq", q: `\`${w.en}\` — tarjimasi?`, uz: 1, o, a: o.indexOf(w.uz), uzOpts: true, say: w.en };
}
function revVocabMcq(w, pool) {
  const o = shuffle([w.en, ...distract(pool, w, "en").map(x => x.en)]);
  return { k: "mcq", q: `"${w.uz}" inglizcha qanday?`, uz: 1, o, a: o.indexOf(w.en) };
}
function picItem(w, pool) { const o = shuffle([w.en, ...distract(pool, w, "en").map(x => x.en)]); return { k: "pic", em: w.em || "🔤", uz: w.uz, o, a: o.indexOf(w.en) }; }
function listenItem(w, pool) { const o = shuffle([w.en, ...distract(pool, w, "en").map(x => x.en)]); return { k: "listen", say: w.en, o, a: o.indexOf(w.en) }; }
function sentences(u) { return [...(u.grammar?.examples || []).map(([en, uz]) => ({ en, uz })), ...(u.dialog || []).map(d => ({ en: d.en, uz: d.uz })), ...(u.order || [])].filter(s => s.en.split(" ").length <= 12); }
function practiceItems(u, li) {
  const W = u.words || [], pool = W.length >= 4 ? W : allWords();
  const items = [];
  if (W.length >= 4) items.push({ k: "match", pairs: shuffle(W).slice(0, 5).map(w => [w.en, w.uz]) });
  const rest = [];
  shuffle(W).slice(0, 2).forEach(w => rest.push(picItem(w, pool)));
  shuffle(W).slice(0, 2).forEach(w => rest.push(listenItem(w, pool)));
  shuffle(W).slice(0, 1).forEach(w => rest.push(revVocabMcq(w, pool)));
  (u.order || []).forEach(o => rest.push({ k: "order", ...o }));
  (u.fill || []).forEach(f => rest.push({ k: "fill", ...f }));
  const sn = shuffle(sentences(u));
  if (li >= 3) sn.slice(0, 2).forEach(s => rest.push({ k: "dict", ...s }));
  else shuffle(W).slice(0, 1).forEach(w => rest.push({ k: "dict", en: w.en, uz: w.uz }));
  if (canListen()) sn.slice(2, 4).forEach(s => rest.push({ k: "speak", ...s }));
  return [...items, ...shuffle(rest)];
}
function unitPractice(id) {
  const f = findUnit(id), u = f.unit, li = S.content.levels.indexOf(f.level);
  markStep(id, "practice");
  session({
    title: "Mashq", back: `#/unit/${id}/dialog`, items: practiceItems(u, li), unit: id,
    onFinish: (ok, total) => {
      const gained = ok * 3; addXP(gained);
      return resultView(Math.round(100 * ok / Math.max(1, total)), ok, total, gained, "mascot-jump",
        "Mashq yakunlandi! Endi testni topshirib, keyingi zinani oching.",
        `<button class="btn" data-go="#/unit/${id}/test">${T("Testni boshlash")} →</button><div class="gap"></div>
         <button class="btn ghost" data-go="#/unit/${id}/practice">${ic("replay")} ${T("Yana mashq qilish")}</button>`);
    }
  });
}
function unitTest(id) {
  const f = findUnit(id), u = f.unit, W = u.words || [], pool = allWords().length > 8 ? allWords() : W;
  const items = [
    ...(u.questions || []).map(q => ({ k: "mcq", ...q })),
    ...shuffle(W).slice(0, 3).map(w => vocabMcq(w, W.length >= 4 ? W : pool)),
    ...shuffle(u.order || []).slice(0, 1).map(o => ({ k: "order", ...o })),
    ...shuffle(u.fill || []).slice(0, 1).map(x => ({ k: "fill", ...x })),
    ...shuffle(W).slice(0, 1).map(w => listenItem(w, W.length >= 4 ? W : pool))
  ];
  markStep(id, "test");
  session({ title: "Test", back: `#/unit/${id}/practice`, items: shuffle(items), unit: id, graded: true,
    onFinish: (ok, total) => finishGate("unit", id, ok, total, f.level) });
}
ROUTES.rev = (levelId) => {
  const lv = S.content.levels.find(l => l.id === levelId); if (!lv) return go("#/lessons");
  const seq = sequence(), i = seq.findIndex(n => n.id === "rev:" + levelId);
  if (nodeState(seq, i) === "lock") { toast("Avval darajadagi barcha darslarni yakunlang"); return go("#/lessons"); }
  if (S.tmp.revIntro !== levelId) {
    S.tmp.revIntro = levelId;
    $app.innerHTML = `${top("`" + lvLabel(lv) + "`", "#/lessons/" + lv.id)}<div class="hero">${img("trophy", "mascot float")}<h1>${T("Daraja yakuniy testi")}</h1>
      <p class="muted">${T("Darajadagi barcha mavzulardan savollar. Kamida")} ${PASS}% ${T("to'plasangiz, daraja yakunlanadi va sertifikat beriladi.")}</p></div>
      <button class="btn amber" data-act="startRev" data-id="${lv.id}">${T("Testni boshlash")}</button>`;
    return;
  }
  S.tmp.revIntro = null;
  const words = lv.units.flatMap(u => u.words || []);
  const items = [];
  lv.units.forEach(u => { const q = shuffle(u.questions || [])[0]; if (q) items.push({ k: "mcq", ...q, unit: u.id }); });
  shuffle(lv.units.flatMap(u => (u.fill || []).map(x => ({ k: "fill", ...x, unit: u.id })))).slice(0, 3).forEach(x => items.push(x));
  shuffle(lv.units.flatMap(u => (u.order || []).map(x => ({ k: "order", ...x, unit: u.id })))).slice(0, 2).forEach(x => items.push(x));
  shuffle(words).slice(0, 3).forEach(w => items.push(vocabMcq(w, words)));
  shuffle(words).slice(0, 1).forEach(w => items.push(listenItem(w, words)));
  session({ title: "`" + lv.code + "` — " + t("Yakuniy test"), back: "#/lessons/" + lv.id, items: shuffle(items), graded: true,
    onFinish: (ok, total) => finishGate("rev", levelId, ok, total, lv) });
};
ACT.startRev = el => { S.tmp.revIntro = el.dataset.id; ROUTES.rev(el.dataset.id); };
function resultView(pct, ok, total, gained, art, msg, buttons) {
  return `<div class="hero result">${img(art, "mascot float")}${ring(pct, pct >= PASS ? "var(--teal)" : "var(--amber)", 120)}
    <p class="big">${ok} / ${total} ${T("to'g'ri")} · <span class="xpgain">+${gained} XP</span></p>
    <p>${T(msg)}</p></div>${buttons}`;
}
function finishGate(type, id, ok, total, lv) {
  const pct = Math.round(100 * ok / total), passed = pct >= PASS;
  const bucket = type === "unit" ? S.st.units : S.st.revs;
  const prev = bucket[id] || {};
  const firstPass = passed && (!prev.passed || prev.skipped);
  bucket[id] = { ...prev, best: Math.max(prev.best || 0, pct), passed: !!prev.passed || passed, attempts: (prev.attempts || 0) + 1, last: dayKey() };
  if (prev.skipped && passed) delete bucket[id].skipped;
  let gained = ok * 10 + (firstPass ? 50 : 0), cert = false;
  if (type === "rev" && passed && !S.st.levelsDone[id]) { S.st.levelsDone[id] = dayKey(); gained += 200; cert = true; }
  if (passed && type === "unit") act().lessons = (act().lessons || 0) + 1;
  addXP(gained); save(true);
  const nx = nextNode();
  return resultView(pct, ok, total, gained, passed ? (cert ? "diploma" : "mascot-jump") : "mascot-think",
    passed ? (cert ? "Tabriklaymiz! Daraja yakunlandi — sertifikat tayyor!" : "Barakalla! Keyingi zina ochildi.") : `O'tish uchun kamida ${PASS}% kerak. Xatolar daftarga yozildi — qoidani qayta ko'rib, yana urinib ko'ring!`,
    (cert ? `<button class="btn amber" data-go="#/certs">${T("Sertifikatni olish")}</button><div class="gap"></div>` : "")
    + (passed && nx ? `<button class="btn" data-go="${nodeHref(nx)}">${T("Keyingi dars")} →</button>`
      : !passed ? `<button class="btn" data-go="${type === "unit" ? "#/unit/" + id + "/test" : "#/rev/" + id}">${ic("replay")} ${T("Qayta topshirish")}</button>
        ${type === "unit" ? `<div class="gap"></div><button class="btn ghost" data-go="#/unit/${id}/grammar">${T("Qoidani qayta o'qish")}</button>` : ""}` : "")
    + `<div class="gap"></div><button class="btn ghost" data-go="#/lessons/${lv.id}">${T("Darslar yo'li")}</button>`);
}

// ======================= MASHQ DVIGATELI =======================
// Turlar: mcq, pic, listen, match, order, fill, dict, speak
function session(cfg) {
  const st = { i: 0, ok: 0, total: 0, res: [] };
  if (!cfg.items.length) { $app.innerHTML = top(cfg.title, cfg.back) + `<div class="card center">${T("Savollar yo'q")}</div>`; return; }
  document.body.classList.add("ex-mode");
  const draw = () => {
    const it = cfg.items[st.i];
    $app.innerHTML = `<div class="ex">
      <div class="ex-top">${cfg.back !== null ? `<button class="x" data-go="${cfg.back || "#/home"}">${ICON.close}</button>` : ""}
        <div class="bar grow"><i style="width:${st.i / cfg.items.length * 100}%"></i></div><b class="small">${st.i + 1}/${cfg.items.length}</b></div>
      <div class="ex-body" id="exb"></div>
      <div class="ex-foot" id="exf"><button class="btn" id="chk" disabled>${T("Tekshirish")}</button></div></div>`;
    window.scrollTo(0, 0);
    const R = EXR[it.k] || EXR.mcq;
    let checker = null;
    const chk = document.getElementById("chk");
    const ready = (fn, auto) => { checker = fn; chk.disabled = !fn; if (auto && fn) chk.click(); };
    chk.onclick = () => { if (checker) done(checker()); };
    R(it, document.getElementById("exb"), ready, () => skip());
  };
  const skip = () => { st.i++; next(); };
  const done = ({ right, ans }) => {
    const it = cfg.items[st.i];
    st.total++; if (right) st.ok++;
    st.res.push({ item: it, right });
    beep(right);
    if (!cfg.noMistakes) {
      const a = act(); a.total++; if (right) a.correct++;
      if (!right && it.k !== "speak" && it.k !== "match") addMistake(it, cfg.unit); else if (cfg.mistakeMode && right) removeMistake(it);
    }
    const last = st.i === cfg.items.length - 1;
    const f = document.getElementById("exf");
    document.querySelector(".ex-body").classList.add("locked");
    f.className = "ex-foot " + (right ? "good" : "bad");
    f.innerHTML = `<div class="fbhead">${right ? ICON.check : ICON.close}<b>${T(right ? shuffle(["To'g'ri!", "Zo'r!", "Barakalla!", "Ajoyib!"])[0] : "Noto'g'ri")}</b></div>
      ${!right && ans ? `<div class="fbans">${T("To'g'ri javob")}: ${ans}</div>` : ""}${it.e ? `<div class="fbans">${rich(it.e)}</div>` : ""}
      <button class="btn ${right ? "" : "red"}" id="nx">${T(last ? "Natijani ko'rish" : "Davom etish")}</button>`;
    document.getElementById("nx").onclick = () => { st.i++; next(); };
  };
  const next = () => {
    if (st.i >= cfg.items.length) {
      save(); document.body.classList.remove("ex-mode");
      $app.innerHTML = top(cfg.title, cfg.back === null ? null : cfg.back || "#/home") + cfg.onFinish(st.ok, Math.max(1, st.total), st.res);
      window.scrollTo(0, 0); return;
    }
    draw();
  };
  draw();
}
const sayBtn = (text, big) => `<button class="say ${big ? "big" : ""}" data-act="say" data-t="${esc(text)}">${ICON.sound}</button>`;
function optList(root, it, ready, render = o => esc(o)) {
  root.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    root.querySelectorAll(".opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    const k = +b.dataset.k;
    ready(() => {
      root.querySelectorAll(".opt").forEach(x => { const kk = +x.dataset.k; if (kk === it.a) x.classList.add("ok"); else if (kk === k) x.classList.add("bad"); });
      return { right: k === it.a, ans: render(it.o[it.a]) };
    });
  });
}
const EXR = {
  mcq(it, root, ready) {
    root.innerHTML = `<div class="ex-kind">${ic("target")} ${T(it.uz ? "Savolga javob bering" : "To'g'ri variantni tanlang")}</div>
      <div class="q">${it.say ? sayBtn(it.say) : ""}${qtext(it)}</div>
      <div class="opts">${it.o.map((o, k) => `<button class="opt" data-k="${k}"><span class="key">${k + 1}</span>${otext(it, o)}</button>`).join("")}</div>`;
    if (it.say) speak(it.say);
    optList(root, it, ready, o => otext(it, o));
  },
  pic(it, root, ready) {
    root.innerHTML = `<div class="ex-kind">${ic("cards")} ${T("Rasmga mos so'zni tanlang")}</div>
      <div class="picbox"><div class="pem">${esc(it.em)}</div><div class="muted">${T(it.uz)}</div></div>
      <div class="opts grid">${it.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>`;
    optList(root, it, ready);
  },
  listen(it, root, ready) {
    root.innerHTML = `<div class="ex-kind">${ic("sound")} ${T("Tinglang va eshitganingizni tanlang")}</div>
      <div class="center listen-box">${sayBtn(it.say, true)}<button class="say slow" data-act="saySlow" data-t="${esc(it.say)}">🐢</button></div>
      <div class="opts grid">${it.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>`;
    setTimeout(() => speak(it.say), 250);
    optList(root, it, ready);
  },
  match(it, root, ready) {
    const L = shuffle(it.pairs.map((p, i) => ({ i, s: p[0] }))), Rr = shuffle(it.pairs.map((p, i) => ({ i, s: p[1] })));
    root.innerHTML = `<div class="ex-kind">${ic("puzzle")} ${T("Juftliklarni toping")}</div>
      <div class="match"><div>${L.map(x => `<button class="mt" data-side="l" data-i="${x.i}">${esc(x.s)}</button>`).join("")}</div>
      <div>${Rr.map(x => `<button class="mt" data-side="r" data-i="${x.i}">${T(x.s)}</button>`).join("")}</div></div>`;
    let sel = null, errors = 0, left = it.pairs.length;
    root.querySelectorAll(".mt").forEach(b => b.onclick = () => {
      if (b.classList.contains("ok")) return;
      if (b.dataset.side === "l") speak(b.textContent);
      if (!sel || sel.dataset.side === b.dataset.side) { root.querySelectorAll(".mt.sel").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = b; return; }
      if (sel.dataset.i === b.dataset.i) {
        [sel, b].forEach(x => { x.classList.remove("sel"); x.classList.add("ok"); }); left--;
        if (!left) ready(() => ({ right: errors <= 1, ans: "" }), true);
      } else {
        errors++; [sel, b].forEach(x => { x.classList.add("bad"); setTimeout(() => x.classList.remove("bad", "sel"), 450); });
      }
      sel = null;
    });
  },
  order(it, root, ready) {
    const toks = it.en.split(/\s+/), pool = shuffle(toks.map((w, i) => ({ w, i })));
    const picked = [];
    const draw = () => {
      root.innerHTML = `<div class="ex-kind">${ic("puzzle")} ${T("So'zlardan gap tuzing")}</div>
        <div class="q uzq">${T(it.uz)}</div>
        <div class="answer-line">${picked.map((p, k) => `<button class="tok on" data-k="${k}">${esc(p.w)}</button>`).join("") || `<span class="muted small">${T("So'zlarni ketma-ket bosing")}</span>`}</div>
        <div class="tokpool">${pool.map((p, k) => `<button class="tok ${picked.includes(p) ? "used" : ""}" data-p="${k}">${esc(p.w)}</button>`).join("")}</div>`;
      root.querySelectorAll(".tok[data-p]").forEach(b => b.onclick = () => { const p = pool[+b.dataset.p]; if (picked.includes(p)) return; picked.push(p); speak(p.w); draw(); });
      root.querySelectorAll(".tok[data-k]").forEach(b => b.onclick = () => { picked.splice(+b.dataset.k, 1); draw(); });
      ready(picked.length === toks.length ? () => {
        const right = norm(picked.map(p => p.w).join(" ")) === norm(it.en);
        speak(it.en);
        return { right, ans: `<b class="en">${esc(it.en)}</b>` };
      } : null);
    };
    draw();
  },
  fill(it, root, ready) {
    const [a, b] = it.s.split("___");
    root.innerHTML = `<div class="ex-kind">${ic("pencil")} ${T("Bo'sh joyni to'ldiring")}</div>
      <div class="fillq">${esc(a)}<input id="fi" autocomplete="off" autocapitalize="off" spellcheck="false" class="fillin">${esc(b || "")}</div>
      ${it.uz ? `<div class="muted center">${T(it.uz)}</div>` : ""}`;
    const inp = document.getElementById("fi");
    inp.focus();
    const check = () => {
      const alts = String(it.a).split("/").map(norm), v = norm(inp.value);
      const right = alts.includes(v);
      inp.classList.add(right ? "ok" : "bad"); inp.disabled = true;
      speak(it.s.replace("___", String(it.a).split("/")[0]).replace(/\(.*?\)/g, ""));
      return { right, ans: `<b class="en">${esc(String(it.a).split("/")[0])}</b>` };
    };
    inp.oninput = () => ready(inp.value.trim() ? check : null);
    inp.onkeydown = e => { if (e.key === "Enter" && inp.value.trim()) document.getElementById("chk").click(); };
  },
  dict(it, root, ready) {
    root.innerHTML = `<div class="ex-kind">${ic("sound")} ${T("Tinglang va yozing (diktant)")}</div>
      <div class="center listen-box">${sayBtn(it.en, true)}<button class="say slow" data-act="saySlow" data-t="${esc(it.en)}">🐢</button></div>
      <textarea id="di" class="dictin" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T("Eshitganingizni inglizcha yozing…")}"></textarea>`;
    setTimeout(() => speak(it.en), 250);
    const inp = document.getElementById("di");
    inp.oninput = () => ready(inp.value.trim() ? () => {
      const right = similarity(inp.value, it.en) >= 0.88; inp.disabled = true;
      return { right, ans: `<b class="en">${esc(it.en)}</b><br><span class="muted">${T(it.uz || "")}</span>` };
    } : null);
  },
  speak(it, root, ready, skip) {
    root.innerHTML = `<div class="ex-kind">${ic("mic")} ${T("Gapni ovoz chiqarib ayting")}</div>
      <div class="q">${sayBtn(it.en)}<b class="en">${esc(it.en)}</b><div class="muted small">${T(it.uz || "")}</div></div>
      <div class="center"><button class="micbig" id="mic">${ICON.mic}</button><div id="heard" class="muted small"></div></div>
      <button class="btn ghost sm" id="skipm">${T("Hozir gapira olmayman")}</button>`;
    document.getElementById("skipm").onclick = skip;
    document.getElementById("mic").onclick = async e => {
      const b = e.currentTarget; b.classList.add("rec");
      try {
        const res = await listen(); b.classList.remove("rec");
        const best = Math.max(0, ...res.map(r => similarity(r, it.en)));
        S.st.pron.total++; if (best >= 0.7) S.st.pron.ok++;
        document.getElementById("heard").innerHTML = `${T("Eshitildi")}: "${esc(res[0] || "—")}" · ${Math.round(best * 100)}%`;
        ready(() => ({ right: best >= 0.7, ans: `<b class="en">${esc(it.en)}</b>` }), true);
      } catch (err) { b.classList.remove("rec"); toast(err.message || "Mikrofon xatosi"); }
    };
  }
};
ACT.saySlow = el => speak(el.dataset.t, "f", 0.6);

// ======================= XATOLAR DAFTARI =======================
function mKey(it) { return (it.k + "|" + (it.q || it.en || it.s || it.say || it.em || "") + "|" + (it.o || []).join("|")).slice(0, 300); }
function addMistake(it, unit) {
  const k = mKey(it), m = S.st.mistakes.find(x => x.k === k);
  if (m) { m.n++; m.d = dayKey(); return; }
  const copy = JSON.parse(JSON.stringify(it)); delete copy.lv;
  S.st.mistakes.unshift({ k, it: copy, unit: it.unit || unit || null, n: 1, d: dayKey() });
  S.st.mistakes = S.st.mistakes.slice(0, 200);
}
function removeMistake(it) { S.st.mistakes = S.st.mistakes.filter(x => x.k !== mKey(it)); }
function mistakeText(m) {
  const it = m.it || {};
  if (it.k === "order" || it.k === "dict") return { q: T(it.uz || ""), a: `<b class="en">${esc(it.en)}</b>` };
  if (it.k === "fill") return { q: esc(it.s), a: `<b class="en">${esc(String(it.a).split("/")[0])}</b>` };
  if (it.k === "listen") return { q: "🔊 " + esc(it.say), a: esc(it.say) };
  if (it.k === "pic") return { q: esc(it.em) + " " + T(it.uz), a: esc(it.o[it.a]) };
  return { q: qtext(it), a: otext(it, it.o[it.a]) };
}
ROUTES.mistakes = (mode) => {
  const ms = S.st.mistakes.filter(m => m.it);
  if (mode === "practice" && ms.length) {
    return session({ title: "Xatolar ustida ishlash", back: "#/mistakes", mistakeMode: true,
      items: shuffle(ms).slice(0, 10).map(m => ({ ...m.it, unit: m.unit })),
      onFinish: (ok, total) => { addXP(ok * 5); return resultView(Math.round(100 * ok / total), ok, total, ok * 5, "notebook", "To'g'ri javob berilgan savollar daftardan o'chirildi.", `<button class="btn" data-go="#/mistakes">${T("Daftarga qaytish")}</button>`); } });
  }
  $app.innerHTML = `${top("Xatolar daftari")}
    <div class="banner t-pink">${img("notebook", "b-img")}<div><h3>${ms.length} ${T("ta savol")}</h3><p>${T("Testlarda xato qilingan savollar shu yerga yig'iladi. To'g'ri javob bersangiz, daftardan o'chadi.")}</p></div></div>
    ${ms.length ? `<button class="btn amber" data-go="#/mistakes/practice">${T("Mashq qilish")} (${Math.min(10, ms.length)})</button><div class="gap"></div>
      <div class="card">${ms.slice(0, 60).map(m => { const x = mistakeText(m); return `<div class="wordrow"><div class="grow"><div>${x.q}</div>
      <div class="small ok-txt">✓ ${x.a}</div></div><span class="badge">×${m.n}</span></div>`; }).join("")}</div>`
      : `<div class="card center">${img("mascot-jump", "mascot-sm")}<p>${T("Daftar bo'sh. Barakalla!")}</p></div>`}`;
};

// ======================= TINGLASH / TALAFFUZ mashqlari =======================
ROUTES.drill = (kind = "listen") => {
  const us = openUnits(); const W = us.flatMap(u => u.words || []), sn = shuffle(us.flatMap(u => sentences(u)));
  if (!W.length) return go("#/home");
  let items = [];
  if (kind === "speak") {
    if (!canListen()) {
      $app.innerHTML = `${top("Talaffuz")}<div class="card center">${img("mic", "mascot-sm")}<p>${T("Bu qurilmada ovozni tanish mavjud emas. Android ilovasi yoki Chrome brauzerida ishlaydi.")}</p></div>`; return;
    }
    items = [...shuffle(W).slice(0, 4).map(w => ({ k: "speak", en: w.en, uz: w.uz })), ...sn.slice(0, 4).map(s => ({ k: "speak", ...s }))];
  } else {
    const lvl = S.content.levels.indexOf(currentLevel());
    items = [...shuffle(W).slice(0, 4).map(w => listenItem(w, W)), ...shuffle(W).slice(0, 2).map(w => ({ k: "dict", en: w.en, uz: w.uz })),
      ...sn.slice(0, lvl >= 2 ? 3 : 1).map(s => ({ k: "dict", ...s }))];
  }
  session({ title: kind === "speak" ? "Talaffuz" : "Tinglash", back: "#/home", items: shuffle(items),
    onFinish: (ok, total) => { act().drills = (act().drills || 0) + 1; addXP(ok * 3); return resultView(Math.round(100 * ok / total), ok, total, ok * 3, kind === "speak" ? "mic" : "headphones", "Har kuni bir oz tinglash va gapirish — tez natija beradi!",
      `<button class="btn" data-go="#/drill/${kind}">${ic("replay")} ${T("Yana")}</button><div class="gap"></div><button class="btn ghost" data-go="#/home">${T("Bosh sahifa")}</button>`); } });
};

// ======================= LUG'AT (SRS) =======================
function dueWords() {
  const today = dayKey();
  return Object.entries(S.st.words).filter(([, w]) => w.due <= today && w.box < SRS.length).map(([k]) => k);
}
function ensureDaily() {
  const today = dayKey();
  if (S.st.daily && S.st.daily.date === today) return S.st.daily;
  const pool = allWords().filter(w => !S.st.words[w.key] && w.en.length > 1);
  const lw = new Set(allWords().map(w => w.key));
  const code = (currentLevel() || {}).code || "A1", tl = { A0: "A1", A1: "A1", A2: "A2", B1: "B1" }[code] || "B2";
  const dictAll = dictWords().filter(w => !lw.has(w.key) && !S.st.words[w.key]);
  const dict = [...shuffle(dictAll.filter(w => w.lv === tl)), ...dictAll.filter(w => w.lv !== tl)];
  const pick = [...pool.filter(w => w.open), ...dict, ...pool.filter(w => !w.open)].slice(0, DAILY_WORDS).map(w => w.key);
  S.st.daily = { date: today, ids: pick, done: [] }; save();
  return S.st.daily;
}
function todayWords() { const d = S.st.daily; if (!d) return []; return d.ids.map(k => ({ ...wordByKey(k), done: d.done.includes(k) })); }
let DICTW = null;
function dictWords() { return DICTW || (DICTW = dictionary().map(w => ({ ...w, key: w.en.toLowerCase(), em: "" }))); }
function wordByKey(k) { return allWords().find(w => w.key === k) || dictWords().find(w => w.key === k) || { en: k, uz: "", ex: "", em: "🔤" }; }
ROUTES.vocab = () => {
  const d = ensureDaily(), due = dueWords(), total = Object.keys(S.st.words).length;
  const mastered = Object.values(S.st.words).filter(w => w.box >= 4).length;
  const week = []; const mon = mondayOf();
  for (let i = 0; i < 7; i++) { const k = addDays(mon, i); week.push((S.st.activity[k] || {}).words || 0); }
  const mx = Math.max(5, ...week);
  $app.innerHTML = `${top("Mening lug'atim", null, pills())}
  <button class="banner t-violet" data-go="#/learn/new">${img("cards", "b-img")}<div class="grow"><small>${T("Bugungi yangi so'zlar")}</small><h2>${d.done.length} / ${d.ids.length || DAILY_WORDS}</h2>
    <p>${T(d.ids.length && d.done.length >= d.ids.length ? "Bugungi maqsad bajarildi ✓" : "Yodlashni boshlash")} →</p></div></button>
  ${d.ids.length ? `<div class="todaygrid">${todayWords().map(w => `<div class="wcard" data-act="say" data-t="${esc(w.en)}">${w.em ? `<div class="em">${esc(w.em)}</div>` : `<div class="em lt">${esc(w.en[0].toUpperCase())}</div>`}<div class="e">${esc(w.en)}</div><div class="u">${T(w.uz)}</div>${w.done ? `<div class="x">✓ ${T("yodlandi")}</div>` : ""}</div>`).join("")}</div>` : ""}
  <button class="banner t-pink" data-go="#/learn/review">${img("calendar", "b-img")}<div class="grow"><small>${T("Takrorlash (1-3-7-14-30 kun tizimi)")}</small><h2>${due.length} ${T("ta so'z")}</h2>
    <p>${T(due.length ? "Bugun takrorlash kerak" : "Hozircha takrorlash yo'q")}</p></div></button>
  <div class="stats"><div class="stat"><b>${total}</b><span>${T("Barcha so'zlar")}</span></div><div class="stat"><b>${mastered}</b><span>${T("To'liq o'zlashtirilgan")}</span></div><div class="stat"><b>${allWords().length}</b><span>${T("Kursdagi so'zlar")}</span></div></div>
  <div class="card"><h3>${T("Shu hafta yodlangan so'zlar")}</h3>
    <div class="chart">${week.map(v => `<div class="c"><em>${v || ""}</em><i style="height:${v / mx * 100}%"></i></div>`).join("")}</div>
    <div class="chart-l">${WEEKDAYS.map(w => `<span>${T(w)}</span>`).join("")}</div></div>
  <div class="card row"><span class="ibox">${ICON.bell}</span><div class="grow"><h3>${T("Kunlik eslatma")}</h3><div class="muted small">${T(S.st.remindOn ? "Har kuni soat " + S.st.reminder + " da" : "O'chirilgan")}</div></div>
    <button class="btn sm ghost" data-go="#/settings">${T("Sozlash")}</button></div>
  <div class="row"><button class="btn" data-go="#/dict">${ic("book")} ${T("Lug'at")} (${dictWords().length})</button><button class="btn ghost" data-go="#/words">${T("Mening so'zlarim")}</button></div>
  ${nav("vocab")}`;
};
ROUTES.words = () => {
  const list = Object.entries(S.st.words).sort((a, b) => (b[1].learned || "").localeCompare(a[1].learned || ""));
  $app.innerHTML = `${top("Barcha so'zlar", "#/vocab")}
    <div class="card">${list.length ? list.map(([k, w]) => { const x = wordByKey(k); return `<div class="wordrow" data-act="say" data-t="${esc(x.en)}"><span class="wem">${esc(x.em || "🔤")}</span>
      <div class="grow"><div class="e">${esc(x.en)}</div><div class="u">${T(x.uz)}</div></div><span class="badge">${w.box >= 4 ? "✓" : (w.box + 1) + "/5"}</span></div>`; }).join("")
      : `<div class="center muted">${T("Hali so'z yodlanmagan")}</div>`}</div>`;
};
ROUTES.learn = (mode) => {
  const d = ensureDaily();
  let queue = mode === "review" ? shuffle(dueWords()) : d.ids.filter(k => !d.done.includes(k));
  if (!queue.length) {
    $app.innerHTML = `${top(mode === "review" ? "Takrorlash" : "Yangi so'zlar", "#/vocab")}<div class="hero">${img("mascot-jump", "mascot float")}
      <h2>${T(mode === "review" ? "Takrorlash uchun so'z qolmadi" : (d.ids.length ? "Bugungi 5 ta so'z yodlandi!" : "Yangi so'zlar tugadi"))}</h2>
      <p class="muted">${T("Ertaga yana davom etamiz.")}</p></div><button class="btn" data-go="#/vocab">${T("Lug'atga qaytish")}</button>`;
    return;
  }
  let flipped = false;
  const draw = () => {
    const k = queue[0], w = wordByKey(k);
    $app.innerHTML = `${top(mode === "review" ? "Takrorlash" : "Yangi so'zlar", "#/vocab", `<span class="pill">${queue.length}</span>`)}
      <div class="flash ${flipped ? "flipped" : ""}" id="fl"><div class="fem">${w.em ? esc(w.em) : `<span class="lt">${esc(w.en[0].toUpperCase())}</span>`}</div><div class="w">${esc(w.en)}</div>
      ${flipped ? `<div class="tr">${T(w.uz)}</div>${w.ex ? `<div class="ex">${tw(w.ex)}</div>` : ""}` : `<div class="muted small hint">${T("Tarjimasini eslang va kartani bosing")}</div>`}</div>
      <div class="row center-row">${sayBtn(w.en)}${canListen() ? `<button class="say" data-act="pron" data-t="${esc(w.en)}">${ICON.mic}</button>` : ""}</div>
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
      if (ok) { S.st.words[k] = { box: 0, due: addDays(today, SRS[0]), learned: today }; d.done.push(k); act().words++; addXP(5); queue.shift(); }
      else queue.push(queue.shift());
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
ACT.say = (el, e) => { if (e && e.target.closest(".mic")) return; speak(el.dataset.t, el.dataset.v || "f"); el.classList.add("pulse"); setTimeout(() => el.classList.remove("pulse"), 500); };
ACT.pron = async (el, e) => {
  if (e) e.stopPropagation();
  const target = el.dataset.t;
  toast("🎤 " + t("Gapiring") + ": " + target, 2500);
  try {
    const res = await listen();
    const best = Math.max(0, ...res.map(r => similarity(r, target)));
    S.st.pron.total++; const good = best >= 0.75; if (good) { S.st.pron.ok++; addXP(1); }
    save();
    toast(good ? `✅ ${t("Zo'r talaffuz!")} (${Math.round(best * 100)}%)` : `🔁 ${t("Yana urinib ko'ring")}. ${t("Eshitildi")}: "${res[0] || "—"}"`, 3200);
  } catch (err) { toast(err.message || "Mikrofon xatosi"); }
};

// ======================= REYTING =======================
ROUTES.rating = async (scope = "league", lvl = "all") => {
  $app.innerHTML = top("Reyting", null) + '<div class="spin"></div>' + nav("rating");
  let list = [];
  try { list = await S.be.listPublic(); } catch (e) { toast("Reyting yuklanmadi (internet?)"); }
  const wk = weekKey(), mk = dayKey().slice(0, 7);
  const score = p => scope === "week" ? (p.weekKey === wk ? p.weekXp || 0 : 0) : scope === "month" ? (p.monthKey === mk ? p.monthXp || 0 : 0) : p.xp || 0;
  const rows = list.filter(p => lvl === "all" || p.level === lvl).map(p => ({ ...p, s: score(p) })).filter(p => scope === "all" || p.s > 0 || p.uid === S.user.uid);
  rows.sort((a, b) => b.s - a.s);
  const myIdx = rows.findIndex(p => p.uid === S.user.uid);
  const nextReset = (() => { const now = new Date(), d = (8 - (now.getDay() || 7)) % 7 || 7; const r = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d); const h = Math.floor((r - now) / 3600000); return `${Math.floor(h / 24)} ${t("kun")} ${h % 24} ${t("soat")}`; })();
  const lvName = id => (S.content.levels.find(l => l.id === id) || {}).code || "";
  const pod = [rows[1], rows[0], rows[2]];
  if (scope === "league") {
    $app.innerHTML = `${top("Reyting", null)}
      <div class="seg">${[["league", "Liga"], ["week", "Haftalik"], ["month", "Oylik"], ["all", "Umumiy"]].map(([k, l]) => `<button class="${scope === k ? "on" : ""}" data-go="#/rating/${k}">${T(l)}</button>`).join("")}</div>
      ${leagueView(list)}${nav("rating")}`;
    return;
  }
  $app.innerHTML = `${top("Reyting", null, scope === "week" ? `<span class="pill small">⏳ ${esc(nextReset)}</span>` : "")}
    <div class="seg">${[["league", "Liga"], ["week", "Haftalik"], ["month", "Oylik"], ["all", "Umumiy"]].map(([k, l]) => `<button class="${scope === k ? "on" : ""}" data-go="#/rating/${k}/${lvl}">${T(l)}</button>`).join("")}</div>
    <div class="chips">${[["all", "Hammasi"], ...S.content.levels.map(l => [l.id, l.code])].map(([id, n]) => `<button class="chip ${lvl === id ? "on" : ""}" data-go="#/rating/${scope}/${id}">${T(n)}</button>`).join("")}</div>
    ${rows.length ? `<div class="podium">${pod.map((p, k) => p ? `<div class="pd p${[2, 1, 3][k]}">${avatar(p.name, p.uid, true, p.photo)}<b>${esc(p.name)}</b><span>${ICON.star}${p.s}</span><div class="block">${[2, 1, 3][k]}</div></div>` : `<div class="pd empty"></div>`).join("")}</div>` : ""}
    <div class="row rk-head"><h3 class="grow">TOP ${Math.min(rows.length, 50)}</h3><b class="me-pos">${T("Siz")}: ${myIdx >= 0 ? "#" + (myIdx + 1) : "—"}</b></div>
    <div class="card">${rows.slice(0, 50).map((p, i) => `<div class="rk ${p.uid === S.user.uid ? "me" : ""}"><div class="p ${i < 3 ? "g" + (i + 1) : ""}">${i + 1}</div>${avatar(p.name, p.uid, false, p.photo)}
      <div class="n">${esc(p.name)}${p.demo ? ' <span class="badge">demo</span>' : ""}<div class="small muted">${esc(lvName(p.level))} · 🔥 ${p.streak || 0}</div></div>
      <span class="xp">${ICON.star}${p.s}</span></div>`).join("") || `<div class="center muted">${T("Hozircha ishtirokchilar yo'q")}</div>`}</div>
    <p class="small muted center">${rich("Ball (`XP`): to'g'ri javob — 10, dars birinchi marta o'tilsa — 50, daraja — 200, yangi so'z — 5, takrorlash — 2.")}</p>
    ${nav("rating")}`;
};

// ======================= TAHLIL =======================
ROUTES.stats = (mode = "week") => {
  const today = dayKey(), days = [];
  if (mode === "week") { const m = mondayOf(today); for (let i = 0; i < 7; i++) days.push(addDays(m, i)); }
  else for (let i = 29; i >= 0; i--) days.push(addDays(today, -i));
  const A = days.map(k => S.st.activity[k] || { xp: 0, words: 0, reviews: 0, correct: 0, total: 0, sec: 0 });
  const sum = f => A.reduce((s, a) => s + (a[f] || 0), 0);
  const xp = sum("xp"), words = sum("words"), corr = sum("correct"), tot = sum("total"), min = Math.round(sum("sec") / 60);
  const activeDays = A.filter(a => a.xp > 0 || a.sec > 60).length;
  const prevDays = days.map(k => addDays(k, -days.length));
  const prevXp = prevDays.reduce((s, k) => s + ((S.st.activity[k] || {}).xp || 0), 0);
  const diff = prevXp ? Math.round((xp - prevXp) / prevXp * 100) : null;
  const mx = Math.max(10, ...A.map(a => a.xp));
  const wv = Object.values(S.st.words); const vocabPct = wv.length ? Math.round(100 * wv.reduce((s, w) => s + Math.min(w.box, 4), 0) / (wv.length * 4)) : 0;
  const us = Object.values(S.st.units).filter(u => u.best != null); const gramPct = us.length ? Math.round(us.reduce((s, u) => s + u.best, 0) / us.length) : 0;
  const pr = S.st.pron || { ok: 0, total: 0 }; const pronPct = pr.total ? Math.round(100 * pr.ok / pr.total) : 0;
  const accPct = tot ? Math.round(100 * corr / tot) : 0;
  const byUnit = {}; S.st.mistakes.forEach(m => { if (m.unit) byUnit[m.unit] = (byUnit[m.unit] || 0) + m.n; });
  const weak = Object.entries(byUnit).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => ({ f: findUnit(id), n })).filter(x => x.f);
  const lbl = mode === "week" ? WEEKDAYS.map(w => t(w)) : days.map((k, i) => i % 5 === 0 ? k.slice(8) : "");
  const lv = currentLevel();
  $app.innerHTML = `${top("Tahlil", "#/home")}
    <div class="seg">${[["week", "Haftalik"], ["month", "Oylik (30 kun)"]].map(([k, l]) => `<button class="${mode === k ? "on" : ""}" data-go="#/stats/${k}">${T(l)}</button>`).join("")}</div>
    <div class="banner t-teal">${img("calendar", "b-img")}<div><small>${T("Joriy daraja")}</small><h2>${esc(lvLabel(lv))}</h2><p>${T("Darajada")} ${levelPct(lv)}% ${T("bajarildi")}</p></div></div>
    <div class="card"><div class="row"><h3 class="grow">${rich("Ball (`XP`) dinamikasi")}</h3>${diff != null ? `<span class="badge" style="color:${diff >= 0 ? "var(--teal)" : "var(--red)"}">${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}%</span>` : ""}</div>
      <div class="chart" style="gap:${mode === "week" ? 6 : 2}px">${A.map(a => `<div class="c">${mode === "week" ? `<em>${a.xp || ""}</em>` : ""}<i style="height:${a.xp / mx * 100}%"></i></div>`).join("")}</div>
      <div class="chart-l" style="gap:${mode === "week" ? 6 : 2}px">${lbl.map(l => `<span>${esc(l)}</span>`).join("")}</div></div>
    <div class="stats">
      <div class="stat"><b>${xp}</b><span>${T("To'plangan ball")}</span></div>
      <div class="stat"><b>${words}</b><span>${T("Yangi so'zlar")}</span></div>
      <div class="stat"><b>${min}</b><span>${T("Daqiqa o'qildi")}</span></div>
      <div class="stat"><b>${activeDays}/${days.length}</b><span>${T("Faol kunlar")}</span></div>
      <div class="stat"><b>${corr}/${tot}</b><span>${T("To'g'ri javoblar")}</span></div>
      <div class="stat"><b class="fire">${liveStreak()}</b><span>${T("Kunlik olov")} (${T("rekord")}: ${S.st.best || 0})</span></div>
    </div>
    <div class="card"><h3>${T("Ko'nikmalar")}</h3><div class="rings">
      ${[["Lug'at", vocabPct, "#8b6cff"], ["Grammatika", gramPct, "#2ec4a0"], ["Talaffuz", pronPct, "#ffb020"], ["Aniqlik", accPct, "#4c8dff"]].map(([n, p, c]) =>
        `<div class="rg">${ring(p, c, 74)}<span>${T(n)}</span></div>`).join("")}</div></div>
    <div class="card"><h3>${T("Zaif joylar")}</h3>
      ${weak.length ? weak.map(w => `<div class="wordrow" data-go="#/unit/${w.f.unit.id}/grammar"><div class="grow"><b>${rich(w.f.unit.title)}</b><div class="small muted">${esc(lvLabel(w.f.level))}</div></div><span class="badge">${w.n} ${T("xato")}</span></div>`).join("")
        + `<div class="gap"></div><div class="row"><button class="btn sm amber" data-go="#/mistakes/practice">${T("Xatolar ustida ishlash")}</button><button class="btn sm ghost" data-go="#/analysis">🤖 ${T("AI tahlil")}</button></div>`
        : `<div class="muted">${T("Hozircha zaif mavzu aniqlanmadi. Barakalla!")}</div>`}</div>
    <div class="card tip">${img("mascot-think", "tip-img")}<div><h3>${T("Tavsiya")}</h3><div>${T(advice(words, accPct, activeDays, days.length))}</div></div></div>`;
};
function advice(words, acc, active, n) {
  if (active < n / 3) return "Har kuni oz-ozdan o'qish samaraliroq. Kuniga 10 daqiqa va 5 ta so'z — olovingizni o'chirmang!";
  if (acc && acc < 70) return "Javoblar aniqligi pastroq. Qoida bo'limini qayta o'qing va Xatolar daftari bilan mashq qiling.";
  if (words < n * 3) return "So'z boyligini oshirish uchun kunlik 5 ta so'z maqsadini bajaring va takrorlashni qoldirmang.";
  return "Ajoyib sur'at! Keyingi zinaga o'ting, tinglash va talaffuz mashqlarini ham bajaring.";
}

// ======================= USTOZ (Gemini AI) =======================
const QUICK = ["`Present Simple` va `Present Continuous` farqi", "`a / an / the` artikllari", "`Present Perfect` qachon ishlatiladi?", "`much / many / a lot of`", "Shart gaplar: `if`", "`Passive voice`", "`used to`", "Fe'lning 3 shakli: `go – went – gone`"];
ROUTES.ustoz = (mode = "explain") => {
  const hist = S.st.ustoz || [];
  const q = S.tmp.ustozQ || ""; S.tmp.ustozQ = "";
  $app.innerHTML = `${top("Ustoz", "#/home", hist.length ? `<button class="back" data-go="#/ustozhist">🕘</button>` : "")}
    <div class="ustoz-hero">${img("mascot-think", "float")}<div class="speech">${T(mode === "explain" ? "Bugun nimani tushuntirib beray?" : "Gapingizni yozing — xatosini tekshiraman")}<small>${T("Sodda o'zbek tilida, misollar bilan")}</small></div></div>
    <div class="seg">${[["explain", "Tushuntir"], ["check", "Xatoni tekshir"]].map(([k, l]) => `<button class="${mode === k ? "on" : ""}" data-go="#/ustoz/${k}">${T(l)}</button>`).join("")}</div>
    <div class="card"><textarea id="uq" maxlength="400" placeholder="${T(mode === "explain" ? "Mavzu yoki savol yozing…" : "Masalan: She don't like coffee.")}">${esc(q)}</textarea>
      <div class="row" style="margin-top:10px"><span class="small muted grow" id="cnt">0 / 400</span><button class="btn sm" data-act="askAI" data-m="${mode}">${T("Yuborish")} ➤</button></div></div>
    <div id="ans"></div>
    ${mode === "explain" ? `<h3 class="sec">${T("Tez boshlash")}</h3><div class="row wrap">${QUICK.map(x => `<button class="chip" data-act="quick" data-q="${esc(x.replace(/`/g, ""))}">${rich(x)}</button>`).join("")}</div>` : ""}`;
  const ta = document.getElementById("uq"), cnt = document.getElementById("cnt");
  ta.oninput = () => cnt.textContent = ta.value.length + " / 400"; ta.oninput();
  if (q) ACT.askAI({ dataset: { m: mode } });
};
ACT.quick = el => { document.getElementById("uq").value = el.dataset.q; ACT.askAI({ dataset: { m: "explain" } }); };
ACT.askUstoz = el => { S.tmp.ustozQ = el.dataset.q; go("#/ustoz/explain"); };
// Gemini: q — matn yoki tayyor "contents" massivi; opt.json — JSON javob kutiladi
async function gemini(key, sys, q, opt = {}) {
  const tried = new Set(), list = [LS.get("zp_gem_ok", ""), (S.settings.geminiModel || "").trim(), ...GEMINI_MODELS].filter(m => m && !tried.has(m) && tried.add(m));
  const contents = Array.isArray(q) ? q : [{ role: "user", parts: [{ text: q }] }];
  const cfg = { temperature: opt.temperature ?? 0.4, maxOutputTokens: opt.max || 1500 };
  if (opt.json) cfg.responseMimeType = "application/json";
  let lastErr = null;
  for (const model of list) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: cfg })
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      LS.set("zp_gem_ok", model);
      const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("") || "";
      if (!opt.json) return text || "—";
      try { return JSON.parse(text.replace(/^```(json)?|```$/g, "").trim()); } catch (e) { throw new Error("AI javobini o'qib bo'lmadi"); }
    }
    const msg = (j.error && j.error.message) || "AI xatosi " + r.status;
    lastErr = new Error(msg);
    // Model eskirgan yoki topilmasa — keyingi modelni sinaymiz; kalit/limit xatosida to'xtaymiz
    if (!(r.status === 404 || /no longer available|not found|not supported|deprecated|is not available/i.test(msg))) break;
  }
  throw lastErr || new Error("AI xatosi");
}
async function aiKey() {
  let key = (S.settings.geminiKey || "").trim();
  if (!key) { try { S.settings = await S.be.loadSettings(); key = (S.settings.geminiKey || "").trim(); } catch (e) {} }
  return key;
}
ACT.askAI = async el => {
  const mode = el.dataset.m, q = (document.getElementById("uq") || {}).value || "";
  if (q.trim().length < 2) return toast("Savol yozing");
  const box = document.getElementById("ans");
  box.innerHTML = '<div class="spin"></div>';
  let key = (S.settings.geminiKey || "").trim();
  if (!key) { try { S.settings = await S.be.loadSettings(); key = (S.settings.geminiKey || "").trim(); } catch (e) {} }
  if (!key) {
    const words = q.toLowerCase().split(/[^a-z']+/).filter(w => w.length > 1);
    let best = null, bs = 0;
    S.content.levels.forEach(lv => lv.units.forEach(u => { const g = u.grammar || {}; const hay = ((g.title || "") + " " + (g.text || "") + " " + u.title).toLowerCase();
      const s = words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0); if (s > bs) { bs = s; best = u; } }));
    box.innerHTML = `<div class="demo">${rich("`AI` ulanmagan (admin `Gemini` kalitini kiritmagan). Darslardagi tushuntirish ko'rsatildi.")}</div>` +
      (best && mode === "explain" ? `<div class="ans"><h3>${rich(best.grammar.title)}</h3>${rich(best.grammar.text)}</div><div class="gap"></div><button class="btn ghost" data-go="#/unit/${best.id}/grammar">${T("Darsni ochish")}</button>` : `<div class="ans">${T("Mos tushuntirish topilmadi.")}</div>`);
    return;
  }
  const lang = getScript() === "cyr" ? "o'zbek tilida, KIRILL yozuvida" : "o'zbek tilida, LOTIN yozuvida";
  const lvl = lvLabel(currentLevel());
  const sys = mode === "explain"
    ? `Sen "Zinapoya" ingliz tili ilovasidagi mehribon o'qituvchi "Ustoz"san. O'quvchining darajasi: ${lvl}. Mavzuni ${lang}, juda sodda va qisqa tushuntir: 1) qoida 2–4 jumlada, 2) jadval yoki qolip, 3) 4–5 ta inglizcha misol tarjimasi bilan, 4) ko'p uchraydigan xato, 5) o'quvchi o'zini tekshirishi uchun 3 ta kichik mashq (javoblari oxirida). Inglizcha so'z va misollarni \`backtick\` ichida yoz. Markdown ishlat, 300 so'zdan oshma.`
    : `Sen "Zinapoya" ilovasidagi "Ustoz"san. O'quvchining darajasi: ${lvl}. O'quvchi yozgan inglizcha gapni tekshir. Javobni ${lang} ber: 1) To'g'ri varianti (inglizcha, \`backtick\` ichida), 2) har bir xato va nega xato ekanini sodda tushuntir, 3) shu qoidaga 2 ta qo'shimcha misol. Agar gap to'g'ri bo'lsa, maqtab, tabiiyroq variant taklif qil. Markdown, 180 so'zdan oshma.`;
  try {
    const text = await gemini(key, sys, q);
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
  $app.innerHTML = `${top("Sertifikatlar", "#/more")}
    <div class="banner t-amber">${img("diploma", "b-img")}<div><h3>${T("Har bir daraja — alohida sertifikat")}</h3><p>${T("Darajaning barcha darslari va yakuniy testini topshirsangiz, PDF sertifikat beriladi.")}</p></div></div>
    ${S.content.levels.map(l => { const d = S.st.levelsDone[l.id]; return `<div class="card cert ${d ? "" : "dim"}" style="--c:${l.color}"><div class="lvbig">${esc(l.code)}</div>
      <div class="grow"><h3>${esc(l.title)}</h3><div class="muted small">${d ? T("Berilgan sana") + ": " + d : levelPct(l) + "% " + T("bajarildi")}</div></div>
      ${d ? `<button class="btn sm amber" data-act="cert" data-l="${l.id}">PDF</button>` : ic("lock")}</div>`; }).join("")}`;
};
ACT.cert = async el => {
  const lv = S.content.levels.find(l => l.id === el.dataset.l), date = S.st.levelsDone[lv.id];
  const W = 1600, H = 1131, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H);
  g.strokeStyle = lv.color || "#ffb020"; g.lineWidth = 26; g.strokeRect(40, 40, W - 80, H - 80);
  g.strokeStyle = "#2ec4a0"; g.lineWidth = 6; g.strokeRect(80, 80, W - 160, H - 160);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#2ec4a0" : "#ffb020"; g.fillRect(140 + i * 46, 260 - i * 30, 46, 30 + i * 30); }
  try { const im = new Image(); im.src = IMG("diploma"); await im.decode(); g.drawImage(im, W - 400, 150, 260, 260); } catch (e) {}
  g.textAlign = "center"; g.fillStyle = "#1a1d27";
  g.font = "900 54px sans-serif"; g.fillText("ZINAPOYA", W / 2, 210);
  g.font = "800 96px serif"; g.fillText(t("SERTIFIKAT"), W / 2, 380);
  g.font = "500 36px sans-serif"; g.fillStyle = "#555"; g.fillText(t("Ushbu sertifikat"), W / 2, 470);
  g.font = "900 84px serif"; g.fillStyle = "#16806a"; g.fillText(S.st.name, W / 2, 590);
  g.fillStyle = "#555"; g.font = "500 36px sans-serif"; g.fillText(t("ingliz tili kursining"), W / 2, 680);
  g.font = "900 64px sans-serif"; g.fillStyle = "#e08a00"; g.fillText(`${lv.code} ${lv.title} ${t("darajasini")}`, W / 2, 770);
  g.font = "500 36px sans-serif"; g.fillStyle = "#555"; g.fillText(t("muvaffaqiyatli yakunlaganini tasdiqlaydi."), W / 2, 840);
  const r = S.st.revs[lv.id] || {}, cid = `ZP-${(S.user.uid || "").slice(-6).toUpperCase()}-${lv.id.toUpperCase()}`;
  g.font = "700 30px sans-serif"; g.fillStyle = "#1a1d27";
  g.fillText(`${t("Sana")}: ${date}    ${t("Yakuniy test")}: ${r.best != null ? r.best + "%" : "—"}    ID: ${cid}`, W / 2, 960);
  try { await S.be.saveCert(cid, { uid: S.user.uid, name: S.st.name, level: `${lv.code} ${lv.title}`, date, score: r.best != null ? r.best : null }); } catch (e) {}
  const qr = qrCanvas("https://bekzodt81-dotcom.github.io/zinapoya/#/verify/" + cid, 200);
  if (qr) { g.drawImage(qr, 140, H - 330, 200, 200); g.font = "600 20px sans-serif"; g.fillStyle = "#555"; g.fillText(t("Tekshirish uchun skanerlang"), 240, H - 110); }
  const jpg = c.toDataURL("image/jpeg", 0.92);
  try { await saveFile(`Zinapoya-${lv.code}-sertifikat.pdf`, jpegToPdfBase64(jpg, W, H), "application/pdf"); toast("Sertifikat tayyor"); }
  catch (e) { toast("Saqlab bo'lmadi: " + e.message); }
};

// ======================= KO'PROQ / SOZLAMALAR =======================
ROUTES.more = () => {
  const items = [["#/certs", "diploma", "Sertifikatlar"], ["#/stats", "calendar", "Tahlil"], ["#/mistakes", "notebook", "Xatolar daftari"], ["#/ustoz", "board", "Ustoz"],
    ["#/drill/listen", "headphones", "Tinglash mashqi"], ["#/drill/speak", "mic", "Talaffuz mashqi"], ["#/media", "headphones", "Kino va podkastlar"], ["#/dict", "cards", "Lug'at (3000)"], ["#/rating", "trophy", "Reyting"], ["#/practice", "mic", "Mashqlar markazi"], ["#/goal", "stairs", "Maqsadim"], ["#/duel", "trophy", "Duellar"], ["#/klass", "board", "Sinf (o'qituvchi)"], ["#/settings", "stairs", "Sozlamalar"],
    ...(S.admin ? [["#/admin", "cards", "Admin panel"]] : [])];
  $app.innerHTML = `${top("Ko'proq", null)}
    <div class="card row profile"><span class="av-edit" data-act="photo">${avatar(S.st.name, S.user.uid, true)}<span class="cam">${ICON.camera}</span></span><div class="grow"><b>${esc(S.st.name)}</b><div class="small muted">${esc(S.user.email || "")}</div>
      <div class="small">${esc(lvLabel(currentLevel()))}</div></div>${pills()}</div>
    <div class="grid3">${items.map(([h, i, l]) => `<button class="mtile" data-go="${h}">${img(i)}<span>${T(l)}</span></button>`).join("")}</div>
    <button class="listbtn" data-go="#/about"><span class="grow">${T("Biz haqimizda")}</span>›</button>
    <button class="listbtn" data-act="logout"><span class="grow">${T("Chiqish")}</span>›</button>
    ${nav("more")}`;
};
ACT.photo = () => {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    try {
      const url = URL.createObjectURL(f), im = new Image(); im.src = url; await im.decode();
      const N = 192, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d");
      const s = Math.min(im.naturalWidth, im.naturalHeight);
      g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, N, N);
      URL.revokeObjectURL(url);
      S.st.photo = c.toDataURL("image/jpeg", 0.82); save(true); toast("Rasm saqlandi ✓"); render();
    } catch (e) { toast("Rasmni ochib bo'lmadi"); }
  };
  inp.click();
};
ACT.photoDel = () => { delete S.st.photo; S.st.photo = ""; save(true); render(); };
ROUTES.profile = () => {
  const st = S.st, lv = currentLevel();
  $app.innerHTML = `${top("Profil", "#/home")}
    <div class="hero"><span class="av-edit" data-act="photo" style="display:inline-block">${avatar(st.name, S.user.uid, 2)}<span class="cam">${ICON.camera}</span></span>
    <h1 style="margin-top:12px">${esc(st.name)}</h1><p class="muted">${esc(lvLabel(lv))}</p></div>
    <div class="row"><button class="btn" data-act="photo">${ic("camera")} ${T(st.photo ? "Rasmni almashtirish" : "Rasm tanlash")}</button>${st.photo ? `<button class="btn ghost" data-act="photoDel">${T("O'chirish")}</button>` : ""}</div><div class="gap"></div>
    <div class="stats"><div class="stat"><b>${st.xp}</b><span>XP</span></div><div class="stat"><b class="fire">${liveStreak()}</b><span>${T("Kunlik olov")}</span></div>
      <div class="stat"><b>${Object.keys(st.words).length}</b><span>${T("So'zlar")}</span></div><div class="stat"><b>${Object.values(st.units).filter(u => u.passed).length}</b><span>${T("O'tilgan darslar")}</span></div></div>
    <button class="listbtn" data-go="#/settings"><span class="grow">${T("Sozlamalar")}</span>›</button>`;
};
ACT.logout = async () => { if (!confirm(t("Akkauntdan chiqasizmi?"))) return; await save(true); S.st = null; await S.be.logout(); go("#/welcome"); };
ROUTES.about = () => {
  const nu = S.content.levels.reduce((s, l) => s + l.units.length, 0);
  $app.innerHTML = `${top("Biz haqimizda", "#/more")}<div class="card"><div class="hero" style="padding:6px">${img("mascot-wave", "mascot-sm")}<h1>Zinapoya</h1></div>
    <p>${rich(`\`Zinapoya\` — ingliz tilini noldan \`C2\` darajasigacha bosqichma-bosqich o'rganish ilovasi. ${S.content.levels.length} ta daraja, ${nu} ta dars. Har bir dars 5 qadamdan iborat: so'zlar, qoida, suhbat, interaktiv mashq va test. Testdan kamida 80% olsangiz, keyingi zina ochiladi.`)}</p>
    <p>${T("Ilova maskoti — Irbis, O'zbekiston tog'larida yashovchi qor qoploni.")}</p>
    <p class="muted small">${T("Versiya")} ${APP_VERSION} · ${S.be.mode === "demo" ? "Demo" : "Online"}</p></div>`;
};
ROUTES.settings = () => {
  const st = S.st;
  $app.innerHTML = `${top("Sozlamalar", "#/more")}
    <div class="card"><h3>${T("Yozuv")}</h3><div class="seg" style="margin:8px 0 0">
      <button class="${getScript() === "lat" ? "on" : ""}" data-act="setScript" data-s="lat">Lotin</button>
      <button class="${getScript() === "cyr" ? "on" : ""}" data-act="setScript" data-s="cyr">Кирилл</button></div></div>
    <div class="card"><h3>${T("Mavzu")}</h3><div class="seg" style="margin:8px 0 0">
      <button class="${S.st.theme !== "light" ? "on" : ""}" data-act="setTheme" data-t="dark">🌙 ${T("Tungi")}</button>
      <button class="${S.st.theme === "light" ? "on" : ""}" data-act="setTheme" data-t="light">☀️ ${T("Kunduzgi")}</button></div></div>
    <div class="card"><h3>${T("Kunlik eslatma")}</h3><p class="muted small">${T("Har kuni 5 ta so'z yodlashni eslatadi.")}</p>
      <label>${T("Vaqt")}</label><input class="input" type="time" id="rt" value="${esc(st.reminder || "20:00")}">
      <div class="gap"></div>
      <div class="row"><button class="btn ${st.remindOn ? "ghost" : ""}" data-act="remind" data-on="1">${T(st.remindOn ? "Yangilash" : "Yoqish")}</button>
      ${st.remindOn ? `<button class="btn red" data-act="remind" data-on="0">${T("O'chirish")}</button>` : ""}</div>
      ${!isNative() ? `<p class="small muted" style="margin-top:12px">${T("iPhone'da ishonchli eslatma uchun takroriy kalendar eslatmasini qo'shing:")}</p>
      <button class="btn ghost" data-act="ics">${T("Kalendarga qo'shish")}</button>` : ""}</div>
    <div class="card"><h3>${T("Ovoz tezligi")}</h3><input type="range" min="0.6" max="1.2" step="0.1" value="${getRate()}" id="rate" style="width:100%">
      <button class="btn sm ghost" data-act="say" data-t="Hello! Welcome to Zinapoya.">${T("Sinab ko'rish")}</button></div>
    <div class="card"><h3>${T("Daraja testi")}</h3><p class="muted small">${T("Natija")}: ${st.placement && st.placement.score != null ? st.placement.score + "%" : "—"}</p>
      <button class="btn sm ghost" data-go="#/placement">${T("Qayta topshirish")}</button></div>
    <div class="card"><h3>${T("Ism")}</h3><input class="input" id="nm" value="${esc(st.name)}"><div class="gap"></div><button class="btn sm" data-act="rename">${T("Saqlash")}</button></div>`;
  document.getElementById("rate").onchange = e => setRate(parseFloat(e.target.value));
};
ACT.setScript = el => { setScript(el.dataset.s); render(); };
ACT.setTheme = el => { S.st.theme = el.dataset.t; applyTheme(); save(true); render(); };
function applyTheme() { const l = S.st && S.st.theme === "light"; document.body.classList.toggle("light", l); LS.set("zp_theme", l ? "light" : "dark"); const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = l ? "#fff4e6" : "#12132b"; }
if (LS.get("zp_theme", "dark") === "light") document.body.classList.add("light");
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
        await ln.schedule({ notifications: [{ id: 501, title: "Zinapoya", body: t("Bugungi 5 ta yangi so'zni yodlash vaqti keldi!"), schedule: { on: { hour: h, minute: m }, allowWhileIdle: true } }] });
      }
    } catch (e) { return toast("Eslatma o'rnatilmadi: " + e.message); }
  } else if (on && "Notification" in window && Notification.permission === "default") { try { await Notification.requestPermission(); } catch (e) {} }
  toast(on ? "Eslatma yoqildi: " + time : "Eslatma o'chirildi"); render();
};
function checkReminder() {
  if (isNative() || !S.st.remindOn) return;
  const now = new Date(), [h, m] = (S.st.reminder || "20:00").split(":").map(Number);
  const d = S.st.daily && S.st.daily.date === dayKey() ? S.st.daily.done.length : 0;
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m || d >= DAILY_WORDS) return;
  if (LS.get("zp_reminded", "") === dayKey()) return;
  LS.set("zp_reminded", dayKey());
  const msg = t("Bugungi 5 ta yangi so'zni hali yodlamadingiz!");
  if ("Notification" in window && Notification.permission === "granted") {
    navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification("Zinapoya", { body: msg, icon: "icons/icon-192.png" }) : new Notification("Zinapoya", { body: msg })).catch(() => {});
  } else toast(msg, 4000);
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
    $app.innerHTML = head + C.levels.map((lv, li) => `<details class="card adm-lv" style="--c:${lv.color}" ${a1 === lv.id ? "open" : ""}><summary><span class="lvchip" style="--c:${lv.color}">${esc(lv.code || "")}</span> <b>${esc(lv.title)}</b> <span class="muted small">(${lv.units.length})</span></summary>
      <div class="row"><input class="input" value="${esc(lv.code || "")}" data-lv="${li}" data-f="code" style="width:80px"><input class="input" value="${esc(lv.title)}" data-lv="${li}" data-f="title" style="font-weight:900"><input class="input" type="color" value="${esc(lv.color || "#8b6cff")}" data-lv="${li}" data-f="color" style="width:56px;padding:4px"></div>
      <label>${T("Nomi (o'zbekcha)")}</label><input class="input" value="${esc(lv.name || "")}" data-lv="${li}" data-f="name">
      <label>${T("Tavsif")}</label><input class="input" value="${esc(lv.desc || "")}" data-lv="${li}" data-f="desc">
      <label>${T("Darslar")}</label>
      ${lv.units.map((u, ui) => `<div class="adm-unit"><span class="badge">${ui + 1}</span><span class="grow">${rich(u.title)}</span>
        <button class="btn sm ghost" data-act="admMove" data-li="${li}" data-ui="${ui}" data-d="-1">↑</button>
        <button class="btn sm ghost" data-act="admMove" data-li="${li}" data-ui="${ui}" data-d="1">↓</button>
        <button class="btn sm" data-go="#/admin/lessons/unit/${encodeURIComponent(u.id)}">✎</button></div>`).join("")}
      <div class="row"><button class="btn sm ghost" data-act="admAddUnit" data-li="${li}">+ ${T("Dars qo'shish")}</button><button class="btn sm red" data-act="admDelLevel" data-li="${li}">${T("Darajani o'chirish")}</button></div></details>`).join("")
      + `<button class="btn ghost" data-act="admAddLevel">+ ${T("Yangi daraja")}</button><div class="gap"></div>
      <button class="btn" data-act="admSaveLevels">${T("Saqlash")}</button>`;
    return;
  }
  if (tab === "settings") {
    $app.innerHTML = head + '<div class="spin"></div>';
    try { S.settings = await S.be.loadSettings(); } catch (e) {}
    const s = S.settings;
    $app.innerHTML = head + `<div class="card"><h3>Ustoz — Gemini AI</h3>
      <p class="small muted">${rich("Kalitni `aistudio.google.com → Get API key` bo'limidan bepul oling. Model eskirsa, ilova avtomatik yangi modelga o'tadi.")}</p>
      <label>Gemini API key</label><input class="input" id="gk" value="${esc(s.geminiKey || "")}" placeholder="AIza...">
      <label>${T("Model")}</label><input class="input" id="gm" value="${esc(s.geminiModel || GEMINI_MODELS[0])}">
      <p class="small muted">${T("Hozir ishlayotgan model")}: ${esc(LS.get("zp_gem_ok", "—"))}</p>
      </div><div class="card"><h3>${T("E'lon (bosh sahifada ko'rinadi)")}</h3><textarea id="an">${esc(s.announcement || "")}</textarea></div>
      <button class="btn" data-act="admSaveSettings">${T("Saqlash")}</button>`;
    return;
  }
  if (tab === "users") {
    $app.innerHTML = head + '<div class="spin"></div>';
    let list = []; try { list = await S.be.listPublic(); } catch (e) {}
    list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    const byLv = {}; list.forEach(p => byLv[p.level] = (byLv[p.level] || 0) + 1);
    $app.innerHTML = head + `<div class="stats"><div class="stat"><b>${list.filter(p => !p.demo).length}</b><span>${T("Foydalanuvchilar")}</span></div>
      <div class="stat"><b>${list.filter(p => p.updated && Date.now() - p.updated < 7 * 864e5).length}</b><span>${T("7 kunda faol")}</span></div></div>
      <div class="chips">${S.content.levels.map(l => `<span class="chip">${esc(l.code)}: ${byLv[l.id] || 0}</span>`).join("")}</div>
      <div class="card">${list.map(p => `<div class="rk">${avatar(p.name, p.uid)}<div class="n">${esc(p.name)}<div class="small muted">${esc((S.content.levels.find(l => l.id === p.level) || {}).code || p.level || "")} · 🔥 ${p.streak || 0} · ${p.updated ? new Date(p.updated).toLocaleDateString() : ""}</div></div><span class="xp">${ICON.star}${p.xp || 0}</span></div>`).join("")}</div>`;
    return;
  }
  if (tab === "backup") {
    $app.innerHTML = head + `<div class="card"><h3>${rich("Mazmunni yuklab olish (`JSON`)")}</h3><button class="btn ghost" data-act="admExport">${T("Yuklab olish")}</button></div>
      <div class="card"><h3>${rich("`JSON`'dan tiklash")}</h3><textarea id="imp" placeholder='{"levels":[...]}'></textarea><div class="gap"></div>
      <button class="btn" data-act="admImport">${T("Tiklash")}</button></div>
      <div class="card"><h3>${T("Boshlang'ich mazmunga qaytarish")}</h3><p class="small muted">${T("A0–C2 o'quv dasturi qayta o'rnatiladi.")}</p><button class="btn red" data-act="admReset">${T("Qaytarish")}</button></div>`;
  }
};
function adminUnit(head, uid) {
  const f = findUnit(uid); if (!f) return go("#/admin/lessons");
  const u = f.unit, g = u.grammar || {};
  const L = abc => "ABCDEF"[abc];
  const ta = (id, label, v, h = 140) => `<label>${label}</label><textarea id="${id}" style="min-height:${h}px">${esc(v)}</textarea>`;
  $app.innerHTML = head + `<div class="card"><h3>${esc(lvLabel(f.level))}: ${T("dars tahriri")}</h3>
    <label>${T("Sarlavha (inglizcha so'zlarni `...` ichida yozing)")}</label><input class="input" id="u_t" value="${esc(u.title)}">
    <label>${T("Dars maqsadi")}</label><input class="input" id="u_goal" value="${esc(u.goal || "")}">
    <label>${rich("Video havolasi (`YouTube`, ixtiyoriy)")}</label><input class="input" id="u_v" value="${esc(u.video || "")}" placeholder="https://youtu.be/...">
    ${ta("u_w", T("So'zlar — har qatorda: inglizcha | tarjima | emoji | misol"), (u.words || []).map(w => [w.en, w.uz, w.em || "", w.ex || ""].join(" | ")).join("\n"))}
    <label>${T("Qoida sarlavhasi")}</label><input class="input" id="u_gt" value="${esc(g.title || "")}">
    ${ta("u_gx", T("Qoida tushuntirishi (inglizchani `...` ichida, qalin uchun **...**)"), g.text || "", 200)}
    ${ta("u_tb", T("Jadval — har qatorda katakchalar | bilan; 1-qator sarlavha"), (g.table || []).map(r => r.join(" | ")).join("\n"), 100)}
    ${ta("u_ge", T("Misollar — har qatorda: inglizcha | tarjima"), (g.examples || []).map(e => e.join(" | ")).join("\n"), 100)}
    ${ta("u_d", T("Suhbat — har qatorda: kim | inglizcha | tarjima"), (u.dialog || []).map(d => [d.s, d.en, d.uz].join(" | ")).join("\n"))}
    ${ta("u_q", T("Test savollari — har qatorda: savol | A | B | C | D | to'g'ri harf. O'zbekcha savol boshiga ~ qo'ying"), (u.questions || []).map(q => [(q.uz ? "~" : "") + q.q, ...q.o, L(q.a)].join(" | ")).join("\n"), 180)}
    ${ta("u_o", T("Gap tuzish — har qatorda: inglizcha gap | tarjima"), (u.order || []).map(o => [o.en, o.uz].join(" | ")).join("\n"), 90)}
    ${ta("u_f", T("Bo'sh joy — har qatorda: gap ___ bilan | javob (muqobil/javob) | tarjima"), (u.fill || []).map(x => [x.s, x.a, x.uz].join(" | ")).join("\n"), 90)}
    <p class="small muted">${T("Testga so'z, tinglash, gap tuzish va bo'sh joy savollari avtomatik qo'shiladi.")}</p>
    <div class="row"><button class="btn red" data-act="admDelUnit" data-id="${esc(uid)}">${T("O'chirish")}</button>
    <button class="btn" data-act="admSaveUnit" data-id="${esc(uid)}">${T("Saqlash")}</button></div></div>`;
}
const lines = id => val(id).split("\n").map(s => s.trim()).filter(Boolean).map(s => s.split("|").map(x => x.trim()));
ACT.admSaveUnit = async el => {
  const f = findUnit(el.dataset.id), u = f.unit;
  const qs = []; let bad = 0;
  lines("u_q").forEach(p => { const n = p.length - 1, a = "ABCDEF".indexOf((p[n] || "").toUpperCase()); if (p.length >= 4 && a >= 0 && a < n - 1) { const uz = p[0].startsWith("~"); qs.push({ q: uz ? p[0].slice(1) : p[0], o: p.slice(1, n), a, ...(uz ? { uz: 1 } : {}) }); } else bad++; });
  if (bad) return toast(`${bad} ta savol formati noto'g'ri (savol | A | B | C | D | harf)`);
  const fills = lines("u_f").filter(p => p[0] && p[1]);
  if (fills.some(p => !p[0].includes("___"))) return toast("Bo'sh joy gapida ___ bo'lishi kerak");
  u.title = val("u_t").trim() || u.title; u.goal = val("u_goal").trim(); u.video = val("u_v").trim();
  u.words = lines("u_w").filter(p => p[0] && p[1]).map(p => ({ en: p[0], uz: p[1], em: p[2] || "", ex: p[3] || "" }));
  u.grammar = { title: val("u_gt"), text: val("u_gx"), table: lines("u_tb"), examples: lines("u_ge").filter(p => p[0]).map(p => [p[0], p[1] || ""]) };
  u.dialog = lines("u_d").filter(p => p[1]).map(p => ({ s: p[0], en: p[1], uz: p[2] || "" }));
  u.questions = qs;
  u.order = lines("u_o").filter(p => p[0]).map(p => ({ en: p[0], uz: p[1] || "" }));
  u.edited = Date.now();
  u.fill = fills.map(p => ({ s: p[0], a: p[1], uz: p[2] || "" }));
  await persistContent(); go("#/admin/lessons/" + f.level.id);
};
ACT.admDelUnit = async el => {
  if (!confirm(t("Darsni o'chirasizmi?"))) return;
  S.content.levels.forEach(lv => lv.units = lv.units.filter(u => u.id !== el.dataset.id));
  await persistContent(); go("#/admin/lessons");
};
function readLevelInputs() { document.querySelectorAll("[data-lv]").forEach(i => S.content.levels[+i.dataset.lv][i.dataset.f] = i.value); }
ACT.admAddUnit = async el => {
  readLevelInputs();
  const lv = S.content.levels[+el.dataset.li], id = lv.id + "-" + Date.now().toString(36);
  lv.units.push({ id, title: "Yangi dars", goal: "", video: "", words: [], grammar: { title: "", text: "", table: [], examples: [] }, dialog: [], questions: [], order: [], fill: [] });
  await persistContent(); go("#/admin/lessons/unit/" + id);
};
ACT.admMove = async el => {
  readLevelInputs();
  const lv = S.content.levels[+el.dataset.li], i = +el.dataset.ui, j = i + +el.dataset.d;
  if (j < 0 || j >= lv.units.length) return;
  [lv.units[i], lv.units[j]] = [lv.units[j], lv.units[i]]; await persistContent(); ROUTES.admin("lessons", lv.id);
};
ACT.admAddLevel = async () => {
  readLevelInputs();
  const id = "lv" + Date.now().toString(36);
  S.content.levels.push({ id, code: "X", title: "Yangi daraja", name: "", color: "#8b6cff", desc: "", units: [] });
  await persistContent(); ROUTES.admin("lessons", id);
};
ACT.admDelLevel = async el => {
  const lv = S.content.levels[+el.dataset.li];
  if (!confirm(t("Daraja va undagi barcha darslar o'chiriladi. Davom etasizmi?") + " (" + lv.title + ")")) return;
  S.content.levels.splice(+el.dataset.li, 1); await persistContent(); render();
};
ACT.admSaveLevels = async () => { readLevelInputs(); await persistContent(); };
async function persistContent(silent) {
  try {
    S.content.schema = SCHEMA; S.content.rev = DEFAULT_CONTENT.rev; S.content.version = (S.content.version || 1) + 1; EN_SET = null; S.tmp.seq = null; S.tmp.aw = null;
    await S.be.saveContent(S.content); LS.set("zp_content_cache", S.content); if (!silent) toast("Saqlandi ✓");
  } catch (e) { if (!silent) toast("Saqlanmadi: " + fbErr(e)); }
}
ACT.admSaveSettings = async () => {
  let fresh = {}; try { fresh = await S.be.loadSettings(); } catch (e) {}
  const key = val("gk").trim();
  if (!key && fresh.geminiKey && !confirm(t("Gemini kaliti o'chiriladi. Davom etasizmi?"))) return;
  S.settings = { ...fresh, ...S.settings, geminiKey: key, geminiModel: val("gm").trim() || GEMINI_MODELS[0], announcement: val("an") };
  LS.set("zp_gem_ok", "");
  try { await S.be.saveSettings(S.settings); toast("Saqlandi ✓"); } catch (e) { toast("Saqlanmadi: " + fbErr(e)); }
};
ACT.admExport = () => saveFile("zinapoya-mazmun.json", btoa(unescape(encodeURIComponent(JSON.stringify(S.content, null, 2)))), "application/json");
ACT.admImport = async () => {
  try { const c = JSON.parse(val("imp")); if (!Array.isArray(c.levels)) throw new Error("levels topilmadi"); S.content = c; await persistContent(); }
  catch (e) { toast("JSON xato: " + e.message); }
};
ACT.admReset = async () => {
  if (!confirm(t("Barcha o'zgarishlar o'chib, boshlang'ich darslar qaytariladi. Davom etasizmi?"))) return;
  S.content = JSON.parse(JSON.stringify(DEFAULT_CONTENT)); await persistContent();
};

// ======================= ISHGA TUSHIRISH =======================
// Eski (1-versiya) mazmun bo'lsa — yangi A0–C1 dasturi ishlatiladi
// Dastur yangilansa (rev oshsa) — yangi darslar olinadi, admin tahrirlagan darslar saqlanadi
const fresh = c => {
  if (!c || c.schema !== SCHEMA || !Array.isArray(c.levels)) return null;
  if ((c.rev || 0) >= (DEFAULT_CONTENT.rev || 0)) return c;
  const merged = JSON.parse(JSON.stringify(DEFAULT_CONTENT)), edited = {};
  c.levels.forEach(l => l.units.forEach(u => { if (u.edited) edited[u.id] = u; }));
  merged.levels.forEach(l => { l.units = l.units.map(u => edited[u.id] || u); });
  merged.version = c.version || 1; merged._merged = true;
  return merged;
};
function setContent(c) {
  const ok = fresh(c);
  S.content = ok || JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  if (ok && ok._merged) { delete ok._merged; S.tmp.needPersist = true; }
  EN_SET = null; S.tmp.seq = null; S.tmp.aw = null;
  LS.set("zp_content_cache", S.content);
  return !!ok;
}
async function boot() {
  $app.innerHTML = '<div class="splash">' + img("mascot-wave", "float") + '<h1 class="brand">Zinapoya</h1><div class="spin"></div></div>';
  loadAudio(); loadVideos();
  S.be = await createBackend();
  setContent(LS.get("zp_content_cache", null));
  let remoteOld = false;
  try { S.tmp.needPersist = false; remoteOld = !setContent(await S.be.loadContent()) || S.tmp.needPersist; } catch (e) {}
  S.settings = await S.be.loadSettings().catch(() => ({}));
  S.be.onAuth(async user => {
    S.user = user; S.st = null;
    if (!user) { S.admin = false; if (!/login/.test(location.hash)) location.hash = "#/welcome"; render(); return; }
    S.admin = S.be.isAdmin(user);
    // Admin birinchi kirganda yangi o'quv dasturini serverga yozadi
    if (S.admin && remoteOld && S.be.mode !== "demo") { remoteOld = false; persistContent(true); }
    S.be.loadSettings().then(x => { S.settings = x; }).catch(() => {});
    render();
    let st = null;
    try { st = await S.be.loadState(user.uid); } catch (e) { st = LS.get("zp_state_cache_" + user.uid, null); }
    if (!st) st = newState({ ...user, name: S.pendingName || user.name });
    S.st = migrate(st);
    applyTheme();
    save(true);
    rollLeague();
    if (/welcome|login/.test(location.hash) || !location.hash) location.hash = "#/home"; else render();
  });
}
window.addEventListener("beforeunload", () => { if (S.st) LS.set("zp_state_cache_" + S.user.uid, S.st); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && S.st) { LS.set("zp_state_cache_" + S.user.uid, S.st); save(true); } });
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNative()) navigator.serviceWorker.register("sw.js").catch(() => {});
window.__zp = S;
install({ S, ROUTES, ACT, $app, top, nav, pills, ic, ICON, img, T, t, esc, rich, auto, toast, go, render, speak, speakWait, listen, canListen, similarity,
  session, resultView, addXP, act, save, dayKey, addDays, shuffle, dictWords, allWords, wordByKey, currentLevel, lvLabel, findUnit, openUnits, sentences,
  beep, ring, liveStreak: () => liveStreak(), plugin, gemini, aiKey, md, getScript, LS });
installAI({ S, ROUTES, ACT, $app, top, ic, ICON, img, T, t, esc, rich, toast, go, render, speak, listen, canListen, addXP, act, save, dayKey,
  currentLevel, lvLabel, findUnit, gemini, aiKey, md, getScript, tw, LS, mistakeText: m => mistakeText(m) });
installSocial({ S, ROUTES, ACT, $app, top, img, T, t, esc, rich, toast, go, save, plugin, session, addXP, avatar, ICON, weekKey, currentLevel, findUnit, lvLabel });
boot();
