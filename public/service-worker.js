// Service Worker do RestPro — DESATIVADO INTENCIONALMENTE
//
// O RestPro e um sistema de gestao interno (PDV, KDS, etc.) que requer
// sempre dados frescos do servidor. O cache de SW causava erro 419
// (Pagina Expirada) porque o HTML cacheado continha tokens CSRF velhos.
//
// Este arquivo existe apenas para que o navegador substitua versoes
// antigas do SW (restpro-v1, v2, v3) e se auto-desregistre.

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        // Remove todos os caches antigos
        caches.keys()
            .then((names) => Promise.all(names.map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
            .then(() => {
                // Auto-desregistra este SW apos limpar os caches.
                // Proximas visitas nao terao SW algum instalado.
                return self.registration.unregister();
            })
    );
});

// Nao intercepta nenhuma requisicao — passa tudo para a rede.
