import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Configura o axios para ler automaticamente o cookie XSRF-TOKEN e
// enviar no header X-XSRF-TOKEN em cada request. O Inertia usa o
// mesmo axios, entao isso se aplica a login, logout e todos os forms.
window.axios.defaults.xsrfCookieName = 'XSRF-TOKEN';
window.axios.defaults.xsrfHeaderName = 'X-XSRF-TOKEN';

const csrfMeta = document.head.querySelector('meta[name="csrf-token"]');
if (csrfMeta) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfMeta.content;
}

// ─── Service Worker ───────────────────────────────────────────────────
// Garante que o service-worker.js atual (que se auto-desregistra e limpa
// caches) substitua versoes antigas que cacheavam HTML com token CSRF
// velho e respostas Inertia obsoletas (causas dos 419 e de totais que
// so atualizavam apos refresh manual).
//
// updateViaCache: 'none' força o navegador a baixar o service-worker.js
// do servidor (ignorando o cache HTTP) e registra o SW novo mesmo nas
// páginas do App Garçom / Cardápio QR, que não passam pelo DashboardLayout.
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js', { updateViaCache: 'none' })
        .then((reg) => reg.update())
        .catch(() => {});

    // Fallback: atualiza quaisquer registros antigos existentes.
    navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.update());
    });
}

// ─── Laravel Echo + Reverb ────────────────────────────────────────────
// Inicializa apenas se as variáveis VITE_REVERB_* estão definidas.
// Isso evita quebrar ambientes que ainda não usam broadcasting.
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const reverbKey = import.meta.env.VITE_REVERB_APP_KEY;

if (reverbKey) {
    window.Echo = new Echo({
        broadcaster: 'reverb',
        key: reverbKey,
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
        wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
        enabledTransports: ['ws', 'wss'],
        // Endpoint do Laravel para autorização de canais privados (rotas/channels.php)
        authEndpoint: '/broadcasting/auth',
    });
}
