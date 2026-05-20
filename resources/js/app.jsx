import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route } from 'ziggy-js';

// Make route function available globally
window.route = route;

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// ─── Tratamento de sessao expirada (CSRF/419) ────────────────────────
// Intercepta respostas 419 do axios (chamadas fetch/ajax diretas).
// Para requests Inertia normais (login, logout, forms), o Inertia ja
// trata redirects corretamente — NAO interferimos neles para nao
// quebrar o fluxo de autenticacao.
window.axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 419) {
            // Token CSRF expirou em uma chamada axios direta (ex: caixa,
            // impressao, keep-alive). Recarrega a pagina para pegar token
            // novo. Nao afeta requests Inertia (que usam fetch, nao axios).
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
