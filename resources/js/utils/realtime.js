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

/**
 * Escuta as atualizações do dashboard em tempo real.
 */
export function subscribeDashboard(empresaId, callback) {
    if (!window.Echo || !empresaId) return null;
    const channel = window.Echo.private(`empresa.${empresaId}.dashboard`);
    channel.listen('.dashboard.updated', callback);
    return channel;
}

export function unsubscribeDashboard(empresaId) {
    if (!window.Echo || !empresaId) return;
    window.Echo.leave(`private-empresa.${empresaId}.dashboard`);
}

/**
 * Escuta eventos de item pronto no canal de alertas do garçom.
 */
export function subscribeItemPronto(empresaId, callback) {
    if (!window.Echo || !empresaId) return null;
    const channel = window.Echo.channel(garcomAlertasName(empresaId));
    channel.listen('.item.pronto', callback);
    return channel;
}

export function unsubscribeItemPronto(empresaId) {
    if (!window.Echo || !empresaId) return;
    window.Echo.leaveChannel(garcomAlertasName(empresaId));
}

/**
 * Canais do Cardápio QR — público, escopado pelo código QR da mesa.
 * O cliente escuta este canal para ver atualizações em tempo real.
 */
export function subscribeMesaQR(codigoMesa) {
    if (!window.Echo || !codigoMesa) return null;
    return window.Echo.channel(`mesa.${codigoMesa}.status`);
}

export function unsubscribeMesaQR(codigoMesa) {
    if (!window.Echo || !codigoMesa) return;
    window.Echo.leaveChannel(`mesa.${codigoMesa}.status`);
}
