// Zinapoya — ijtimoiy bo'limlar: haftalik ligalar, do'st bilan duel, o'qituvchi rejimi (sinflar)
let X = null;
export function installSocial(ctx) { X = ctx; Object.assign(X.ROUTES, ROUTES); Object.assign(X.ACT, ACT); }
const ROUTES = {}, ACT = {};
const h = s => X.T(s);

// ======================= Ligalar =======================
export const LEAGUES = [
  { n: "Bronza", e: "🥉", c: "#cd7f32" }, { n: "Kumush", e: "🥈", c: "#b8c2d9" }, { n: "Oltin", e: "🥇", c: "#ffc54d" },
  { n: "Sapfir", e: "💎", c: "#4c8dff" }, { n: "Yoqut", e: "❤️‍🔥", c: "#ff5d8f" }, { n: "Olmos", e: "👑", c: "#8b6cff" }
];
const UP = 0.2, DOWN = 0.2; // yuqoridagi 20% ko'tariladi, pastdagi 20% tushadi
// Yangi hafta boshlanganda o'tgan hafta natijasiga ko'ra liga yangilanadi
export async function rollLeague() {
  const st = X.S.st, wk = X.weekKey();
  st.league = st.league || { tier: 0, week: wk };
  if (st.league.week === wk) return;
  const prev = st.league.week, myTier = st.league.tier || 0;
  try {
    const list = (await X.S.be.listPublic()).filter(p => (p.league || 0) === myTier && p.lwKey === prev);
    const me = list.find(p => p.uid === X.S.user.uid) || { uid: X.S.user.uid, lwXp: st.lastWeekXp || 0 };
    if (!list.includes(me)) list.push(me);
    list.sort((a, b) => (b.lwXp || 0) - (a.lwXp || 0));
    const rank = list.indexOf(me), n = list.length;
    let tier = myTier, msg = "";
    if ((me.lwXp || 0) > 0 && rank < Math.max(1, Math.ceil(n * UP)) && tier < LEAGUES.length - 1) { tier++; msg = `🎉 ${X.t("Tabriklaymiz! Siz")} ${X.t(LEAGUES[tier].n)} ${X.t("ligasiga ko'tarildingiz!")}`; }
    else if (n >= 5 && rank >= n - Math.floor(n * DOWN) && tier > 0) { tier--; msg = `${X.t("Afsuski,")} ${X.t(LEAGUES[tier].n)} ${X.t("ligasiga tushdingiz. Bu hafta qayta ko'tariling!")}`; }
    st.league = { tier, week: wk, lastRank: rank + 1, lastN: n };
    if (msg) setTimeout(() => X.toast(msg, 4500), 1200);
  } catch (e) { st.league.week = wk; }
  X.save();
}
export function leagueView(list) {
  const st = X.S.st, tier = (st.league || {}).tier || 0, L = LEAGUES[tier], wk = X.weekKey();
  const rows = list.filter(p => (p.league || 0) === tier).map(p => ({ ...p, s: p.weekKey === wk ? p.weekXp || 0 : 0 }));
  if (!rows.find(p => p.uid === X.S.user.uid)) rows.push({ uid: X.S.user.uid, name: st.name, photo: st.photo, s: 0 });
  rows.sort((a, b) => b.s - a.s);
  const n = rows.length, up = Math.max(1, Math.ceil(n * UP)), down = n >= 5 ? n - Math.floor(n * DOWN) : n + 1;
  return `<div class="league-head" style="--c:${L.c}"><div class="le">${L.e}</div><div class="grow"><h2>${h(L.n)} ${h("ligasi")}</h2>
      <div class="small">${h("Yuqoridagi")} ${up} ${h("kishi keyingi ligaga ko'tariladi")}${tier ? ", " + h("pastdagilar tushadi") : ""}.</div></div></div>
    <div class="league-steps">${LEAGUES.map((l, i) => `<span class="${i === tier ? "on" : i < tier ? "past" : ""}" title="${l.n}">${l.e}</span>`).join("")}</div>
    <div class="card">${rows.map((p, i) => `${i === up ? `<div class="zone up">▲ ${h("Ko'tarilish zonasi")}</div>` : ""}${i === down ? `<div class="zone down">▼ ${h("Tushish zonasi")}</div>` : ""}
      <div class="rk ${p.uid === X.S.user.uid ? "me" : ""}"><div class="p">${i + 1}</div>${X.avatar(p.name, p.uid, false, p.photo)}<div class="n">${X.esc(p.name)}</div>
      ${p.uid !== X.S.user.uid ? `<button class="mini" data-act="duelWith" data-uid="${p.uid}" data-name="${X.esc(p.name)}" title="Duel">⚔️</button>` : ""}<span class="xp">${X.ICON.star}${p.s}</span></div>`).join("")}</div>`;
}

