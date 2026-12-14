// Ma'lumot qatlami: Firebase (onlayn) yoki Demo (faqat shu qurilmada).
import { FIREBASE_CONFIG, ADMIN_EMAILS } from "./firebase-config.js";
import { DEFAULT_CONTENT } from "./content.js";

const FB_VER = "10.12.2";
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

async function loadFirebase() {
  const mods = ["app", "auth", "firestore"];
  const tryLoad = async base => Promise.all(mods.map(m => import(`${base}/firebase-${m}.js`)));
  try { return await tryLoad("../vendor/firebase"); }
  catch (e) { return await tryLoad(`https://www.gstatic.com/firebasejs/${FB_VER}`); }
}

// ================= DEMO (lokal) =================
class LocalBackend {
  constructor() { this.mode = "demo"; this.cb = null; }
  async init() {
    if (!LS.get("zp_pub", null)) {
      // Reyting ko'rinishi uchun namunaviy ishtirokchilar
      const wk = (await import("./util.js")).weekKey();
      const mk = new Date().toISOString().slice(0, 7);
      const demo = [["Dilnoza", 820, 310, "a2"], ["Sardor", 640, 260, "a1"], ["Malika", 450, 190, "a1"],
        ["Jasur", 390, 120, "a0"], ["Kamola", 300, 95, "b1"], ["Otabek", 210, 60, "a0"]];
      const pub = {};
      demo.forEach(([name, xp, w, level], i) => pub["demo" + i] = { name, xp, weekXp: w, weekKey: wk, monthXp: w + 100, monthKey: mk, level, streak: i + 1, demo: true });
      LS.set("zp_pub", pub);
    }
    return this;
  }
  onAuth(cb) { this.cb = cb; const uid = LS.get("zp_session", null); const u = uid ? LS.get("zp_users", {})[uid] : null; cb(u ? { uid, name: u.name, email: u.email } : null); }
  async register(name, email, pass) {
    const users = LS.get("zp_users", {});
    if (Object.values(users).some(u => u.email === email)) throw new Error("Bu email band");
    const uid = "u" + Date.now();
    users[uid] = { name, email, pass };
    LS.set("zp_users", users); LS.set("zp_session", uid);
    const user = { uid, name, email }; this.cb && this.cb(user); return user;
  }
  async login(email, pass) {
    const users = LS.get("zp_users", {});
    const uid = Object.keys(users).find(k => users[k].email === email && users[k].pass === pass);
    if (!uid) throw new Error("Email yoki parol noto'g'ri");
    LS.set("zp_session", uid); const user = { uid, name: users[uid].name, email }; this.cb && this.cb(user); return user;
  }
  async resetPassword() { throw new Error("Demo rejimda parol tiklanmaydi"); }
  async logout() { LS.set("zp_session", null); this.cb && this.cb(null); }
  async loadState(uid) { return LS.get("zp_state_" + uid, null); }
  async saveState(uid, s) { LS.set("zp_state_" + uid, s); }
  async savePublic(uid, p) { const pub = LS.get("zp_pub", {}); pub[uid] = p; LS.set("zp_pub", pub); }
  async listPublic() { const pub = LS.get("zp_pub", {}); return Object.entries(pub).map(([uid, p]) => ({ uid, ...p })); }
  async loadContent() { return LS.get("zp_content", null) || DEFAULT_CONTENT; }
  async saveContent(c) { LS.set("zp_content", c); }
  async loadSettings() { return LS.get("zp_settings", { geminiKey: "", geminiModel: "gemini-3.5-flash-lite", announcement: "" }); }
  async saveSettings(s) { LS.set("zp_settings", s); }
  async saveCert(id, c) { const all = LS.get("zp_certs", {}); all[id] = c; LS.set("zp_certs", all); }
  async getD(col, id) { const d = LS.get("zp_col_" + col, {})[id]; return d ? { id, ...d } : null; }
  async setD(col, id, data, merge) { const all = LS.get("zp_col_" + col, {}); all[id] = merge ? { ...(all[id] || {}), ...data } : data; LS.set("zp_col_" + col, all); }
  async whereEq(col, field, val) { return Object.entries(LS.get("zp_col_" + col, {})).filter(([, d]) => d[field] === val).map(([id, d]) => ({ id, ...d })); }
  async loadCert(id) { return LS.get("zp_certs", {})[id] || null; }
  isAdmin() { return true; } // demo rejimda sinab ko'rish uchun hamma admin
}

