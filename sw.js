// Service Worker: hält die App-Dateien offline bereit (Netz zuerst, sonst Cache)
const CACHE = "reisekasse-v12";
const FILES = ["./", "index.html", "config.js", "manifest.webmanifest", "icon2-192.png", "icon2-180.png", "icon2-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const own = url.origin === location.origin;
  const sdk = url.hostname === "www.gstatic.com" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!own && !sdk) return; // Firebase-Datenverkehr nicht anfassen
  e.respondWith(
    fetch(own ? new Request(e.request, { cache: "no-cache" }) : e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
