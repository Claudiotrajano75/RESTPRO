import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

const csrfMeta = document.head.querySelector('meta[name="csrf-token"]');
if (csrfMeta) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfMeta.content;
}

// ─── Service Worker em DEV ────────────────────────────────────────────
// Em localhost / 127.0.0.1 sobre HTTP, o SW costuma servir HTML stale
// e dispara erro 419 (Pagina Expirada) no primeiro acesso depois que a
// sessao expira. Forcamos o unregister em dev para nao haver SW velho
// segurando o HTML cacheado com token CSRF antigo. Em producao o SW e
// registrado pelo DashboardLayout.
if ('serviceWorker' in navigator) {
    const isDev = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (isDev) {
        navigator.serviceWorker.getRegistrations().then((regs) => {
            regs.forEach((reg) => reg.unregister());
        });
    }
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
