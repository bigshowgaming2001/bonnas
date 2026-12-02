// بۆنناس - service worker
// تەنها فایلەکانی خودی ئەپ هەڵدەگرێت؛ گەڕانی ئینتەرنێت هەمیشە ڕاستەوخۆ دەبێت.
const CACHE = "bonnas-v10";
const FILES = ["./", "./index.html", "./manifest.json", "./icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API و سایتەکانی تر: ڕاستەوخۆ

  // یەکەم جار تۆڕ (هەمیشە وەشانی نوێ دەپشکنێت)، ئەگەر ئینتەرنێت نەبوو کاش
  event.respondWith(
    fetch(new Request(req.url, { cache: "no-cache", credentials: "same-origin" }))
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});
