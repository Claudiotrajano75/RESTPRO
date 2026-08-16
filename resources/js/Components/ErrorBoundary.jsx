import { Component } from 'react';
import { AlertTriangle, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react';

// ─── Estado inicial ───────────────────────────────────────────────────────

const initialState = {
    hasError: false,
    error: null,
    errorInfo: null,
    lastRetryAt: null,
};

// ─── Error Boundary ──────────────────────────────────────────────────────

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { ...initialState, showDetails: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });

        // Log do erro no console para debug
        console.error('[ErrorBoundary]', error, errorInfo);

        // Se o usuário forneceu um callback onError, chama ele
        // Útil para enviar o erro para um serviço de monitoramento
        if (this.props.onError) {
            this.props.onError(error, errorInfo);
        }
    }

    handleReset = () => {
        // Proteção contra loop infinito: se o usuário tentou resetar
        // nos últimos 5 segundos e o erro voltou, força reload
        const now = Date.now();
        if (this.state.lastRetryAt && (now - this.state.lastRetryAt) < 5000) {
            this.handleReload();
            return;
        }
        this.setState({
            ...initialState,
            showDetails: false,
            lastRetryAt: now,
        });
    };

    handleReload = () => {
        window.location.reload();
    };

    toggleDetails = () => {
        this.setState((prev) => ({ showDetails: !prev.showDetails }));
    };

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        const { error } = this.state;
        const { fallback } = this.props;

        // Se o usuário forneceu um fallback customizado, usa ele
        if (fallback) {
            return typeof fallback === 'function'
                ? fallback({ error, reset: this.handleReset, reload: this.handleReload })
                : fallback;
        }

        // Fallback padrão — design profissional e limpo
        const errorMessage = error?.message || 'Ocorreu um erro inesperado.';
        const errorStack = error?.stack || '';
        const componentStack = this.state.errorInfo?.componentStack || '';

        return (
            <div className="min-h-[400px] flex items-center justify-center p-8" role="alert">
                <div className="w-full max-w-lg">
                    <div className="bg-white rounded-2xl shadow-lg border border-red-100 overflow-hidden">
                        {/* Header com gradiente */}
                        <div className="bg-gradient-to-r from-red-500 to-orange-500 px-8 py-6 text-center">
                            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                                <AlertTriangle className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-1">
                                Algo deu errado
                            </h2>
                            <p className="text-red-100 text-sm">
                                Um erro inesperado ocorreu nesta seção
                            </p>
                        </div>

                        {/* Corpo */}
                        <div className="p-8">
                            <p className="text-gray-600 text-sm leading-relaxed mb-6">
                                Pedimos desculpas pelo inconveniente. Você pode tentar recarregar
                                a página ou voltar ao que estava fazendo.
                            </p>

                            {/* Mensagem de erro */}
                            <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6">
                                <p className="text-sm font-medium text-red-800 break-words">
                                    {errorMessage}
                                </p>
                            </div>

                            {/* Botões de ação */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={this.handleReset}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98]"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    Tentar novamente
                                </button>
                                <button
                                    onClick={this.handleReload}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-cobalt-600 text-white font-semibold rounded-xl hover:bg-cobalt-700 transition-all shadow-lg shadow-cobalt-200 active:scale-[0.98]"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    Recarregar página
                                </button>
                            </div>

                            {/* Detalhes do erro (collapsible) */}
                            {(errorStack || componentStack) && (
                                <div className="mt-6 border-t border-gray-100 pt-4">
                                    <button
                                        onClick={this.toggleDetails}
                                        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors w-full"
                                    >
                                        {this.state.showDetails ? (
                                            <ChevronDown className="w-4 h-4" />
                                        ) : (
                                            <ChevronRight className="w-4 h-4" />
                                        )}
                                        <span className="font-medium">Detalhes do erro</span>
                                        <span className="text-xs text-gray-400">(apenas para desenvolvedores)</span>
                                    </button>

                                    {this.state.showDetails && (
                                        <div className="mt-3 space-y-3">
                                            {errorStack && (
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                                                        Stack Trace
                                                    </p>
                                                    <pre className="bg-gray-900 text-gray-100 text-xs rounded-xl p-4 overflow-x-auto max-h-48 overflow-y-auto leading-relaxed">
                                                        {errorStack}
                                                    </pre>
                                                </div>
                                            )}
                                            {componentStack && (
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                                                        Component Stack
                                                    </p>
                                                    <pre className="bg-gray-50 border border-gray-200 text-gray-700 text-xs rounded-xl p-4 overflow-x-auto max-h-32 overflow-y-auto leading-relaxed">
                                                        {componentStack}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}
