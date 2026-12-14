/* =========================================================
   SocialFlow AI — Service Worker seguro (sw.js)
   ---------------------------------------------------------
   Cacheia APENAS ativos estáticos públicos (HTML, CSS, JS,
   ícones). NUNCA cacheia chamadas de API, Supabase, auth ou
   dados privados do usuário.
   ========================================================= */

const CACHE_NAME = "socialflow-static-v360";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./login.html",
  "./app.html",
  "./manifest.json",
  "./styles/style.css",
  "./icons/icon-192.svg",
  "./icons/icon-512.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(STATIC_ASSETS);
    }).catch(function () {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Nunca interceptar domínios externos (Supabase, Gemini, CDNs)
  if (url.origin !== self.location.origin) return;

  // Network-first para HTML (garante atualizações rápidas)
  if (req.headers.get("accept") && req.headers.get("accept").indexOf("text/html") >= 0) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req);
      })
    );
    return;
  }

  // Stale-while-revalidate para CSS, JS e ícones locais
  if (/\.(css|js|svg|json|png|jpg|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        const fetched = fetch(req).then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () { return cached; });
        return cached || fetched;
      })
    );
  }
});
