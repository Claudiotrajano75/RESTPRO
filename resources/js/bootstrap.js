import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

const csrfMeta = document.head.querySelector('meta[name="csrf-token"]');
if (csrfMeta) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfMeta.content;
}

// ─── Service Worker ───────────────────────────────────────────────────
// Forca o update do SW em qualquer host para que o service-worker.js
// atual (que se auto-desregistra) substitua versoes antigas que
// cacheavam HTML com token CSRF velho (causa do 419).
if ('serviceWorker' in navigator) {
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
