/* CERVIA · service worker del prototipo
   Cachea el shell para que la web y el área de socios abran sin conexión.
   En producción habría que versionar y excluir las llamadas a la API. */

const CACHE = "cervia-v1";
const SHELL = [
  "./",
  "./index.html",
  "./socios.html",
  "./manifest.webmanifest",
  "./assets/estilos.css",
  "./assets/app.js",
  "./assets/icono-192.png",
  "./assets/icono-512.png"
];

self.addEventListener("install", evento => {
  evento.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", evento => {
  const peticion = evento.request;
  if (peticion.method !== "GET" || new URL(peticion.url).origin !== location.origin) return;

  evento.respondWith(
    caches.match(peticion).then(respuesta => {
      if (respuesta) return respuesta;
      return fetch(peticion).then(nueva => {
        const copia = nueva.clone();
        caches.open(CACHE).then(cache => cache.put(peticion, copia)).catch(() => {});
        return nueva;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
