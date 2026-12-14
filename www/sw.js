// Offlayn rejim: ilova fayllari keshda saqlanadi
const CACHE = "zinapoya-v8";
const CORE = ["./", "index.html", "css/app.css", "js/app.js", "js/util.js", "js/store.js", "js/content.js", "js/firebase-config.js",
  "js/levels/a0.js", "js/dict/index.js", "js/dict/a1.js", "js/dict/a2.js", "js/dict/b1.js", "js/dict/b2.js", "js/media.js", "js/features.js", "js/ai.js", "js/social.js", "js/data/verbs.js", "js/data/phrases.js", "js/data/extra.js", "js/data/stories.js", "js/lib/qrcode.js", "img/bg-day.svg", "js/videos.json", "fonts/nunito.woff", "img/bg.svg", "js/levels/a1.js", "js/levels/a2.js", "js/levels/b1.js", "js/levels/b2.js", "js/levels/c1.js",
  ...["board", "calendar", "cards", "diploma", "headphones", "mascot-jump", "mascot-think", "mascot-wave", "mic", "notebook", "stairs", "trophy"].map(n => `img/${n}.webp`),
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Firebase/Gemini so'rovlari keshlanmaydi
  if (/googleapis\.com|firebaseio|identitytoolkit|securetoken/.test(u.host)) return;
  if (/\/audio\/.+\.mp3$/.test(u.pathname)) return; // ovozlar brauzer keshida (Range so'rovlari uchun)
  const isCode = u.origin === location.origin || u.host === "www.gstatic.com";
  if (!isCode) return;
  // Avval tarmoq (yangilanishlar uchun), bo'lmasa kesh
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow("./")));
});
