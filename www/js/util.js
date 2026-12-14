// Umumiy yordamchi funksiyalar: yozuv (lotin/kirill), sana, ovoz, PDF, kalendar.

// ---------- Yozuv: lotin -> kirill ----------
let SCRIPT = "lat";
try { SCRIPT = localStorage.getItem("zp_script") || "lat"; } catch (e) {}
export function getScript() { return SCRIPT; }
export function setScript(s) { SCRIPT = s; try { localStorage.setItem("zp_script", s); } catch (e) {} }

const APOS = "['ʻʼ‘’`]";
const MAP = [
  [new RegExp("O" + APOS, "g"), "Ў"], [new RegExp("o" + APOS, "g"), "ў"],
  [new RegExp("G" + APOS, "g"), "Ғ"], [new RegExp("g" + APOS, "g"), "ғ"],
  [/Sh/g, "Ш"], [/SH/g, "Ш"], [/sh/g, "ш"],
  [/Ch/g, "Ч"], [/CH/g, "Ч"], [/ch/g, "ч"],
  [/Yo/g, "Ё"], [/YO/g, "Ё"], [/yo/g, "ё"],
  [/Yu/g, "Ю"], [/YU/g, "Ю"], [/yu/g, "ю"],
  [/Ya/g, "Я"], [/YA/g, "Я"], [/ya/g, "я"],
  [/Ye/g, "Е"], [/YE/g, "Е"], [/ye/g, "е"],
  [/Ts/g, "Ц"], [/ts/g, "ц"]
];
const SINGLE = { a:"а",b:"б",d:"д",e:"е",f:"ф",g:"г",h:"ҳ",i:"и",j:"ж",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",q:"қ",r:"р",s:"с",t:"т",u:"у",v:"в",x:"х",y:"й",z:"з",c:"к",w:"в" };

function latToCyrPlain(s) {
  // so'z boshidagi "e" -> "э"
  s = s.replace(/(^|[^A-Za-zʻʼ'‘’])([Ee])/g, (m, p, e) => p + (e === "E" ? "Э" : "э"));
  for (const [re, to] of MAP) s = s.replace(re, to);
  s = s.replace(/[ʼ'’]/g, "ъ");
  let out = "";
  for (const ch of s) {
    const low = ch.toLowerCase();
    if (SINGLE[low]) out += ch === low ? SINGLE[low] : SINGLE[low].toUpperCase();
    else out += ch;
  }
  return out;
}

// `...` ichidagi inglizcha matn o'zgarmaydi
export function t(s) {
  if (s == null) return "";
  s = String(s);
  if (SCRIPT !== "cyr") return s;
  return s.split(/(`[^`]*`)/).map(part => part.startsWith("`") ? part : latToCyrPlain(part)).join("");
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}

// Matn: t() + HTML xavfsiz + `inglizcha` qalin + yangi qatorlar
export function rich(s) {
  const txt = t(s);
  return txt.split(/(`[^`]*`)/).map(p => p.startsWith("`") && p.endsWith("`") && p.length > 1
    ? `<b class="en">${esc(p.slice(1, -1))}</b>`
    : esc(p).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  ).join("").replace(/\n/g, "<br>");
}

// Ustoz javobi uchun oddiy markdown
export function md(s) {
  let h = esc(s || "");
  h = h.replace(/^### (.*)$/gm, "<h4>$1</h4>").replace(/^## (.*)$/gm, "<h4>$1</h4>").replace(/^# (.*)$/gm, "<h3>$1</h3>");
  h = h.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, '<b class="en">$1</b>');
  h = h.replace(/^\s*[-*] (.*)$/gm, "<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g, m => "<ul>" + m.replace(/\n/g, "") + "</ul>\n");
  return h.replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
}

// ---------- Sana ----------
export function dayKey(d = new Date()) {
  const z = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function weekKey(d = new Date()) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((x - y0) / 86400000 + 1) / 7);
  return `${x.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
}
export function addDays(key, n) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return dayKey(dt);
}
export function daysBetween(a, b) {
  const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
  return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 86400000);
}
export const WEEKDAYS = ["Du", "Se", "Chor", "Pay", "Ju", "Shan", "Yak"];
export function mondayOf(key = dayKey()) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const wd = (dt.getDay() + 6) % 7;
  return addDays(key, -wd);
}

export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- Capacitor plaginlari (APK ichida) ----------
function cap() { return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor : null; }
const PCACHE = {};
export function plugin(name) {
  const C = cap();
  if (!C) return null;
  if (PCACHE[name]) return PCACHE[name];
  const p = pluginRaw(C, name); if (p) PCACHE[name] = p; return p;
}
function pluginRaw(C, name) {
  try { if (C.Plugins && C.Plugins[name]) return C.Plugins[name]; } catch (e) {}
  try { if (C.registerPlugin) return C.registerPlugin(name); } catch (e) {}
  return null;
}
export const isNative = () => !!cap();

// ---------- Ovoz: eshitish ----------
let RATE = 0.9;
try { RATE = parseFloat(localStorage.getItem("zp_rate") || "0.9"); } catch (e) {}
export function setRate(r) { RATE = r; try { localStorage.setItem("zp_rate", r); } catch (e) {} }
export function getRate() { return RATE; }

// Tabiiy ovozlar: darslardagi gaplar oldindan neyron TTS bilan yozib qo'yilgan (www/audio).
// Yozuv topilmasa — qurilmaning eng yaxshi inglizcha ovozi ishlatiladi.
let AIDX = null, CUR = null;
const KEYC = new Map();
const normT = s => String(s || "").trim().replace(/\s+/g, " ");
export async function loadAudio() {
  try { const r = await fetch("audio/index.json", { cache: "no-cache" }); AIDX = new Set(r.ok ? await r.json() : []); } catch (e) { AIDX = new Set(); }
}
async function akey(text, v) {
  const s = v + "|" + normT(text);
  if (KEYC.has(s)) return KEYC.get(s);
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s));
  const k = [...new Uint8Array(buf)].slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("");
  KEYC.set(s, k); return k;
}
async function clipUrl(text, v = "f") {
  if (!AIDX || !AIDX.size || !(window.crypto && crypto.subtle)) return null;
  for (const vv of v === "f" ? ["f"] : [v, "f"]) { const k = await akey(text, vv); if (AIDX.has(k)) return "audio/" + k + ".mp3"; }
  return null;
}
function playUrl(url, rate) {
  return new Promise(res => {
    stopSpeak();
    const a = new Audio(url); CUR = a;
    a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true;
    a.playbackRate = Math.max(0.5, Math.min(1.6, (rate || RATE) / 0.9));
    const done = () => { if (CUR === a) CUR = null; res(true); };
    a.onended = done; a.onpause = done; a.onerror = () => res(false);
    a.play().catch(() => res(false));
  });
}

// Qurilma ovozlaridan eng tabiiysini tanlash (zaxira)
let BEST = undefined, NVOICE = undefined;
function bestWebVoice() {
  if (BEST !== undefined && BEST) return BEST;
  const vs = ("speechSynthesis" in window ? speechSynthesis.getVoices() : []).filter(v => /^en/i.test(v.lang));
  if (!vs.length) return null;
  const score = v => (/natural|neural|online|premium|enhanced/i.test(v.name) ? 50 : 0) + (/google us english|samantha|aria|jenny|ava|zira|allison|susan/i.test(v.name) ? 30 : 0)
    + (/en[-_]US/i.test(v.lang) ? 10 : /en[-_]GB/i.test(v.lang) ? 6 : 0) + (v.localService === false ? 5 : 0);
  BEST = vs.sort((a, b) => score(b) - score(a))[0];
  return BEST;
}
async function nativeVoice(tts) {
  if (NVOICE !== undefined) return NVOICE;
  NVOICE = null;
  try {
    const { voices } = await tts.getSupportedVoices();
    let best = -1, bs = -1;
    (voices || []).forEach((v, i) => {
      if (!/^en[-_]US/i.test(v.lang || "")) return;
      const s = (/network/i.test(v.voiceURI || v.name || "") ? 20 : 0) + (v.localService === false ? 10 : 0) + (/x-(iol|iom|tpf|sfg|tpd)/i.test(v.voiceURI || v.name || "") ? 5 : 0);
      if (s > bs) { bs = s; best = i; }
    });
    if (best >= 0) NVOICE = best;
  } catch (e) {}
  return NVOICE;
}
async function ttsSpeak(text, rate, wait) {
  const r = rate || RATE;
  const tts = plugin("TextToSpeech");
  if (tts) {
    const voice = await nativeVoice(tts);
    const opts = { text, lang: "en-US", rate: r, pitch: 1.0, volume: 1.0 }; if (voice != null) opts.voice = voice;
    const p = tts.speak(opts).catch(() => tts.speak({ text, lang: "en-US", rate: r }).catch(() => {}));
    return wait ? p : undefined;
  }
  if (!("speechSynthesis" in window)) return;
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = r;
    const v = bestWebVoice(); if (v) u.voice = v;
    const done = () => { clearTimeout(tm); res(); };
    const tm = setTimeout(done, 1500 + text.length * 120);
    u.onend = done; u.onerror = done;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    if (!wait) res();
  });
}
if ("speechSynthesis" in window) try { speechSynthesis.onvoiceschanged = () => { BEST = undefined; }; } catch (e) {}

// v: "f" — ayol ovozi (asosiy), "m" — erkak ovozi (suhbatlarda); rate — vaqtincha tezlik (sekin tinglash)
export async function speak(text, v = "f", rate) {
  const url = await clipUrl(text, v);
  if (url) { const ok = await playUrl(url, rate).catch(() => false); if (ok) return; }
  stopSpeak(); ttsSpeak(text, rate, false);
}
// Gap tugaguncha kutadi (suhbatni ketma-ket tinglash uchun)
export async function speakWait(text, v = "f") {
  const url = await clipUrl(text, v);
  if (url && await playUrl(url)) return;
  stopSpeak(); return ttsSpeak(text, null, true);
}
export function stopSpeak() {
  try { if (CUR) { CUR.pause(); CUR = null; } } catch (e) {}
  try { const tts = plugin("TextToSpeech"); if (tts) tts.stop(); else if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
}

// ---------- Ovoz: talaffuzni tekshirish ----------
export function canListen() {
  return !!plugin("SpeechRecognition") || !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}
export async function listen() {
  const sr = plugin("SpeechRecognition");
  if (sr) {
    try {
      const perm = await sr.requestPermissions?.();
      const res = await sr.start({ language: "en-US", maxResults: 3, partialResults: false, popup: false });
      return (res && res.matches) || [];
    } catch (e) { throw new Error("Mikrofon ishlamadi"); }
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) throw new Error("Bu qurilmada ovozni tanish mavjud emas");
  return new Promise((resolve, reject) => {
    const r = new SR();
    r.lang = "en-US"; r.maxAlternatives = 3; r.interimResults = false;
    r.onresult = e => resolve(Array.from(e.results[0]).map(x => x.transcript));
    r.onerror = e => reject(new Error(e.error || "xato"));
    r.onnomatch = () => resolve([]);
    r.start();
  });
}
export function similarity(a, b) {
  a = a.toLowerCase().replace(/[^a-z ]/g, "").trim(); b = b.toLowerCase().replace(/[^a-z ]/g, "").trim();
  if (!a || !b) return 0;
  const m = a.length, n = b.length, dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - dp[m][n] / Math.max(m, n);
}

// ---------- Fayl saqlash (veb va APK) ----------
export async function saveFile(filename, base64, mime) {
  const fs = plugin("Filesystem"), share = plugin("Share");
  if (fs && share) {
    const r = await fs.writeFile({ path: filename, data: base64, directory: "CACHE" });
    await share.share({ title: filename, url: r.uri });
    return;
  }
  const bin = atob(base64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const blob = new Blob([arr], { type: mime });
  const file = new File([blob], filename, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad/i.test(navigator.userAgent)) {
    try { await navigator.share({ files: [file], title: filename }); return; } catch (e) {}
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- JPEG -> PDF (kutubxonasiz) ----------
export function jpegToPdfBase64(jpegDataUrl, wPx, hPx) {
  const jpg = atob(jpegDataUrl.split(",")[1]);
  const W = 842, H = Math.round(842 * hPx / wPx); // A4 albom kengligi
  const objs = [];
  const enc = s => s;
  objs.push("<< /Type /Catalog /Pages 2 0 R >>");
  objs.push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  objs.push(null); // rasm
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  objs.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offs = [];
  objs.forEach((o, i) => {
    offs.push(pdf.length);
    if (o === null) {
      pdf += `${i + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n` + jpg + "\nendstream\nendobj\n";
    } else pdf += `${i + 1} 0 obj\n${enc(o)}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return btoa(pdf);
}

// ---------- Kalendar eslatmasi (.ics) — iPhone uchun ----------
export function icsBase64(hhmm) {
  const [h, m] = hhmm.split(":");
  const d = dayKey().replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zinapoya//UZ", "BEGIN:VEVENT",
    `UID:zinapoya-daily-${Date.now()}@zinapoya`, `DTSTART:${d}T${h}${m}00`, `DURATION:PT10M`,
    "RRULE:FREQ=DAILY", "SUMMARY:Zinapoya: bugungi 5 ta so'z", "DESCRIPTION:Ingliz tili: bugun 5 ta yangi so'z yodlang!",
    "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Zinapoya", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  return btoa(unescape(encodeURIComponent(ics)));
}
