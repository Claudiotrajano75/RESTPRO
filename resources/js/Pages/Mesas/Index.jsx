import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
    
import { Plus, Armchair, Users, UtensilsCrossed, ArrowRightLeft, X, CalendarCheck, GitMerge, QrCode } from 'lucide-react';
import { subscribeKds, unsubscribeKds } from '@/utils/realtime';

export default function MesasIndex({ auth, mesas, errors }) {
    const { props } = usePage();
    const empresaId = props.empresa?.id;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMesa, setSelectedMesa] = useState(null);
    const [formData, setFormData] = useState({
        numero_mesa: '',
        capacidade: ''
    });
    const [confirmModal, setConfirmModal] = useState({ open: false, mesa: null });
    const [transferModal, setTransferModal] = useState({ open: false, mesaOrigem: null });
    const [reservaModal, setReservaModal] = useState({ open: false, mesa: null });
    const [agruparModal, setAgruparModal] = useState({ open: false, mesa: null });
    const [filterStatus, setFilterStatus] = useState('todas');

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({ only: ['mesas'] });
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const channel = subscribeKds(empresaId, 'cozinha');
        if (!channel) return;

        channel.listen('.pedido.atualizado', () => {
            router.reload({ only: ['mesas'] });
        });

        return () => {
            channel.stopListening('.pedido.atualizado');
            unsubscribeKds(empresaId, 'cozinha');
        };
    }, [empresaId]);

    const filteredMesas = mesas?.filter(mesa => {
        if (filterStatus === 'todas') return true;
        return mesa.status === filterStatus;
    }) || [];

    const getStatusCount = (status) => {
        return mesas?.filter(m => m.status === status).length || 0;
    };

    const openModal = (mesa = null) => {
        if (mesa) {
            setFormData({
                numero_mesa: mesa.numero_mesa,
                capacidade: mesa.capacidade
            });
            setSelectedMesa(mesa);
        } else {
            setFormData({
                numero_mesa: '',
                capacidade: ''
            });
            setSelectedMesa(null);
        }
        setIsModalOpen(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (selectedMesa) {
            router.put(route('mesas.update', selectedMesa.id), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        } else {
            router.post(route('mesas.store'), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        }
    };

    const handleMesaClick = (mesa) => {
        if (mesa.status === 'ocupada') {
            router.visit(route('pdv.show', mesa.id));
        } else if (mesa.status === 'reservada') {
            setReservaModal({ open: true, mesa });
        } else if (mesa.status === 'livre') {
            setConfirmModal({ open: true, mesa });
        } else {
            openModal(mesa);
        }
    };

    const handleConfirmarChegada = () => {
        if (reservaModal.mesa) {
            router.post(`/mesas/${reservaModal.mesa.id}/confirmar-chegada`);
            setReservaModal({ open: false, mesa: null });
        }
    };

    const handleConfirmAbrir = () => {
        if (confirmModal.mesa) {
            router.post(route('mesas.abrir', confirmModal.mesa.id));
            setConfirmModal({ open: false, mesa: null });
        }
    };

    const openTransferModal = (mesa) => {
        setTransferModal({ open: true, mesaOrigem: mesa });
    };

    const handleTransfer = (mesaDestinoId) => {
        if (transferModal.mesaOrigem) {
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = route('mesas.transferir', transferModal.mesaOrigem.id);
            
            const token = document.createElement('input');
            token.type = 'hidden';
            token.name = '_token';
            token.value = document.querySelector('meta[name="csrf-token"]').content;
            form.appendChild(token);
            
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'mesa_destino_id';
            input.value = mesaDestinoId;
            form.appendChild(input);
            
            document.body.appendChild(form);
            form.submit();
        }
    };

    const handleAgrupar = (mesaPrincipalId) => {
        if (agruparModal.mesa) {
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = route('mesas.agrupar', agruparModal.mesa.id);
            
            const token = document.createElement('input');
            token.type = 'hidden';
            token.name = '_token';
            token.value = document.querySelector('meta[name="csrf-token"]').content;
            form.appendChild(token);
            
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'mesa_principal_id';
            input.value = mesaPrincipalId;
            form.appendChild(input);
            
            document.body.appendChild(form);
            form.submit();
        }
    };

    const mesasLivres = filteredMesas.filter(m => m.status === 'livre' && m.id !== transferModal.mesaOrigem?.id);
    const mesasOcupadas = mesas.filter(m => m.status === 'ocupada' && m.id !== transferModal.mesaOrigem?.id);
    const todasMesasDisponiveis = [...mesasLivres, ...mesasOcupadas];

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">Gerenciamento de Mesas</h2>
                    <button
                        onClick={() => openModal()}
                        className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Nova Mesa
                    </button>
                </div>
            }
        >
            <Head title="Mesas" />

            {/* Filtros por Status */}
            {mesas && mesas.length > 0 && (
                <div className="flex items-center gap-2 mb-6">
                    <button
                        onClick={() => setFilterStatus('todas')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'todas' ? 'bg-cobalt-500 text-white' : 'bg-white text-gray-600 border'}`}
                    >
                       Todas ({mesas?.length || 0})
                    </button>
                    <button
                        onClick={() => setFilterStatus('livre')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'livre' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-600 border'}`}
                    >
                        Livres ({getStatusCount('livre')})
                    </button>
                    <button
                        onClick={() => setFilterStatus('ocupada')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'ocupada' ? 'bg-red-500 text-white' : 'bg-white text-gray-600 border'}`}
                    >
                        Ocupadas ({getStatusCount('ocupada')})
                    </button>
                    <button
                        onClick={() => setFilterStatus('reservada')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'reservada' ? 'bg-yellow-500 text-white' : 'bg-white text-gray-600 border'}`}
                    >
                        Reservadas ({getStatusCount('reservada')})
                    </button>
                </div>
            )}

            {filteredMesas && filteredMesas.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
                    {filteredMesas.map((mesa) => {
                        const comandasAbertas = mesa.pedidos?.filter(p => ['pendente', 'em_preparo'].includes(p.status)) || [];
                        const totalMesa = comandasAbertas.reduce((sum, p) => sum + parseFloat(p.total || 0), 0);
                        const numComandas = comandasAbertas.length;

                        return (
                            <div
                                key={mesa.id}
                                className={`group relative flex flex-col items-center justify-center p-3 rounded-xl shadow-sm border-2 transition-all cursor-pointer hover:shadow-md hover:scale-[1.03] ${
                                    mesa.status === 'ocupada'
                                        ? 'bg-rose-50 border-rose-300 text-rose-800'
                                        : mesa.status === 'reservada'
                                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                                            : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                }`}
                            >
                                <button
                                    onClick={() => handleMesaClick(mesa)}
                                    className="w-full flex flex-col items-center justify-center gap-0.5"
                                >
                                    <Armchair className={`w-5 h-5 ${
                                        mesa.status === 'ocupada' ? 'text-rose-400'
                                            : mesa.status === 'reservada' ? 'text-amber-400'
                                            : 'text-emerald-400'
                                    }`} />
                                    <span className="font-black text-2xl leading-tight">{mesa.numero_mesa}</span>

                                    {mesa.status === 'ocupada' && numComandas > 0 ? (
                                        <div className="flex flex-col items-center gap-0">
                                            <span className="text-[10px] font-bold text-rose-600">
                                                R$ {totalMesa.toFixed(2).replace('.', ',')}
                                            </span>
                                            <span className="text-[9px] text-rose-500">
                                                {numComandas} cmd
                                            </span>
                                        </div>
                                    ) : (
                                        <span className={`uppercase text-[9px] font-bold tracking-wider ${
                                            mesa.status === 'ocupada' ? 'text-rose-500'
                                                : mesa.status === 'reservada' ? 'text-amber-500'
                                                : 'text-emerald-500'
                                        }`}>
                                            {mesa.status}
                                        </span>
                                    )}
                                </button>

                                {/* Ações no hover */}
                                {mesa.codigo_qr ? (
                                    <a
                                        href={route('mesas.qr.imprimir', mesa.id)}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute top-1 right-1 p-1 bg-white/80 hover:bg-white rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                        title="Imprimir QR Code"
                                    >
                                        <QrCode className="w-3 h-3 text-gray-600" />
                                    </a>
                                ) : (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.post(route('mesas.qr.gerar', mesa.id));
                                        }}
                                        className="absolute top-1 right-1 p-1 bg-cobalt-100 hover:bg-cobalt-200 rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                        title="Gerar QR Code"
                                    >
                                        <QrCode className="w-3 h-3 text-cobalt-600" />
                                    </button>
                                )}

                                {mesa.status === 'ocupada' && (
                                    <>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); openTransferModal(mesa); }}
                                            className="absolute top-1 left-1 p-1 bg-white/80 hover:bg-white rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                            title="Transferir Mesa"
                                        >
                                            <ArrowRightLeft className="w-3 h-3 text-gray-600" />
                                        </button>
                                        {!mesa.mesa_agrupada_id && !mesa.is_principal && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setAgruparModal({ open: true, mesa }); }}
                                                className="absolute bottom-1 left-1 p-1 bg-orange-100 hover:bg-orange-200 rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                                title="Agrupar Mesa"
                                            >
                                                <GitMerge className="w-3 h-3 text-orange-600" />
                                            </button>
                                        )}
                                        {mesa.mesa_agrupada_id && (
                                            <button
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    if (confirmDel(`Desagrupar Mesa ${mesa.numero_mesa}?`)) {
                                                        const form = document.createElement('form');
                                                        form.method = 'POST';
                                                        form.action = route('mesas.desagrupar', mesa.id);
                                                        const token = document.createElement('input');
                                                        token.type = 'hidden';
                                                        token.name = '_token';
                                                        token.value = document.querySelector('meta[name="csrf-token"]').content;
                                                        form.appendChild(token);
                                                        document.body.appendChild(form);
                                                        form.submit();
                                                    }
                                                }}
                                                className="absolute bottom-1 left-1 p-1 bg-orange-100 hover:bg-orange-200 rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                                title="Desagrupar Mesa"
                                            >
                                                <GitMerge className="w-3 h-3 text-orange-600" />
                                            </button>
                                        )}
                                        {mesa.is_principal && (
                                            <span className="absolute bottom-1 right-1 px-1 py-0.5 bg-orange-500 text-white text-[8px] rounded-full font-bold opacity-0 group-hover:opacity-100 transition-all">
                                                CHEFE
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <Armchair className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-900 mb-2">Nenhuma mesa encontrada</h3>
                    <p className="text-gray-500 max-w-sm mb-6">Comece adicionando novas mesas ao seu restaurante para gerenciar ocupações e pedidos.</p>
                    <button
                        onClick={() => openModal()}
                        className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors"
                    >
                        Adicionar Primeira Mesa
                    </button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">
                                {selectedMesa ? `Editar Mesa ${selectedMesa.numero_mesa}` : 'Nova Mesa'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Número da Mesa</label>
                                    <input
                                        type="number"
                                        name="numero_mesa"
                                        value={formData.numero_mesa}
                                        onChange={handleInputChange}
                                        min="1"
                                        required
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    />
                                    {errors?.numero_mesa && <p className="text-red-500 text-xs mt-1">{errors.numero_mesa}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Capacidade (Lugares)</label>
                                    <input
                                        type="number"
                                        name="capacidade"
                                        value={formData.capacidade}
                                        onChange={handleInputChange}
                                        min="1"
                                        max="20"
                                        required
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    />
                                    {errors?.capacidade && <p className="text-red-500 text-xs mt-1">{errors.capacidade}</p>}
                                </div>
                            </div>
                            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 rounded-b-xl border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors"
                                >
                                    {selectedMesa ? 'Atualizar Mesa' : 'Criar Mesa'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {confirmModal.open && confirmModal.mesa && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-cobalt-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <UtensilsCrossed className="w-10 h-10 text-cobalt-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                Abrir Mesa {confirmModal.mesa.numero_mesa}
                            </h3>
                            <p className="text-gray-500 mb-2">
                                Mesa para {confirmModal.mesa.capacidade} {confirmModal.mesa.capacidade === 1 ? 'pessoa' : 'pessoas'}
                            </p>
                            <p className="text-sm text-gray-400">
                                Um novo pedido será criado automaticamente
                            </p>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 flex gap-3 border-t border-gray-100">
                            <button
                                onClick={() => setConfirmModal({ open: false, mesa: null })}
                                className="flex-1 px-4 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleConfirmAbrir}
                                className="flex-1 px-4 py-3 bg-cobalt-600 text-white font-semibold hover:bg-cobalt-700 rounded-xl transition-colors"
                            >
                                Abrir Mesa
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {transferModal.open && transferModal.mesaOrigem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Transferir / Mesclar Mesa</h3>
                                    <p className="text-sm text-gray-500">Mesa {transferModal.mesaOrigem.numero_mesa} → ?</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setTransferModal({ open: false, mesaOrigem: null })}
                                className="p-2 hover:bg-gray-100 rounded-full"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6 max-h-[60vh] overflow-y-auto">
                            {todasMesasDisponiveis.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Armchair className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-500">Nenhuma mesa disponível</p>
                                </div>
                            ) : (
                                <>
                                    {mesasLivres.length > 0 && (
                                        <>
                                            <div className="flex items-center gap-2 mb-3">
                                                <ArrowRightLeft className="w-4 h-4 text-green-600" />
                                                <p className="text-sm font-medium text-green-700">Transferir (mesa livre)</p>
                                            </div>
                                            <p className="text-xs text-gray-500 mb-3">Move todos os itens para a mesa vazia</p>
                                            <div className="grid grid-cols-3 gap-3 mb-6">
                                                {mesasLivres.map(mesa => (
                                                    <button
                                                        key={mesa.id}
                                                        onClick={() => handleTransfer(mesa.id)}
                                                        className="flex flex-col items-center justify-center p-4 bg-green-50 border-2 border-green-200 rounded-xl hover:border-green-400 hover:bg-green-100 transition-colors"
                                                    >
                                                        <Armchair className="w-8 h-8 text-green-600 mb-2" />
                                                        <span className="font-bold text-green-700">Mesa {mesa.numero_mesa}</span>
                                                        <span className="text-xs text-green-600">{mesa.capacidade} lugares</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}

                                    {mesasOcupadas.length > 0 && (
                                        <>
                                            <div className="flex items-center gap-2 mb-3">
                                                <Users className="w-4 h-4 text-orange-600" />
                                                <p className="text-sm font-medium text-orange-700">Mesclar (mesa ocupada)</p>
                                            </div>
                                            <p className="text-xs text-gray-500 mb-3">Une os pedidos das duas mesas</p>
                                            <div className="grid grid-cols-3 gap-3">
                                                {mesasOcupadas.map(mesa => (
                                                    <button
                                                        key={mesa.id}
                                                        onClick={() => handleTransfer(mesa.id)}
                                                        className="flex flex-col items-center justify-center p-4 bg-orange-50 border-2 border-orange-200 rounded-xl hover:border-orange-400 hover:bg-orange-100 transition-colors"
                                                    >
                                                        <Armchair className="w-8 h-8 text-orange-600 mb-2" />
                                                        <span className="font-bold text-orange-700">Mesa {mesa.numero_mesa}</span>
                                                        <span className="text-xs text-orange-600">{mesa.capacidade} lugares</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                            <button
                                onClick={() => setTransferModal({ open: false, mesaOrigem: null })}
                                className="w-full px-4 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {reservaModal.open && reservaModal.mesa && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-6 text-center">
                            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CalendarCheck className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Mesa Reservada</h3>
                        </div>
                        
                        <div className="p-6">
                            <div className="text-center mb-6">
                                <p className="text-gray-600 mb-2">Cliente Aguardando:</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    Mesa {reservaModal.mesa.numero_mesa}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {reservaModal.mesa.capacidade} lugares
                                </p>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                                <p className="text-sm text-yellow-800 text-center">
                                    Deseja confirmar a chegada do cliente e ocupar esta mesa?
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setReservaModal({ open: false, mesa: null })}
                                    className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleConfirmarChegada}
                                    className="flex-1 px-4 py-3 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors"
                                >
                                    Confirmar Chegada
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Agrupar Mesas */}
            {agruparModal.open && agruparModal.mesa && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-center">
                            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                                <GitMerge className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Agrupar Mesa</h3>
                        </div>
                        
                        <div className="p-6">
                            <div className="text-center mb-6">
                                <p className="text-gray-600 mb-2">Mesa que será agrupada:</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    Mesa {agruparModal.mesa.numero_mesa}
                                </p>
                            </div>

                            <p className="text-sm text-gray-500 mb-3">Selecione a mesa principal (os pedidos serão combinados):</p>

                            <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                                {mesas.filter(m => m.status === 'ocupada' && m.id !== agruparModal.mesa.id).map(mesa => (
                                    <button
                                        key={mesa.id}
                                        onClick={() => {
                                            setAgruparModal({ open: false, mesa: null });
                                            handleAgrupar(mesa.id);
                                        }}
                                        className="flex flex-col items-center justify-center p-4 bg-orange-50 border-2 border-orange-200 rounded-xl hover:border-orange-400 hover:bg-orange-100 transition-colors"
                                    >
                                        <Armchair className="w-8 h-8 text-orange-600 mb-2" />
                                        <span className="font-bold text-orange-700">Mesa {mesa.numero_mesa}</span>
                                        <span className="text-xs text-orange-600">{mesa.capacidade} lug</span>
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setAgruparModal({ open: false, mesa: null })}
                                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-colors"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
