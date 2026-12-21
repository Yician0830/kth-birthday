/* 最小版 service worker：讓網站可以「加到主畫面」，並在斷線時至少打得開外殼。
   重點：只處理同網域的 GET 請求，網路優先。商品庫存、下單、查訂單（Google 試算表／Apps Script）
   都是跨網域請求，完全不經過這裡，不會被快取，不會看到舊庫存或舊訂單。
   改了網頁後不用動這支檔案；要強制所有人換新快取時，把 VERSION 數字加 1。 */
const VERSION = "v1";
const CACHE = "shop-shell-" + VERSION;
const SHELL = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("shop-shell-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // 跨網域（試算表、Apps Script、字型）一律不碰
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (req.mode === "navigate" ? caches.match("./") : undefined)))
  );
});
