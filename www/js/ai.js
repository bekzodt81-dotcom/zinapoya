// Zinapoya — AI bo'limlari (Gemini): rol o'yini, Speaking Club, xatolar tahlili
let X = null;
export function installAI(ctx) { X = ctx; Object.assign(X.ROUTES, ROUTES); Object.assign(X.ACT, ACT); }
const ROUTES = {}, ACT = {};
const h = s => X.T(s);
const lang = () => X.getScript() === "cyr" ? "o'zbek tilida, KIRILL yozuvida" : "o'zbek tilida, LOTIN yozuvida";
const noKey = () => `<div class="card center">${X.img("mascot-think", "mascot-sm")}<p>${h("Bu bo'lim sun'iy intellekt (Gemini) bilan ishlaydi. Admin Gemini kalitini kiritgach, ochiladi.")}</p></div>`;

// ======================= AI suhbatdosh (rol o'yini) =======================
const SCENES = [
  { id: "cafe", e: "☕", t: "Kafeda buyurtma", r: "a friendly waiter in a London café", g: "Order a drink and something to eat, ask the price, and pay." },
  { id: "airport", e: "✈️", t: "Aeroportda ro'yxatdan o'tish", r: "an airline check-in agent at the airport", g: "Check in for your flight, ask about luggage and the gate." },
  { id: "hotel", e: "🏨", t: "Mehmonxona", r: "a hotel receptionist", g: "Check in, ask about breakfast and Wi-Fi, report a problem in your room." },
  { id: "shop", e: "🛍️", t: "Kiyim do'koni", r: "a shop assistant in a clothes shop", g: "Find a jacket in your size, try it on, ask for a discount." },
  { id: "doctor", e: "🩺", t: "Shifokor qabulida", r: "a family doctor", g: "Describe your symptoms and understand the doctor's advice." },
  { id: "direction", e: "🗺️", t: "Yo'l so'rash", r: "a local person on the street in New York", g: "Ask how to get to the museum and the nearest metro station." },
  { id: "interview", e: "💼", t: "Ishga suhbat", r: "an HR manager interviewing a candidate for an office job", g: "Answer interview questions about yourself, your experience and goals." },
  { id: "friend", e: "🙂", t: "Yangi do'st bilan tanishuv", r: "a friendly student from Canada you just met", g: "Introduce yourself, talk about hobbies, family and your city." },
  { id: "phone", e: "📞", t: "Telefon orqali", r: "a receptionist at a dental clinic answering the phone", g: "Book an appointment for next week." },
  { id: "debate", e: "🗣️", t: "Munozara (B2+)", r: "a debate partner with the opposite opinion", g: "Discuss whether social media does more harm than good. Defend your opinion." }
];
ROUTES.roleplay = (id) => {
  if (!id) {
    X.$app.innerHTML = `${X.top("AI suhbatdosh", "#/practice")}
      <div class="banner t-violet">${X.img("board", "b-img")}<div><h3>${h("Real vaziyatlarda gapirishni mashq qiling")}</h3><p>${h("AI rolga kiradi, siz inglizcha javob berasiz. Har bir xatongiz o'zbekcha tushuntiriladi.")}</p></div></div>
      ${SCENES.map(s => `<button class="card media-card" data-go="#/roleplay/${s.id}" style="text-align:left"><div class="mi">${s.e}</div><div class="grow"><h3>${h(s.t)}</h3><p>${X.esc(s.g)}</p></div></button>`).join("")}`;
    return;
  }
  const sc = SCENES.find(s => s.id === id); if (!sc) return X.go("#/roleplay");
  X.S.tmp.rp = X.S.tmp.rp && X.S.tmp.rp.id === id ? X.S.tmp.rp : { id, msgs: [] };
  X.$app.innerHTML = `${X.top(sc.e + " " + X.t(sc.t), "#/roleplay", `<button class="back" data-act="rpReset" title="restart">↺</button>`)}
    <div class="goalcard">${X.ic("target")}<div><small>${h("Vazifa")}</small><div>${X.esc(sc.g)}</div></div></div>
    <div class="chatbox" id="rpc"></div>
    <div class="rp-in"><textarea id="rpt" rows="2" placeholder="${h("Inglizcha yozing yoki mikrofonni bosing…")}"></textarea>
      <div class="row">${X.canListen() ? `<button class="btn sm ghost" data-act="rpMic">${X.ICON.mic}</button>` : ""}<button class="btn sm" data-act="rpSend">${h("Yuborish")} ➤</button></div></div>`;
  drawRp();
  if (!X.S.tmp.rp.msgs.length) rpTurn();
};
function drawRp() {
  const box = document.getElementById("rpc"); if (!box) return;
  box.innerHTML = X.S.tmp.rp.msgs.map(m => m.role === "model"
    ? `<div class="msg l">${X.img("mascot-wave", "rp-av")}<div class="bub" data-act="say" data-t="${X.esc(m.reply)}"><div class="en">${X.tw(m.reply)}</div>${m.uz ? `<div class="uz">${h(m.uz)}</div>` : ""}</div></div>`
    : `<div class="msg r"><div class="bub"><div class="en">${X.esc(m.text)}</div>${m.fix ? `<div class="fix">✏️ ${X.esc(m.fix)}${m.why ? `<br><span class="small">${h(m.why)}</span>` : ""}</div>` : m.checked ? `<div class="fix ok">✓ ${h("To'g'ri!")}</div>` : ""}</div></div>`).join("")
    + (X.S.tmp.rpBusy ? `<div class="msg l">${X.img("mascot-think", "rp-av")}<div class="bub"><span class="dots"><i></i><i></i><i></i></span></div></div>` : "");
  box.lastElementChild && box.lastElementChild.scrollIntoView({ block: "end", behavior: "smooth" });
}
async function rpTurn(userText) {
  const rp = X.S.tmp.rp, sc = SCENES.find(s => s.id === rp.id), key = await X.aiKey();
  if (!key) { document.getElementById("rpc").innerHTML = noKey(); return; }
  const lvl = X.lvLabel(X.currentLevel());
  const sys = `You are role-playing as ${sc.r}. The learner's English level is ${lvl}. Scenario goal for the learner: ${sc.g}
Rules: stay in character, speak natural English adapted to the learner's level (short sentences for A0–A2), at most 2 sentences per turn, and always end with a question or a prompt that keeps the conversation going.
Also check the learner's LAST message for mistakes.
Return ONLY JSON: {"reply": "<your in-character English reply>", "uz": "<translation of your reply, ${lang()}>", "fix": "<corrected version of the learner's last message, or empty string if it was correct or there was no message>", "why": "<very short explanation of the correction, ${lang()}, or empty>", "done": <true if the scenario goal is fully achieved>}`;
  const contents = [];
  rp.msgs.forEach(m => contents.push(m.role === "model" ? { role: "model", parts: [{ text: JSON.stringify({ reply: m.reply }) }] } : { role: "user", parts: [{ text: m.text }] }));
  if (!contents.length) contents.push({ role: "user", parts: [{ text: "(Start the conversation. Greet the learner in character.)" }] });
  X.S.tmp.rpBusy = true; drawRp();
  try {
    const j = await X.gemini(key, sys, contents, { json: true, temperature: 0.7, max: 600 });
    const last = rp.msgs[rp.msgs.length - 1];
    if (last && last.role === "user") { last.fix = j.fix && j.fix.trim() && j.fix.trim().toLowerCase() !== last.text.trim().toLowerCase() ? j.fix : ""; last.why = last.fix ? j.why : ""; last.checked = true; }
    rp.msgs.push({ role: "model", reply: j.reply || "…", uz: j.uz || "" });
    X.S.tmp.rpBusy = false; drawRp(); X.speak(j.reply || "");
    if (userText) { X.addXP(3); X.act().drills = (X.act().drills || 0) + 1; }
    if (j.done) X.toast("🎉 " + X.t("Vazifa bajarildi! Barakalla!"), 3000);
  } catch (e) { X.S.tmp.rpBusy = false; drawRp(); X.toast(e.message); }
}
ACT.rpSend = () => {
  const ta = document.getElementById("rpt"), v = ta.value.trim(); if (!v || X.S.tmp.rpBusy) return;
  X.S.tmp.rp.msgs.push({ role: "user", text: v }); ta.value = ""; drawRp(); rpTurn(v);
};
ACT.rpMic = async () => {
  try { X.toast("🎤 " + X.t("Gapiring…"), 2000); const r = await X.listen(); if (r[0]) { document.getElementById("rpt").value = r[0]; ACT.rpSend(); } }
  catch (e) { X.toast(e.message || "Mikrofon xatosi"); }
};
ACT.rpReset = () => { X.S.tmp.rp = null; X.render(); };