// ======================= Duel =======================
function seeded(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function duelItems(seed, lvIdx) {
  const rnd = seeded(seed), lvls = X.S.content.levels.slice(0, Math.max(1, lvIdx + 1));
  const pool = lvls.flatMap(l => l.units.flatMap(u => (u.questions || []).map(q => ({ k: "mcq", ...q }))));
  const out = [], used = new Set();
  while (out.length < 10 && used.size < pool.length) { const i = Math.floor(rnd() * pool.length); if (!used.has(i)) { used.add(i); out.push(pool[i]); } }
  return out;
}
ROUTES.duel = async (id) => {
  if (!id) {
    X.$app.innerHTML = X.top("Duellar", "#/practice") + '<div class="spin"></div>';
    let inc = [], mine = [];
    try { [inc, mine] = await Promise.all([X.S.be.whereEq("duels", "to", X.S.user.uid), X.S.be.whereEq("duels", "from", X.S.user.uid)]); } catch (e) {}
    const all = [...inc, ...mine].sort((a, b) => (b.created || 0) - (a.created || 0)).slice(0, 30);
    X.$app.innerHTML = `${X.top("Duellar", "#/practice")}
      <div class="banner t-orange">${X.img("trophy", "b-img")}<div><h3>${h("Do'stingiz bilan bellashing")}</h3><p>${h("10 ta bir xil savol. Kim ko'p to'g'ri javob bersa — g'olib! Reytingdagi istalgan odamni chaqiring yoki havolani do'stingizga yuboring.")}</p></div></div>
      <div class="row"><button class="btn amber" data-act="duelNew">⚔️ ${h("Havola orqali chaqirish")}</button><button class="btn ghost" data-go="#/rating/league">${h("Ligadan tanlash")}</button></div><div class="gap"></div>
      ${all.map(d => { const me = d.from === X.S.user.uid, my = me ? d.fromScore : d.toScore, op = me ? d.toScore : d.fromScore, opn = me ? (d.toName || h("Kutilmoqda")) : d.fromName;
        const st = my == null ? "play" : op == null ? "wait" : my > op ? "win" : my < op ? "lose" : "draw";
        return `<button class="listbtn" data-go="#/duel/${d.id}"><span class="grow">⚔️ ${X.esc(opn)}<div class="small muted">${my ?? "–"} : ${op ?? "–"} · ${h({ play: "Sizning navbatingiz", wait: "Raqib o'ynamoqda", win: "G'alaba 🏆", lose: "Mag'lubiyat", draw: "Durang" }[st])}</div></span>›</button>`; }).join("") || `<div class="card center muted">${h("Hali duellar yo'q")}</div>`}`;
    return;
  }
  X.$app.innerHTML = X.top("Duel", "#/duel") + '<div class="spin"></div>';
  let d = null; try { d = await X.S.be.getD("duels", id); } catch (e) {}
  if (!d) { X.$app.innerHTML = X.top("Duel", "#/duel") + `<div class="card center">${h("Duel topilmadi")}</div>`; return; }
  const uid = X.S.user.uid, isFrom = d.from === uid;
  if (!isFrom && !d.to) { try { await X.S.be.setD("duels", id, { to: uid, toName: X.S.st.name }, true); d.to = uid; d.toName = X.S.st.name; } catch (e) {} }
  const isTo = d.to === uid, myScore = isFrom ? d.fromScore : isTo ? d.toScore : null, opScore = isFrom ? d.toScore : d.fromScore;
  if (!isFrom && !isTo) { X.$app.innerHTML = X.top("Duel", "#/duel") + `<div class="card center">${h("Bu duel boshqa o'yinchilar uchun")}</div>`; return; }
  if (myScore == null) {
    X.$app.innerHTML = `${X.top("Duel", "#/duel")}<div class="hero">${X.img("trophy", "mascot float")}
      <h2>${X.esc(isFrom ? (d.toName || h("Raqib")) : d.fromName)} ${h("bilan duel")}</h2><p class="muted">${h("10 ta savol. Tayyormisiz?")}</p></div>
      <button class="btn amber" data-act="duelPlay" data-id="${id}">⚔️ ${h("Boshlash")}</button>`;
    X.S.tmp.duel = d; return;
  }
  const res = opScore == null ? "wait" : myScore > opScore ? "win" : myScore < opScore ? "lose" : "draw";
  X.$app.innerHTML = `${X.top("Duel", "#/duel")}<div class="hero">${X.img(res === "win" ? "trophy" : "mascot-think", "mascot float")}
    <div class="duel-score"><div><b>${myScore}</b><small>${h("Siz")}</small></div><span>:</span><div><b>${opScore ?? "?"}</b><small>${X.esc(isFrom ? (d.toName || "—") : d.fromName)}</small></div></div>
    <h2>${h({ wait: "Raqib hali o'ynamadi", win: "G'alaba! 🏆", lose: "Bu safar raqib yutdi", draw: "Durang!" }[res])}</h2></div>
    ${res === "wait" && isFrom && !d.to ? `<button class="btn" data-act="duelShare" data-id="${id}">${h("Havolani yuborish")}</button>` : ""}
    <div class="gap"></div><button class="btn ghost" data-act="duelNew">⚔️ ${h("Yangi duel")}</button>`;
};
async function createDuel(toUid, toName) {
  const id = Math.random().toString(36).slice(2, 10), lvIdx = Math.max(0, X.S.content.levels.indexOf(X.currentLevel()));
  const d = { from: X.S.user.uid, fromName: X.S.st.name, to: toUid || null, toName: toName || null, seed: Math.floor(Math.random() * 1e9), lv: lvIdx, created: Date.now(), fromScore: null, toScore: null };
  await X.S.be.setD("duels", id, d);
  return id;
}
ACT.duelNew = async () => { try { const id = await createDuel(); X.go("#/duel/" + id); setTimeout(() => ACT.duelShare({ dataset: { id } }), 400); } catch (e) { X.toast("Duel yaratilmadi: " + (e.message || "")); } };
ACT.duelWith = async (el, e) => { e && e.stopPropagation(); try { const id = await createDuel(el.dataset.uid, el.dataset.name); X.go("#/duel/" + id); } catch (er) { X.toast("Duel yaratilmadi"); } };
ACT.duelShare = async el => {
  const url = "https://bekzodt81-dotcom.github.io/zinapoya/#/duel/" + el.dataset.id, text = X.t("Zinapoya'da men bilan ingliz tili bo'yicha duelga chiqasizmi? ⚔️");
  const sh = X.plugin("Share");
  try { if (sh) await sh.share({ title: "Zinapoya duel", text, url }); else if (navigator.share) await navigator.share({ title: "Zinapoya duel", text, url }); else { await navigator.clipboard.writeText(text + " " + url); X.toast("Havola nusxalandi"); } } catch (e) {}
};
ACT.duelPlay = el => {
  const d = X.S.tmp.duel, id = el.dataset.id, isFrom = d.from === X.S.user.uid;
  X.session({ title: "Duel", back: "#/duel", items: duelItems(d.seed, d.lv), noMistakes: true, graded: true,
    onFinish: (ok) => {
      X.S.be.setD("duels", id, isFrom ? { fromScore: ok } : { toScore: ok }, true).then(() => X.go("#/duel/" + id)).catch(() => X.toast("Natija saqlanmadi"));
      X.addXP(ok * 3);
      return '<div class="spin"></div>';
    } });
};

// ======================= O'qituvchi rejimi (sinflar) =======================
const code6 = () => Math.random().toString(36).slice(2, 8).toUpperCase();
ROUTES.klass = async (code) => {
  const st = X.S.st;
  if (!code) {
    X.$app.innerHTML = `${X.top("Sinf", "#/more")}
      <div class="banner t-teal">${X.img("board", "b-img")}<div><h3>${h("O'qituvchi va o'quvchilar uchun")}</h3><p>${h("O'qituvchi sinf ochadi va uy vazifasi beradi. O'quvchilar kod orqali qo'shiladi, o'qituvchi natijalarni ko'radi.")}</p></div></div>
      ${st.classCode ? `<button class="listbtn" data-go="#/klass/${st.classCode}"><span class="grow">🎒 ${h("Mening sinfim")}: <b>${st.classCode}</b></span>›</button>` : ""}
      ${(st.teaching || []).map(c => `<button class="listbtn" data-go="#/klass/${c.code}"><span class="grow">👩‍🏫 ${X.esc(c.name)} <span class="badge">${c.code}</span></span>›</button>`).join("")}
      <div class="card"><h3>${h("Sinfga qo'shilish")}</h3><input class="input" id="jc" placeholder="${h("Sinf kodi, masalan: AB12CD")}" style="text-transform:uppercase"><div class="gap"></div><button class="btn" data-act="joinClass">${h("Qo'shilish")}</button></div>
      <div class="card"><h3>${h("Sinf ochish (o'qituvchi)")}</h3><input class="input" id="cn" placeholder="${h("Sinf nomi, masalan: 9-B sinf")}"><div class="gap"></div><button class="btn amber" data-act="createClass">${h("Sinf ochish")}</button></div>`;
    return;
  }
  X.$app.innerHTML = X.top("Sinf", "#/klass") + '<div class="spin"></div>';
  let c = null; try { c = await X.S.be.getD("classes", code); } catch (e) {}
  if (!c) { X.$app.innerHTML = X.top("Sinf", "#/klass") + `<div class="card center">${h("Sinf topilmadi")}</div>`; return; }
  const isT = c.teacher === X.S.user.uid, hw = c.homework || [];
  const unitName = id => { const f = X.findUnit(id); return f ? X.rich(f.unit.title) + ` <span class="small muted">${X.esc(X.lvLabel(f.level))}</span>` : X.esc(id); };
  if (!isT) {
    const done = new Set(Object.entries(st.units).filter(([, u]) => u.passed && !u.skipped).map(([k]) => k));
    X.$app.innerHTML = `${X.top(c.name, "#/klass")}<div class="card"><div class="small muted">${h("O'qituvchi")}</div><b>${X.esc(c.teacherName || "")}</b></div>
      <h3 class="sec">📋 ${h("Uy vazifalari")}</h3>${hw.map(w => `<button class="listbtn" data-go="#/unit/${w.unit}"><span class="grow">${done.has(w.unit) ? "✅" : "⏳"} ${unitName(w.unit)}${w.due ? `<div class="small muted">${h("Muddat")}: ${w.due}</div>` : ""}</span>›</button>`).join("") || `<div class="card muted center">${h("Hozircha vazifa yo'q")}</div>`}
      <button class="btn ghost" data-act="leaveClass">${h("Sinfdan chiqish")}</button>`;
    return;
  }
  let studs = []; try { studs = await X.S.be.whereEq("profiles", "classCode", code); } catch (e) {}
  const units = X.S.content.levels.flatMap(l => l.units.map(u => [u.id, l.code + " · " + u.title.replace(/`/g, "")]));
  X.$app.innerHTML = `${X.top(c.name, "#/klass")}
    <div class="card row"><div class="grow"><div class="small muted">${h("Sinf kodi — o'quvchilarga bering")}</div><h1 style="letter-spacing:4px;margin:0">${code}</h1></div><button class="btn sm" data-act="shareClass" data-code="${code}">${h("Yuborish")}</button></div>
    <h3 class="sec">📋 ${h("Uy vazifasi berish")}</h3>
    <div class="card"><select class="input" id="hwu">${units.map(([id, n]) => `<option value="${id}">${X.esc(n)}</option>`).join("")}</select><div class="gap"></div>
      <input class="input" type="date" id="hwd"><div class="gap"></div><button class="btn amber" data-act="addHw" data-code="${code}">${h("Vazifa qo'shish")}</button>
      ${hw.map((w, i) => `<div class="wordrow"><div class="grow">${unitName(w.unit)}${w.due ? `<div class="small muted">${h("Muddat")}: ${w.due}</div>` : ""}</div><button class="mini" data-act="delHw" data-code="${code}" data-i="${i}">✕</button></div>`).join("")}</div>
    <h3 class="sec">👥 ${h("O'quvchilar")} (${studs.length})</h3>
    <div class="card">${studs.map(p => { const dn = new Set(p.done || []), hd = hw.filter(w => dn.has(w.unit)).length;
      return `<div class="rk">${X.avatar(p.name, p.id, false, p.photo)}<div class="n">${X.esc(p.name)}<div class="small muted">${X.esc((X.S.content.levels.find(l => l.id === p.level) || {}).code || "")} · 🔥 ${p.streak || 0} · ${p.updated ? new Date(p.updated).toLocaleDateString() : ""}</div></div>
      <span class="badge">${hd}/${hw.length}</span><span class="xp">${X.ICON.star}${p.weekKey === X.weekKey() ? p.weekXp || 0 : 0}</span></div>`; }).join("") || `<div class="muted center">${h("Hali o'quvchilar qo'shilmagan")}</div>`}
      <p class="small muted">${h("Badge — bajarilgan vazifalar; yulduz — shu haftadagi XP.")}</p></div>`;
};
ACT.createClass = async () => {
  const name = (document.getElementById("cn").value || "").trim(); if (name.length < 2) return X.toast("Sinf nomini kiriting");
  const code = code6();
  try {
    await X.S.be.setD("classes", code, { teacher: X.S.user.uid, teacherName: X.S.st.name, name, homework: [], created: Date.now() });
    X.S.st.teaching = [...(X.S.st.teaching || []), { code, name }]; X.save(true); X.go("#/klass/" + code);
  } catch (e) { X.toast("Sinf ochilmadi: " + (e.message || "")); }
};
ACT.joinClass = async () => {
  const code = (document.getElementById("jc").value || "").trim().toUpperCase(); if (code.length < 4) return X.toast("Kodni kiriting");
  try { const c = await X.S.be.getD("classes", code); if (!c) return X.toast("Bunday sinf topilmadi"); X.S.st.classCode = code; X.save(true); X.toast("Sinfga qo'shildingiz ✓"); X.go("#/klass/" + code); }
  catch (e) { X.toast("Xatolik: " + (e.message || "")); }
};
ACT.leaveClass = () => { if (!confirm(X.t("Sinfdan chiqasizmi?"))) return; X.S.st.classCode = ""; X.save(true); X.go("#/klass"); };
ACT.addHw = async el => {
  const code = el.dataset.code, c = await X.S.be.getD("classes", code); const hw = c.homework || [];
  hw.push({ unit: document.getElementById("hwu").value, due: document.getElementById("hwd").value || "" });
  try { await X.S.be.setD("classes", code, { homework: hw }, true); X.toast("Vazifa qo'shildi ✓"); ROUTES.klass(code); } catch (e) { X.toast("Saqlanmadi"); }
};
ACT.delHw = async el => {
  const code = el.dataset.code, c = await X.S.be.getD("classes", code); const hw = (c.homework || []).filter((_, i) => i !== +el.dataset.i);
  await X.S.be.setD("classes", code, { homework: hw }, true); ROUTES.klass(code);
};
ACT.shareClass = async el => {
  const text = X.t("Zinapoya ilovasida sinfimizga qo'shiling! Kod:") + " " + el.dataset.code + " — https://bekzodt81-dotcom.github.io/zinapoya/#/klass";
  const sh = X.plugin("Share");
  try { if (sh) await sh.share({ title: "Zinapoya", text }); else if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); X.toast("Nusxalandi"); } } catch (e) {}
};
