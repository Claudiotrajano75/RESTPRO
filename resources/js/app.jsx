import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route } from 'ziggy-js';

// Make route function available globally
window.route = route;

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// ─── Tratamento de sessao expirada (CSRF/419) ────────────────────────
// Quando o backend devolve 419 (TokenMismatchException) ou nosso 409
// (do handler em bootstrap/app.php), recarregamos a pagina inteira para
// pegar o token CSRF fresco. O usuario re-tenta a acao automaticamente
// e ja funciona.
router.on('invalid', (event) => {
    const status = event.detail.response?.status;
    if (status === 419 || status === 409) {
        event.preventDefault();
        // Recarrega a pagina para pegar token CSRF novo. Se a sessao
        // expirou de verdade, o backend redireciona para /login.
        window.location.reload();
    }
});

router.on('error', (event) => {
    const status = event.detail.errors?.status;
    if (status === 419) {
        event.preventDefault();
        window.location.reload();
    }
});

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