// ======================= Speaking Club =======================
const TOPICS = [
  ["A", "Tell me about your family.", "Oilangiz haqida gapirib bering."],
  ["A", "Describe your daily routine.", "Kundalik tartibingizni tasvirlang."],
  ["A", "What is your favourite food and why?", "Sevimli taomingiz qaysi va nega?"],
  ["A", "Describe your home town.", "Tug'ilgan shahringizni tasvirlang."],
  ["A", "What did you do last weekend?", "O'tgan dam olish kunlari nima qildingiz?"],
  ["B", "Describe a person who inspires you.", "Sizni ilhomlantiradigan insonni tasvirlang."],
  ["B", "What are the advantages and disadvantages of living in a big city?", "Katta shaharda yashashning afzallik va kamchiliklari."],
  ["B", "Talk about a book or film that changed your opinion about something.", "Fikringizni o'zgartirgan kitob yoki film haqida."],
  ["B", "How has technology changed the way people communicate?", "Texnologiya muloqotni qanday o'zgartirdi?"],
  ["B", "Describe your dream job and how you plan to get it.", "Orzuingizdagi kasb va unga qanday erishmoqchisiz."],
  ["C", "Should university education be free for everyone? Why or why not?", "Oliy ta'lim hamma uchun bepul bo'lishi kerakmi?"],
  ["C", "Is artificial intelligence more of an opportunity or a threat?", "Sun'iy intellekt — imkoniyatmi yoki xavf?"],
  ["C", "What makes a good leader?", "Yaxshi rahbar qanday bo'lishi kerak?"],
  ["C", "How can cities become more environmentally friendly?", "Shaharlarni qanday qilib ekologik toza qilish mumkin?"]
];
function weekTopic() {
  const code = (X.currentLevel() || {}).code || "A1", band = /^A/.test(code) ? "A" : /^B/.test(code) ? "B" : "C";
  const list = TOPICS.filter(t => t[0] === band), wk = Math.floor(Date.now() / (7 * 864e5));
  return list[wk % list.length];
}
ROUTES.club = () => {
  const tp = weekTopic(), last = (X.S.st.club || [])[0];
  X.$app.innerHTML = `${X.top("Speaking Club", "#/practice")}
    <div class="banner t-amber">${X.img("mic", "b-img")}<div><small>${h("Haftaning mavzusi")}</small><h3>${X.esc(tp[1])}</h3><p>${h(tp[2])}</p></div></div>
    <div class="card"><h3>${h("Qanday ishlaydi?")}</h3><div class="small">1) ${h("30–90 soniya gapiring (yoki yozing).")}<br>2) ${h("AI nutqingizni baholaydi: ravonlik, grammatika, lug'at.")}<br>3) ${h("Xatolar va yaxshiroq variant ko'rsatiladi.")}</div></div>
    ${window.MediaRecorder ? `<button class="btn amber" data-act="clubRec" id="clubRec">${X.ICON.mic} ${h("Yozishni boshlash")}</button><div class="gap"></div>` : ""}
    <textarea id="clubT" rows="4" placeholder="${h("Yoki javobingizni inglizcha yozing…")}"></textarea><div class="gap"></div>
    <button class="btn" data-act="clubSend">${h("Baholash")} ➤</button>
    <div id="clubRes">${last && last.topic === tp[1] ? clubResult(last) : ""}</div>`;
};
let CLUB = null;
ACT.clubRec = async el => {
  if (CLUB) { CLUB.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream), chunks = []; let sec = 0;
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const tm = setInterval(() => { sec++; el.innerHTML = `⏹ ${h("To'xtatish")} · ${sec}s`; if (sec >= 120) mr.stop(); }, 1000);
    mr.onstop = async () => {
      clearInterval(tm); stream.getTracks().forEach(t => t.stop()); CLUB = null;
      el.innerHTML = `${X.ICON.mic} ${h("Qayta yozish")}`;
      const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
      X.S.tmp.clubAudio = { blob, mime: (mr.mimeType || "audio/webm").split(";")[0] };
      X.toast("✓ " + X.t("Yozildi. Endi \"Baholash\"ni bosing."));
    };
    mr.start(); CLUB = { stop: () => mr.state !== "inactive" && mr.stop() };
    el.innerHTML = `⏹ ${h("To'xtatish")} · 0s`;
  } catch (e) { X.toast("Mikrofonga ruxsat bering"); }
};
const b64 = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(blob); });
ACT.clubSend = async () => {
  const key = await X.aiKey(); const box = document.getElementById("clubRes");
  if (!key) { box.innerHTML = noKey(); return; }
  const tp = weekTopic(), text = (document.getElementById("clubT").value || "").trim(), au = X.S.tmp.clubAudio;
  if (!text && !au) return X.toast("Avval gapiring yoki yozing");
  box.innerHTML = '<div class="spin"></div>';
  const sys = `You are an experienced, encouraging English speaking examiner. The learner's level: ${X.lvLabel(X.currentLevel())}. Topic: "${tp[1]}".
Evaluate the learner's answer${au ? " (audio recording — first transcribe it exactly)" : ""}. Return ONLY JSON:
{"transcript": "<exact transcript of what the learner said/wrote>", "fluency": <0-10>, "grammar": <0-10>, "vocabulary": <0-10>, "pronunciation": <0-10 or null if text>,
"cefr": "<estimated CEFR level of this answer>", "good": "<what was good, ${lang()}>",
"mistakes": [{"wrong": "<learner's phrase>", "right": "<correct English>", "why": "<short explanation, ${lang()}>"}],
"better": "<an improved natural version of the answer in English, same ideas, about the same length>", "tip": "<one practical tip for next time, ${lang()}>"}`;
  const parts = [];
  if (au) parts.push({ inlineData: { mimeType: au.mime, data: await b64(au.blob) } });
  if (text) parts.push({ text });
  try {
    const j = await X.gemini(key, sys, [{ role: "user", parts }], { json: true, max: 1800 });
    const rec = { ...j, topic: tp[1], date: X.dayKey() };
    X.S.st.club = [rec, ...(X.S.st.club || [])].slice(0, 10); X.addXP(10); X.save();
    box.innerHTML = clubResult(rec);
  } catch (e) { box.innerHTML = `<div class="fb bad">${X.esc(e.message)}</div>`; }
};
function clubResult(j) {
  const sc = [["Ravonlik", j.fluency], ["Grammatika", j.grammar], ["Lug'at", j.vocabulary], ["Talaffuz", j.pronunciation]].filter(x => x[1] != null);
  return `<div class="card"><div class="row"><h3 class="grow">${h("Natija")}</h3>${j.cefr ? `<span class="lvchip">${X.esc(j.cefr)}</span>` : ""}</div>
    <div class="rings">${sc.map(([n, v]) => `<div class="rg">${X.S.tmp.ring ? "" : ""}<b style="font-size:22px">${v}/10</b><span>${h(n)}</span></div>`).join("")}</div></div>
    ${j.transcript ? `<div class="card"><small class="muted">${h("Siz aytgan matn")}</small><div class="en">${X.tw(j.transcript)}</div></div>` : ""}
    ${j.good ? `<div class="card"><b>👍 ${h("Yaxshi tomonlari")}</b><div>${X.rich(j.good)}</div></div>` : ""}
    ${(j.mistakes || []).length ? `<div class="card"><b>✏️ ${h("Xatolar")}</b>${j.mistakes.map(m => `<div class="mistake" style="margin-top:8px"><div class="wrong">✗ ${X.esc(m.wrong)}</div><div class="right" data-act="say" data-t="${X.esc(m.right)}">✓ ${X.esc(m.right)}</div><div class="small muted">${X.rich(m.why || "")}</div></div>`).join("")}</div>` : ""}
    ${j.better ? `<div class="card"><b>🌟 ${h("Yaxshiroq variant")}</b><div class="en" data-act="say" data-t="${X.esc(j.better)}">${X.tw(j.better)}</div></div>` : ""}
    ${j.tip ? `<div class="card tip">${X.img("mascot-think", "tip-img")}<div>${X.rich(j.tip)}</div></div>` : ""}`;
}

