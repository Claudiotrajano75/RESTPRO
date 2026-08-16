import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { CreditCard, Check, X, Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
import Modal from '@/Components/Modal';

export default function PlanosIndex({ auth, planos }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPlanoSlug, setCurrentPlanoSlug] = useState(null);

    const recursosDisponiveis = [
        { id: 'kds', label: 'KDS (Cozinha/Bar)' },
        { id: 'app_garcom', label: 'App do Garçom' },
        { id: 'estoque', label: 'Controle de Estoque' },
        { id: 'relatorios_basicos', label: 'Relatórios Básicos' },
        { id: 'relatorios_avancados', label: 'Relatórios Avançados' },
        { id: 'qr_code', label: 'QR Code na Mesa' },
        { id: 'api', label: 'API de Integração' },
        { id: 'whatsapp', label: 'Notificações WhatsApp' },
        { id: 'ifood', label: 'Integração iFood' },
        { id: 'white_label', label: 'White Label' },
    ];

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm({
        nome: '',
        descricao: '',
        preco_mensal: '',
        preco_anual: '',
        limite_mesas: '',
        limite_usuarios: '',
        limite_produtos: '',
        recursos: [],
        ativo: true,
        ordem: 0,
    });

    const openModal = (plano = null) => {
        if (plano) {
            setIsEditing(true);
            setCurrentPlanoSlug(plano.slug);
            setData({
                nome: plano.nome,
                descricao: plano.descricao || '',
                preco_mensal: plano.preco_mensal,
                preco_anual: plano.preco_anual,
                limite_mesas: plano.limite_mesas ?? '',
                limite_usuarios: plano.limite_usuarios ?? '',
                limite_produtos: plano.limite_produtos ?? '',
                recursos: plano.recursos || [],
                ativo: plano.ativo,
                ordem: plano.ordem,
            });
        } else {
            setIsEditing(false);
            setCurrentPlanoSlug(null);
            reset();
            setData('ordem', planos.length + 1);
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleRecursoChange = (recursoId) => {
        const novosRecursos = data.recursos.includes(recursoId)
            ? data.recursos.filter((id) => id !== recursoId)
            : [...data.recursos, recursoId];
        setData('recursos', novosRecursos);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        transform((dataToTransform) => ({
            ...dataToTransform,
            limite_mesas: dataToTransform.limite_mesas === '' ? null : dataToTransform.limite_mesas,
            limite_usuarios: dataToTransform.limite_usuarios === '' ? null : dataToTransform.limite_usuarios,
            limite_produtos: dataToTransform.limite_produtos === '' ? null : dataToTransform.limite_produtos,
        }));

        if (isEditing) {
            patch(route('planos.update', currentPlanoSlug), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('planos.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (plano) => {
        const ok = await confirm({ title: 'Excluir Plano', message: `Tem certeza que deseja excluir o plano "${plano.nome}"? Esta ação não pode ser desfeita e pode afetar empresas vinculadas.`, confirmText: 'Excluir', variant: 'danger' });
        if (ok) router.delete(route('planos.destroy', plano.slug));
    };

    const getRecursoLabel = (id) => recursosDisponiveis.find(r => r.id === id)?.label || id;

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Planos de Assinatura</h2>
                        <p className="text-sm text-gray-500">Gerencie os planos disponíveis na plataforma</p>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm font-medium"
                    >
                        <Plus className="w-5 h-5" /> Adicionar Plano
                    </button>
                </div>
            }
        >
            <Head title="Planos - Admin" />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {planos.map((plano) => (
                    <div
                        key={plano.id}
                        className={`bg-white rounded-xl shadow-sm overflow-hidden flex flex-col ${
                            plano.ativo ? 'ring-1 ring-gray-200' : 'opacity-70'
                        }`}
                    >
                        <div className="p-6 flex-1">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800">{plano.nome}</h3>
                                    {plano.ativo ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold bg-green-100 text-green-700 rounded-full mt-1">
                                            <Check className="w-3 h-3" /> Ativo
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold bg-gray-100 text-gray-500 rounded-full mt-1">
                                            <X className="w-3 h-3" /> Inativo
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button 
                                        onClick={() => openModal(plano)}
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Editar"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(plano)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Excluir"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="mb-4">
                                <span className="text-3xl font-black text-gray-900">
                                    R$ {Number(plano.preco_mensal).toFixed(2)}
                                </span>
                                <span className="text-gray-400 text-sm font-medium">/mês</span>
                            </div>

                            <p className="text-sm text-gray-500 mb-6 min-h-[40px]">{plano.descricao}</p>

                            <div className="space-y-3 mb-6 bg-gray-50 p-4 rounded-xl">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Mesas</span>
                                    <span className="font-bold text-gray-900">{plano.limite_mesas ?? 'Ilimitado'}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Usuários</span>
                                    <span className="font-bold text-gray-900">{plano.limite_usuarios ?? 'Ilimitado'}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Produtos</span>
                                    <span className="font-bold text-gray-900">{plano.limite_produtos ?? 'Ilimitado'}</span>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Recursos Inclusos</p>
                                <div className="space-y-2">
                                    {plano.recursos?.map((recurso) => (
                                        <div key={recurso} className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                                            <div className="bg-green-100 p-0.5 rounded-full">
                                                <Check className="w-3 h-3 text-green-600" strokeWidth={3} />
                                            </div>
                                            {getRecursoLabel(recurso)}
                                        </div>
                                    )) || (
                                        <p className="text-sm text-gray-400 italic">Nenhum recurso extra marcado</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-900 text-white flex items-center justify-between text-sm">
                            <span className="text-gray-300">Plano Anual</span>
                            <span className="font-bold text-lg">
                                R$ {Number(plano.preco_anual).toFixed(2)}
                            </span>
                        </div>
                    </div>
                ))}
                
                {planos.length === 0 && (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-gray-200">
                        <CreditCard className="w-12 h-12 text-gray-300 mb-3" />
                        <h3 className="text-lg font-medium text-gray-900">Nenhum plano cadastrado</h3>
                        <p className="text-gray-500 mb-4 text-sm">Crie seu primeiro plano de assinatura para começar.</p>
                        <button
                            onClick={() => openModal()}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
                        >
                            <Plus className="w-5 h-5" /> Adicionar Plano
                        </button>
                    </div>
                )}
            </div>

            <Modal show={isModalOpen} onClose={closeModal} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">
                            {isEditing ? 'Editar Plano' : 'Novo Plano'}
                        </h2>
                        <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto p-1 pr-3">
                        
                        {/* Seção Básica */}
                        <div className="col-span-full space-y-4">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider border-b pb-2">Informações Básicas</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Plano *</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.nome}
                                        onChange={(e) => setData('nome', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Ex: Profissional"
                                    />
                                    {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ordem *</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={data.ordem}
                                        onChange={(e) => setData('ordem', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                    />
                                    {errors.ordem && <p className="text-red-500 text-xs mt-1">{errors.ordem}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                                <textarea
                                    value={data.descricao}
                                    onChange={(e) => setData('descricao', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 resize-none"
                                    rows="2"
                                    placeholder="Breve descrição dos benefícios do plano..."
                                />
                                {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao}</p>}
                            </div>
                        </div>

                        {/* Seção Preços */}
                        <div className="col-span-full space-y-4 mt-2">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider border-b pb-2">Valores</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço Mensal (R$) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={data.preco_mensal}
                                        onChange={(e) => setData('preco_mensal', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-lg font-bold"
                                        placeholder="0.00"
                                    />
                                    {errors.preco_mensal && <p className="text-red-500 text-xs mt-1">{errors.preco_mensal}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço Anual (R$) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={data.preco_anual}
                                        onChange={(e) => setData('preco_anual', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-lg font-bold"
                                        placeholder="0.00"
                                    />
                                    {errors.preco_anual && <p className="text-red-500 text-xs mt-1">{errors.preco_anual}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Seção Limites */}
                        <div className="col-span-full space-y-4 mt-2">
                            <div className="flex items-center gap-2 border-b pb-2">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Limites de Cadastro</h3>
                                <div className="group relative flex items-center">
                                    <AlertCircle className="w-4 h-4 text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-gray-800 text-white text-xs p-2 rounded shadow-lg text-center z-10">
                                        Deixe o campo vazio para ilimitado
                                    </div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd. Mesas</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={data.limite_mesas}
                                        onChange={(e) => setData('limite_mesas', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Ilimitado"
                                    />
                                    {errors.limite_mesas && <p className="text-red-500 text-xs mt-1">{errors.limite_mesas}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd. Usuários</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={data.limite_usuarios}
                                        onChange={(e) => setData('limite_usuarios', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Ilimitado"
                                    />
                                    {errors.limite_usuarios && <p className="text-red-500 text-xs mt-1">{errors.limite_usuarios}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd. Produtos</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={data.limite_produtos}
                                        onChange={(e) => setData('limite_produtos', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Ilimitado"
                                    />
                                    {errors.limite_produtos && <p className="text-red-500 text-xs mt-1">{errors.limite_produtos}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Seção Recursos */}
                        <div className="col-span-full space-y-4 mt-2">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider border-b pb-2">Recursos Disponíveis</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                {recursosDisponiveis.map((recurso) => (
                                    <label key={recurso.id} className="flex items-center gap-3 cursor-pointer group">
                                        <div className="relative flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={data.recursos.includes(recurso.id)}
                                                onChange={() => handleRecursoChange(recurso.id)}
                                                className="w-5 h-5 border-2 border-gray-300 rounded text-blue-600 focus:ring-blue-500 transition-colors"
                                            />
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
                                            {recurso.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Status */}
                        <div className="col-span-full mt-2">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.ativo ? 'bg-blue-600' : 'bg-gray-300'}`}>
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={data.ativo}
                                        onChange={(e) => setData('ativo', e.target.checked)}
                                    />
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.ativo ? 'translate-x-6' : 'translate-x-1'}`} />
                                </div>
                                <span className="text-sm font-bold text-gray-700">Plano Ativo (Disponível para assinaturas)</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className={`px-5 py-2.5 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-sm ${
                                processing ? 'opacity-70 cursor-not-allowed' : ''
                            }`}
                        >
                            {processing ? 'Salvando...' : 'Salvar Plano'}
                        </button>
                    </div>
                </form>
            </Modal>
        </SuperAdminLayout>
    );
}
