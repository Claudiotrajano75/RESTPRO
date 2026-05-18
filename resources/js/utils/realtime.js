/**
 * Helpers para canais Reverb/Echo do RestPro.
 * Centraliza o padrão de nomes para isolamento por empresa (multi-tenant).
 *
 * Uso típico:
 *   const ch = subscribeKds(empresaId, 'cozinha');
 *   ch?.listen('.pedido.atualizado', (data) => {...});
 *   return () => unsubscribeKds(empresaId, 'cozinha');
 */

const kdsName = (empresaId, setor) =>
    `empresa.${empresaId}.kds.${setor}`;

const garcomAlertasName = (empresaId) =>
    `empresa.${empresaId}.garcom-alertas`;

export function subscribeKds(empresaId, setor) {
    if (!window.Echo || !empresaId || !setor) return null;
    return window.Echo.private(kdsName(empresaId, setor));
}

export function unsubscribeKds(empresaId, setor) {
    if (!window.Echo || !empresaId || !setor) return;
    window.Echo.leave(`private-${kdsName(empresaId, setor)}`);
}

export function subscribeGarcomAlertas(empresaId) {
    if (!window.Echo || !empresaId) return null;
    return window.Echo.channel(garcomAlertasName(empresaId));
}

export function unsubscribeGarcomAlertas(empresaId) {
    if (!window.Echo || !empresaId) return;
    window.Echo.leaveChannel(garcomAlertasName(empresaId));
}