// ======================= Xatolar tahlili =======================
ROUTES.analysis = () => {
  const ms = (X.S.st.mistakes || []).filter(m => m.it).slice(0, 40), last = X.S.st.analysis;
  X.$app.innerHTML = `${X.top("Xatolar tahlili", "#/stats")}
    <div class="banner t-pink">${X.img("notebook", "b-img")}<div><h3>${h("AI xatolaringizni tahlil qiladi")}</h3><p>${h("Qaysi mavzular zaif ekanini va qaysi darslarni takrorlash kerakligini aytadi.")}</p></div></div>
    <p class="muted small">${h("Tahlil uchun xatolar")}: ${ms.length}</p>
    <button class="btn amber" data-act="runAnalysis" ${ms.length < 3 ? "disabled" : ""}>${h(ms.length < 3 ? "Kamida 3 ta xato kerak" : "Tahlil qilish")}</button>
    <div id="anRes">${last ? anResult(last) : ""}</div>`;
};
ACT.runAnalysis = async () => {
  const key = await X.aiKey(), box = document.getElementById("anRes");
  if (!key) { box.innerHTML = noKey(); return; }
  box.innerHTML = '<div class="spin"></div>';
  const ms = (X.S.st.mistakes || []).filter(m => m.it).slice(0, 40).map(m => {
    const it = m.it, f = m.unit && X.findUnit(m.unit);
    const q = it.q || it.s || it.en || it.say || "", ans = it.o ? it.o[it.a] : (it.a || it.en || "");
    return `- [${m.unit || "-"}${f ? " " + f.unit.title.replace(/`/g, "") : ""}] ${q} → correct: ${ans} (missed ${m.n}x)`;
  }).join("\n");
  const units = X.S.content.levels.flatMap(l => l.units.map(u => `${u.id}: ${u.title.replace(/`/g, "")}`)).join("\n");
  const sys = `You are an expert English teacher for Uzbek learners. Analyse the learner's mistakes and find patterns. Answer ${lang()}.
Return ONLY JSON: {"summary": "<2-3 sentences>", "weak": [{"topic": "<grammar/vocabulary topic>", "why": "<what exactly goes wrong>", "unit": "<best matching lesson id from the list>"}], "plan": ["<concrete step>", "<step>", "<step>"]}
Lessons:\n${units}`;
  try {
    const j = await X.gemini(key, sys, "Mistakes:\n" + ms, { json: true, max: 1400 });
    X.S.st.analysis = { ...j, date: X.dayKey() }; X.save(); box.innerHTML = anResult(X.S.st.analysis);
  } catch (e) { box.innerHTML = `<div class="fb bad">${X.esc(e.message)}</div>`; }
};
function anResult(j) {
  return `<div class="card"><small class="muted">${X.esc(j.date || "")}</small><div>${X.rich(j.summary || "")}</div></div>
    ${(j.weak || []).map(w => { const f = w.unit && X.findUnit(w.unit); return `<div class="card"><b>⚠️ ${X.rich(w.topic)}</b><div class="small">${X.rich(w.why || "")}</div>
      ${f ? `<button class="btn sm ghost" style="margin-top:8px" data-go="#/unit/${f.unit.id}/grammar">${X.rich(f.unit.title)} →</button>` : ""}</div>`; }).join("")}
    ${(j.plan || []).length ? `<div class="card"><b>📋 ${h("Reja")}</b><ol>${j.plan.map(p => `<li>${X.rich(p)}</li>`).join("")}</ol></div>` : ""}`;
}
