import '../css/app.css';
import './bootstrap';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '@fortawesome/fontawesome-free/js/all.min.js';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route } from 'ziggy-js';
import { ToastProvider } from '@/Components/Toast';
import ErrorBoundary from '@/Components/ErrorBoundary';
import { ConfirmProvider } from '@/Components/ConfirmModal';

// Make route function available globally
window.route = route;

// Atualiza a meta tag csrf-token e cabeçalhos do Axios dinamicamente a cada navegação bem-sucedida.
// Isso impede o erro 419 (Página Expirada) após login/logout onde o token é regenerado na sessão.
router.on('success', (event) => {
    const csrfToken = event.detail.page.props.csrf_token;
    if (csrfToken) {
        const meta = document.head.querySelector('meta[name="csrf-token"]');
        if (meta) {
            meta.content = csrfToken;
        }
        if (window.axios) {
            window.axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfToken;
        }
    }
});

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ErrorBoundary>
                <ConfirmProvider>
                    <ToastProvider>
                        <App {...props} />
                    </ToastProvider>
                </ConfirmProvider>
            </ErrorBoundary>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
