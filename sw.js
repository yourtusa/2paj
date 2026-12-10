// Держит оболочку 2PAJ в памяти телефона, чтобы она открывалась без сети.
// Данные (объекты, комментарии, фото) сюда не попадают — ими занимается сама страница.
const SHELL = "2paj-shell-v18";
const FILES = ["./", "manifest.webmanifest", "medeo.woff2", "logo_dark.png", "logo_light.png", "salers_dark.png", "salers_light.png", "icon-192.png",
  "sec_ps_dark.png", "sec_ps_light.png", "sec_os_dark.png", "sec_os_light.png",
  "sec_kts_dark.png", "sec_kts_light.png", "sec_vn_dark.png", "sec_vn_light.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("2paj-shell-") && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // сервер данных не трогаем
  // Сначала сеть (чтобы новая версия приходила сразу), без сети — сохранённая копия.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match("./"))));
});