// ================= FIREBASE =================
class FirebaseBackend {
  constructor() { this.mode = "firebase"; }
  async init() {
    const [A, U, F] = await loadFirebase();
    this.A = A; this.U = U; this.F = F;
    this.app = A.initializeApp(FIREBASE_CONFIG);
    this.auth = U.getAuth(this.app);
    try {
      this.db = F.initializeFirestore(this.app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    } catch (e) { this.db = F.getFirestore(this.app); }
    return this;
  }
  onAuth(cb) {
    this.U.onAuthStateChanged(this.auth, u => cb(u ? { uid: u.uid, name: u.displayName || (u.email || "").split("@")[0], email: u.email } : null));
  }
  async register(name, email, pass) {
    const c = await this.U.createUserWithEmailAndPassword(this.auth, email, pass);
    await this.U.updateProfile(c.user, { displayName: name });
    return { uid: c.user.uid, name, email };
  }
  async login(email, pass) { const c = await this.U.signInWithEmailAndPassword(this.auth, email, pass); return { uid: c.user.uid, email }; }
  async resetPassword(email) { await this.U.sendPasswordResetEmail(this.auth, email); }
  async logout() { await this.U.signOut(this.auth); }
  doc(...p) { return this.F.doc(this.db, ...p); }
  async loadState(uid) { const s = await this.F.getDoc(this.doc("users", uid)); return s.exists() ? s.data() : null; }
  async saveState(uid, s) { await this.F.setDoc(this.doc("users", uid), JSON.parse(JSON.stringify(s))); }
  async savePublic(uid, p) { await this.F.setDoc(this.doc("profiles", uid), p); }
  async listPublic() {
    const q = this.F.query(this.F.collection(this.db, "profiles"), this.F.orderBy("xp", "desc"), this.F.limit(500));
    const snap = await this.F.getDocs(q);
    return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
  }
  // Mazmun darajalar bo'yicha alohida hujjatlarda saqlanadi (Firestore hujjat chegarasi — 1 MB)
  async loadContent() {
    try {
      const s = await this.F.getDoc(this.doc("content", "main"));
      if (!s.exists()) return DEFAULT_CONTENT;
      const d = s.data();
      if (d.json) return JSON.parse(d.json);
      if (d.meta) {
        const meta = JSON.parse(d.meta);
        const parts = await Promise.all(meta.levels.map(l => this.F.getDoc(this.doc("content", "lv_" + l.id))));
        meta.levels = meta.levels.map((l, i) => ({ ...l, units: parts[i].exists() ? JSON.parse(parts[i].data().json) : [] }));
        return meta;
      }
    } catch (e) {}
    return DEFAULT_CONTENT;
  }
  async saveContent(c) {
    const meta = { ...c, levels: c.levels.map(l => { const { units, ...rest } = l; return rest; }) };
    for (const l of c.levels) await this.F.setDoc(this.doc("content", "lv_" + l.id), { json: JSON.stringify(l.units), updated: Date.now() });
    await this.F.setDoc(this.doc("content", "main"), { meta: JSON.stringify(meta), updated: Date.now() });
  }
  async loadSettings() {
    const d = { geminiKey: "", geminiModel: "gemini-3.5-flash-lite", announcement: "" };
    try { const s = await this.F.getDoc(this.doc("settings", "app")); return s.exists() ? { ...d, ...s.data() } : d; } catch (e) { return d; }
  }
  async saveSettings(s) { await this.F.setDoc(this.doc("settings", "app"), s); }
  async saveCert(id, c) { await this.F.setDoc(this.doc("certs", id), { ...c, created: Date.now() }); }
  // Umumiy hujjat amallari (duel, sinf)
  async getD(col, id) { const s = await this.F.getDoc(this.doc(col, id)); return s.exists() ? { id, ...s.data() } : null; }
  async setD(col, id, data, merge) { await this.F.setDoc(this.doc(col, id), data, merge ? { merge: true } : undefined); }
  async whereEq(col, field, val) {
    const snap = await this.F.getDocs(this.F.query(this.F.collection(this.db, col), this.F.where(field, "==", val), this.F.limit(200)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  async loadCert(id) { const s = await this.F.getDoc(this.doc("certs", id)); return s.exists() ? s.data() : null; }
  isAdmin(user) { return !!user && ADMIN_EMAILS.map(e => e.toLowerCase()).includes((user.email || "").toLowerCase()); }
}

export async function createBackend() {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey) {
    try { return await new FirebaseBackend().init(); }
    catch (e) { console.error("Firebase yuklanmadi, demo rejim", e); }
  }
  return await new LocalBackend().init();
}

export { LS };
