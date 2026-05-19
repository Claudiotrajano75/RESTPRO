// Service Worker do RestPro
// IMPORTANTE: HTML (paginas Inertia/Blade) NUNCA e cacheado, porque o
// token CSRF (<meta name="csrf-token">) e renovado a cada sessao. Servir
// HTML cacheado causaria erro 419 (Pagina Expirada) no primeiro acesso
// depois de a sessao expirar. Cacheamos apenas assets estaticos.

const CACHE_VERSION = 'restpro-v3';
const STATIC_ASSETS_PREFIX = ['/build/', '/icons/', '/images/', '/sounds/', '/storage/'];

self.addEventListener('install', (event) => {
    // Sem pre-cache: evita travar o install em URLs que voltariam HTML.
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) =>
            Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_VERSION)
                    .map((name) => caches.delete(name))
            )
        )
    );
    self.clients.claim();
});

function isStaticAsset(url) {
    return STATIC_ASSETS_PREFIX.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Cacheamos apenas GETs de assets estaticos. Tudo mais (HTML, POST,
    // chamadas Inertia, broadcasting auth, etc.) vai direto para a rede.
    if (request.method !== 'GET') return;

    let url;
    try {
        url = new URL(request.url);
    } catch (e) {
        return;
    }

    // So mesma origem
    if (url.origin !== self.location.origin) return;

    if (!isStaticAsset(url)) {
        // Deixa o navegador lidar com requisicoes de pagina/HTML normalmente.
        return;
    }

    // Estrategia stale-while-revalidate para assets estaticos.
    event.respondWith(
        caches.open(CACHE_VERSION).then((cache) =>
            cache.match(request).then((cached) => {
                const networkFetch = fetch(request)
                    .then((response) => {
                        if (response && response.status === 200 && response.type === 'basic') {
                            cache.put(request, response.clone());
                        }
                        return response;
                    })
                    .catch(() => cached);
                return cached || networkFetch;
            })
        )
    );
});
