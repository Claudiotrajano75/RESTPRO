import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

const csrfMeta = document.head.querySelector('meta[name="csrf-token"]');
if (csrfMeta) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfMeta.content;
}

// ─── Keep-alive de sessao + token CSRF ───────────────────────────────
// A cada 25 minutos, faz um GET em /api/keep-alive para manter a sessao
// viva e atualizar o token CSRF do <meta> e do axios. Evita que o usuario
// receba 419 ("Pagina Expirada") na primeira tentativa apos ficar com a
// aba aberta por horas. Roda apenas se ja ha token (= pagina autenticada).
if (csrfMeta) {
    const KEEP_ALIVE_MS = 25 * 60 * 1000; // 25min
    const keepAlive = async () => {
        try {
            const resp = await window.axios.get('/api/keep-alive');
            const novoToken = resp.data?.csrf_token;
            if (novoToken) {
                csrfMeta.setAttribute('content', novoToken);
                window.axios.defaults.headers.common['X-CSRF-TOKEN'] = novoToken;
            }
        } catch (e) {
            // 401/redirect = sessao realmente expirou. Deixa o proximo
            // submit do usuario disparar o fluxo normal de re-login.
        }
    };
    setInterval(keepAlive, KEEP_ALIVE_MS);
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
