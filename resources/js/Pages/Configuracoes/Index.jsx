import React, { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Head, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Save, Building2, MapPin, Share2, Clock, Printer, Database, Users, Plus, Trash2, Edit2, Download, Image as ImageIcon, Check, X, FileText, CreditCard, Zap, Palette, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function ConfiguracoesIndex({ auth, configs, usuarios }) {
    const { props } = usePage();
    const { flash, errors } = props;
    
    // Inicia na aba Empresa
    const [activeTab, setActiveTab] = useState('empresa');
    const [usuarioModal, setUsuarioModal] = useState({ open: false, edit: null, nome: '', email: '', password: '', role: 'admin', codigo_garcom: '', ativo: true });
    
    // Dias da semana para operação
    const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    
    // Setup inicial de dias e horários (caso seja vazio ou nulo)
    const initDiasHorarios = () => {
        let saved = configs.operacao_dias_horarios;
        if (!saved || !Array.isArray(saved) || saved.length === 0) {
            return diasSemana.map((dia, index) => ({
                dia: index,
                nome: dia,
                aberto: true,
                abertura: '18:00',
                fechamento: '23:59'
            }));
        }
        return saved;
    };

    const [formData, setFormData] = useState({
        // Dados da Empresa
        restaurante_nome: configs.restaurante_nome || '',
        restaurante_razao_social: configs.restaurante_razao_social || '',
        restaurante_cnpj: configs.restaurante_cnpj || '',
        restaurante_ie: configs.restaurante_ie || '',
        restaurante_cep: configs.restaurante_cep || '',
        restaurante_endereco: configs.restaurante_endereco || '',
        restaurante_bairro: configs.restaurante_bairro || '',
        restaurante_cidade: configs.restaurante_cidade || '',
        restaurante_estado: configs.restaurante_estado || '',
        restaurante_telefone: configs.restaurante_telefone || '',
        restaurante_email: configs.restaurante_email || '',
        restaurante_instagram: configs.restaurante_instagram || '',
        restaurante_facebook: configs.restaurante_facebook || '',
        restaurante_website: configs.restaurante_website || '',
        
        // Operação e Horários
        operacao_fuso_horario: configs.operacao_fuso_horario || 'America/Sao_Paulo',
        operacao_dias_horarios: initDiasHorarios(),

        // Antigos
        taxa_servico: configs.taxa_servico || 10,
        comissao_garcom: configs.comissao_garcom ?? 10,
        impressora_usb_vendor_id: configs.impressora_usb_vendor_id || '',
        backup_automatico: configs.backup_automatico || false,
        backup_dias: configs.backup_dias || '0,6',
        backup_hora: configs.backup_hora || '02:00',

        // Fiscal
        fiscal_regime_tributario: configs.fiscal_regime_tributario || 'simples',
        fiscal_ambiente: configs.fiscal_ambiente || 'homologacao',
        fiscal_cfop_padrao: configs.fiscal_cfop_padrao || '5102',
        fiscal_ncm_padrao: configs.fiscal_ncm_padrao || '',
        fiscal_csosn: configs.fiscal_csosn || '500',
        fiscal_csc_id: configs.fiscal_csc_id || '',
        fiscal_csc_token: configs.fiscal_csc_token || '',
        fiscal_serie: configs.fiscal_serie || '1',

        // Financeiro
        taxa_servico_ativa_padrao: configs.taxa_servico_ativa_padrao !== false,
        couvert_valor: configs.couvert_valor || 0,
        couvert_ativo: configs.couvert_ativo || false,
        gateway_pix_tipo: configs.gateway_pix_tipo || '',
        gateway_pix_chave: configs.gateway_pix_chave || '',
        gateway_mp_token: configs.gateway_mp_token || '',
        gateway_mp_pix_id: configs.gateway_mp_pix_id || '',

        // Integrações
        integracao_ifood_client_id: configs.integracao_ifood_client_id || '',
        integracao_ifood_client_secret: configs.integracao_ifood_client_secret || '',
        integracao_whatsapp_token: configs.integracao_whatsapp_token || '',
        integracao_whatsapp_numero: configs.integracao_whatsapp_numero || '',

        // Personalização
        wl_cor_primaria: configs.wl_cor_primaria || '#2563EB',
        wl_cor_secundaria: configs.wl_cor_secundaria || '#7C3AED',
        wl_mensagem_cupom: configs.wl_mensagem_cupom || 'Obrigado pela preferência! Volte sempre.',
    });

    const tabs = [
        { id: 'empresa', name: 'Perfil da Empresa', icon: Building2 },
        { id: 'operacao', name: 'Operação e Horários', icon: Clock },
        { id: 'fiscal', name: 'Fiscal / NFC-e', icon: FileText },
        { id: 'financeiro', name: 'Financeiro', icon: CreditCard },
        { id: 'integracoes', name: 'Integrações', icon: Zap },
        { id: 'personalizacao', name: 'Personalização', icon: Palette },
        { id: 'usuarios', name: 'Equipe e Acessos', icon: Users },
        { id: 'backup', name: 'Sistema e Backup', icon: Database },
    ];

    const handleSalvar = () => {
        router.post(route('configuracoes.atualizar'), formData);
    };

    const handleHorarioChange = (index, field, value) => {
        const novosHorarios = [...formData.operacao_dias_horarios];
        novosHorarios[index][field] = value;
        setFormData({ ...formData, operacao_dias_horarios: novosHorarios });
    };

    const gerarBackup = () => {
        router.post(route('configuracoes.backup'));
    };

    // (Funções de Usuário mantidas iguais)
    const criarUsuario = () => setUsuarioModal({ open: true, edit: null, nome: '', email: '', password: '', role: 'admin', codigo_garcom: '', ativo: true });
    const salvarUsuario = () => {
        const payload = {
            nome: usuarioModal.nome, email: usuarioModal.email, password: usuarioModal.password, role: usuarioModal.role, codigo_garcom: usuarioModal.codigo_garcom, ativo: usuarioModal.ativo,
        };
        if (usuarioModal.edit) {
            router.put(route('configuracoes.usuarios.atualizar', usuarioModal.edit.id), payload, { onSuccess: () => setUsuarioModal({ open: false, edit: null, nome: '', email: '', password: '', role: 'admin', codigo_garcom: '', ativo: true }) });
        } else {
            router.post(route('configuracoes.usuarios.criar'), payload, { onSuccess: () => setUsuarioModal({ open: false, edit: null, nome: '', email: '', password: '', role: 'admin', codigo_garcom: '', ativo: true }) });
        }
    };
    const confirm = useConfirm();
    const excluirUsuario = async (id) => {
        const ok = await confirm({ title: 'Excluir Usuário', message: 'Tem certeza que deseja excluir este usuário?', confirmText: 'Excluir', variant: 'danger' });
        if (ok) router.delete(route('configuracoes.usuarios.excluir', id));
    };

    return (
        <DashboardLayout>
            <Head title="Configurações" />

            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Configurações Gerais</h1>
                        <p className="text-gray-500 text-sm">Gerencie os dados, horários e preferências do seu restaurante.</p>
                    </div>
                    {(activeTab === 'empresa' || activeTab === 'operacao' || activeTab === 'backup') && (
                        <button
                            onClick={handleSalvar}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            <Save className="w-5 h-5" />
                            Salvar Alterações
                        </button>
                    )}
                </div>

                {flash?.success && (
                    <div className="p-4 bg-green-50 text-green-800 rounded-xl border border-green-200 flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                            <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="font-medium">{flash.success}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="p-4 bg-red-50 text-red-800 rounded-xl border border-red-200">
                        {flash.error}
                    </div>
                )}

                {/* TABS */}
                <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
                                    isActive
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-100' : 'text-gray-400'}`} />
                                {tab.name}
                            </button>
                        );
                    })}
                </div>

                {/* CONTEÚDO DAS ABAS */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    
                    {/* ABA EMPRESA */}
                    {activeTab === 'empresa' && (
                        <div className="p-6 md:p-8 space-y-10">
                            
                            {/* Logo */}
                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <ImageIcon className="w-5 h-5 text-gray-400" /> Identidade Visual
                                </h2>
                                <div className="flex flex-col sm:flex-row items-start gap-6 bg-gray-50 p-6 rounded-xl border border-gray-100">
                                    <div className="shrink-0">
                                        {configs.restaurante_logo ? (
                                            <img src={configs.restaurante_logo} alt="Logo" className="w-32 h-32 object-contain bg-white rounded-xl shadow-sm border border-gray-200" />
                                        ) : (
                                            <div className="w-32 h-32 bg-white rounded-xl shadow-sm border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                                                <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                                                <span className="text-xs font-medium">Sem Logo</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-semibold text-gray-900 mb-1">Logo do Restaurante</h3>
                                        <p className="text-sm text-gray-500 mb-4">Esta imagem aparecerá no seu cardápio digital, sistema e impressões.</p>
                                        
                                        <input
                                            type="file" id="logoInput" accept="image/*" className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files[0]) {
                                                    const fd = new FormData();
                                                    fd.append('logo', e.target.files[0]);
                                                    router.post(route('configuracoes.logo'), fd, {
                                                        forceFormData: true,
                                                        onSuccess: () => router.reload({ only: ['configs'] }),
                                                    });
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => document.getElementById('logoInput').click()}
                                            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                                        >
                                            Escolher Nova Imagem
                                        </button>
                                    </div>
                                </div>
                            </section>

                            <hr className="border-gray-100" />

                            {/* Dados Básicos */}
                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Building2 className="w-5 h-5 text-gray-400" /> Dados Cadastrais
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome Fantasia *</label>
                                        <input type="text" value={formData.restaurante_nome} onChange={(e) => setFormData({...formData, restaurante_nome: e.target.value})} className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 shadow-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Razão Social</label>
                                        <input type="text" value={formData.restaurante_razao_social} onChange={(e) => setFormData({...formData, restaurante_razao_social: e.target.value})} className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 shadow-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ</label>
                                        <input type="text" value={formData.restaurante_cnpj} onChange={(e) => setFormData({...formData, restaurante_cnpj: e.target.value})} className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 shadow-sm" placeholder="00.000.000/0000-00" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Inscrição Estadual (IE)</label>
                                        <input type="text" value={formData.restaurante_ie} onChange={(e) => setFormData({...formData, restaurante_ie: e.target.value})} className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 shadow-sm" placeholder="Isento ou Número" />
                                    </div>
                                </div>
                            </section>

                            <hr className="border-gray-100" />

                            {/* Endereço */}
                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-gray-400" /> Localização e Contato
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                                        <input type="text" value={formData.restaurante_cep} onChange={(e) => setFormData({...formData, restaurante_cep: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Endereço Completo (Rua, Número, Complemento)</label>
                                        <input type="text" value={formData.restaurante_endereco} onChange={(e) => setFormData({...formData, restaurante_endereco: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                                        <input type="text" value={formData.restaurante_bairro} onChange={(e) => setFormData({...formData, restaurante_bairro: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                                        <input type="text" value={formData.restaurante_cidade} onChange={(e) => setFormData({...formData, restaurante_cidade: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">UF</label>
                                        <input type="text" maxLength="2" value={formData.restaurante_estado} onChange={(e) => setFormData({...formData, restaurante_estado: e.target.value.toUpperCase()})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="SP" />
                                    </div>
                                    
                                    {/* Contatos */}
                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Telefone / WhatsApp</label>
                                        <input type="text" value={formData.restaurante_telefone} onChange={(e) => setFormData({...formData, restaurante_telefone: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">E-mail Comercial</label>
                                        <input type="email" value={formData.restaurante_email} onChange={(e) => setFormData({...formData, restaurante_email: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    </div>
                                </div>
                            </section>

                            <hr className="border-gray-100" />

                            {/* Redes Sociais */}
                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Share2 className="w-5 h-5 text-gray-400" /> Presença Digital
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Instagram (@)</label>
                                        <div className="flex shadow-sm rounded-lg">
                                            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">@</span>
                                            <input type="text" value={formData.restaurante_instagram} onChange={(e) => setFormData({...formData, restaurante_instagram: e.target.value})} className="flex-1 block w-full rounded-none rounded-r-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                                        <input type="text" value={formData.restaurante_facebook} onChange={(e) => setFormData({...formData, restaurante_facebook: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="facebook.com/seu.restaurante" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Website Oficial</label>
                                        <input type="text" value={formData.restaurante_website} onChange={(e) => setFormData({...formData, restaurante_website: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="www.seurestaurante.com.br" />
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ABA OPERAÇÃO */}
                    {activeTab === 'operacao' && (
                        <div className="p-6 md:p-8 space-y-10 bg-gray-50/50">
                            
                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-gray-400" /> Horário de Funcionamento
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Defina os dias e horários em que o restaurante opera. Isso bloqueia automaticamente o cardápio digital fora do expediente.</p>
                                
                                <div className="space-y-4">
                                    {formData.operacao_dias_horarios.map((diaInfo, index) => (
                                        <div key={index} className={`flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg border transition-colors ${diaInfo.aberto ? 'bg-white border-blue-100' : 'bg-gray-50 border-gray-200'}`}>
                                            <div className="w-32 flex items-center gap-3">
                                                <div className={`relative inline-flex h-5 w-9 items-center rounded-full cursor-pointer transition-colors ${diaInfo.aberto ? 'bg-blue-600' : 'bg-gray-300'}`}
                                                     onClick={() => handleHorarioChange(index, 'aberto', !diaInfo.aberto)}>
                                                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${diaInfo.aberto ? 'translate-x-4.5' : 'translate-x-1'}`} style={{ transform: diaInfo.aberto ? 'translateX(18px)' : 'translateX(2px)' }} />
                                                </div>
                                                <span className={`font-medium ${diaInfo.aberto ? 'text-gray-900' : 'text-gray-400'}`}>{diaInfo.nome}</span>
                                            </div>

                                            {diaInfo.aberto ? (
                                                <div className="flex items-center gap-2 flex-1">
                                                    <input type="time" value={diaInfo.abertura} onChange={(e) => handleHorarioChange(index, 'abertura', e.target.value)} className="w-full sm:w-auto rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" />
                                                    <span className="text-gray-400 text-sm font-medium">até</span>
                                                    <input type="time" value={diaInfo.fechamento} onChange={(e) => handleHorarioChange(index, 'fechamento', e.target.value)} className="w-full sm:w-auto rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" />
                                                </div>
                                            ) : (
                                                <div className="flex-1 text-sm text-red-500 italic font-medium">Fechado neste dia</div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-gray-400" /> Regional
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Fuso Horário</label>
                                        <select value={formData.operacao_fuso_horario} onChange={(e) => setFormData({...formData, operacao_fuso_horario: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500">
                                            <option value="America/Sao_Paulo">Brasília (Horário Padrão)</option>
                                            <option value="America/Manaus">Manaus</option>
                                            <option value="America/Campo_Grande">Mato Grosso do Sul</option>
                                            <option value="America/Fortaleza">Nordeste</option>
                                            <option value="America/Rio_Branco">Acre</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Taxa de Serviço Padrão (%)</label>
                                        <input type="number" min="0" max="100" value={formData.taxa_servico} onChange={(e) => setFormData({...formData, taxa_servico: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                                        <p className="text-xs text-gray-500 mt-1">Geralmente 10%. Cobrado opcionalmente nas contas.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Comissão de Garçom (%)</label>
                                        <input type="number" min="0" max="100" value={formData.comissao_garcom} onChange={(e) => setFormData({...formData, comissao_garcom: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                                        <p className="text-xs text-gray-500 mt-1">Aplicada nos relatórios e DRE sobre o faturamento líquido.</p>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ABA USUARIOS */}
                    {activeTab === 'usuarios' && (
                        <div className="p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Equipe e Acessos</h2>
                                    <p className="text-sm text-gray-500">Gerencie quem pode acessar o sistema e os privilégios de cada um.</p>
                                </div>
                                <button onClick={criarUsuario} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                                    <Plus className="w-5 h-5" /> Adicionar Usuário
                                </button>
                            </div>

                            <div className="border border-gray-200 rounded-xl overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Usuário</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Acesso / Cargo</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {usuarios?.map((u) => (
                                            <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold uppercase">
                                                            {u.name.charAt(0)}
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{u.name}</div>
                                                            <div className="text-sm text-gray-500">{u.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {u.role === 'admin' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-red-100 text-red-800">Administrador</span>}
                                                    {u.role === 'gerente' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-100 text-blue-800">Gerente</span>}
                                                    {u.role === 'caixa' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-800">Caixa Operador</span>}
                                                    {u.role === 'garcom' && (
                                                        <div>
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-purple-100 text-purple-800">Garçom App</span>
                                                            <div className="text-[11px] text-gray-500 mt-1 font-medium">PIN: {u.codigo_garcom}</div>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {u.ativo ? (
                                                        <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600"><Check className="w-4 h-4"/> Ativo</span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-sm font-medium text-red-600"><X className="w-4 h-4"/> Inativo</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => setUsuarioModal({ open: true, edit: u, nome: u.name, email: u.email, password: '', role: u.role || 'admin', codigo_garcom: u.codigo_garcom || '', ativo: u.ativo !== false })}
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                            title="Editar"
                                                        >
                                                            <Edit2 className="w-5 h-5" />
                                                        </button>
                                                        {u.id !== auth.user?.id && (
                                                            <button
                                                                onClick={() => excluirUsuario(u.id)}
                                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                title="Excluir"
                                                            >
                                                                <Trash2 className="w-5 h-5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ABA BACKUP (Legado mantido simples) */}
                    {activeTab === 'backup' && (
                        <div className="p-6 md:p-8 space-y-8">
                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Database className="w-5 h-5 text-gray-400" /> Backup Automático
                                </h2>
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.backup_automatico ? 'bg-blue-600' : 'bg-gray-300'}`}>
                                            <input type="checkbox" className="sr-only" checked={formData.backup_automatico} onChange={(e) => setFormData({...formData, backup_automatico: e.target.checked})} />
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.backup_automatico ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </div>
                                        <span className="font-medium text-gray-900">Habilitar backup em nuvem agendado</span>
                                    </label>
                                    
                                    {formData.backup_automatico && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-gray-200">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Dias da semana (0=Dom a 6=Sáb)</label>
                                                <input type="text" value={formData.backup_dias} onChange={(e) => setFormData({...formData, backup_dias: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="Ex: 0,6" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Horário da Execução</label>
                                                <input type="time" value={formData.backup_hora} onChange={(e) => setFormData({...formData, backup_hora: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Download className="w-5 h-5 text-gray-400" /> Backup Manual
                                </h2>
                                <button onClick={gerarBackup} className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-sm">
                                    <Download className="w-5 h-5" /> Exportar Banco de Dados Agora (.sql)
                                </button>
                            </section>

                            <section>
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Printer className="w-5 h-5 text-gray-400" /> Impressão Legada
                                </h2>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vendor ID da Impressora USB (Windows)</label>
                                    <input type="text" value={formData.impressora_usb_vendor_id} onChange={(e) => setFormData({...formData, impressora_usb_vendor_id: e.target.value})} className="max-w-xs w-full rounded-lg border-gray-300 shadow-sm" placeholder="Ex: 04B8" />
                                </div>
                            </section>
                        </div>
                    )}
                </div>

                    {/* ABA FISCAL */}
                    {activeTab === 'fiscal' && (
                        <div className="p-6 md:p-8 space-y-8 bg-gray-50/50">

                            {/* Ambiente */}
                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5 text-gray-400" /> Ambiente de Emissão
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Configure se as notas serão emitidas em modo de testes ou em produção (real).</p>
                                <div className="flex gap-4">
                                    {[{v:'homologacao',l:'🧪 Homologação (Testes)',d:'Notas não têm valor fiscal.'},
                                      {v:'producao',l:'✅ Produção (Real)',d:'Notas com valor fiscal oficial.'}].map(opt => (
                                        <label key={opt.v} className={`flex-1 flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.fiscal_ambiente === opt.v ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                            <input type="radio" name="fiscal_ambiente" value={opt.v} checked={formData.fiscal_ambiente === opt.v} onChange={e => setFormData({...formData, fiscal_ambiente: e.target.value})} className="mt-1" />
                                            <div>
                                                <div className="font-semibold text-gray-900 text-sm">{opt.l}</div>
                                                <div className="text-xs text-gray-500 mt-0.5">{opt.d}</div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                                {formData.fiscal_ambiente === 'producao' && (
                                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-sm text-amber-800">
                                        <AlertTriangle className="w-4 h-4 shrink-0" />
                                        Ambiente de produção ativo. Notas emitidas terão validade fiscal perante a SEFAZ.
                                    </div>
                                )}
                            </section>

                            {/* Regime e Padrões */}
                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-gray-400" /> Dados Tributários
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Regime Tributário</label>
                                        <select value={formData.fiscal_regime_tributario} onChange={e => setFormData({...formData, fiscal_regime_tributario: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500">
                                            <option value="simples">Simples Nacional</option>
                                            <option value="presumido">Lucro Presumido</option>
                                            <option value="real">Lucro Real</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CFOP Padrão (Vendas)</label>
                                        <input type="text" value={formData.fiscal_cfop_padrao} onChange={e => setFormData({...formData, fiscal_cfop_padrao: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="5102" />
                                        <p className="text-xs text-gray-400 mt-1">5102 = Venda de mercadoria no estado</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">NCM Padrão (Alimentos)</label>
                                        <input type="text" value={formData.fiscal_ncm_padrao} onChange={e => setFormData({...formData, fiscal_ncm_padrao: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="2106.90.90" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CSOSN (Simples Nacional)</label>
                                        <select value={formData.fiscal_csosn} onChange={e => setFormData({...formData, fiscal_csosn: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm">
                                            <option value="102">102 – Tributada sem permissão de crédito</option>
                                            <option value="400">400 – Não tributada pelo SN</option>
                                            <option value="500">500 – ICMS cobrado por ST (padrão restaurante)</option>
                                            <option value="900">900 – Outros</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Série da NFC-e</label>
                                        <input type="text" value={formData.fiscal_serie} onChange={e => setFormData({...formData, fiscal_serie: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="1" />
                                    </div>
                                </div>
                            </section>

                            {/* CSC Token */}
                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5 text-gray-400" /> CSC – Código de Segurança do Contribuinte
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Obtido no portal da SEFAZ do seu estado. Obrigatório para emissão de NFC-e.</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CSC ID (idToken)</label>
                                        <input type="text" value={formData.fiscal_csc_id} onChange={e => setFormData({...formData, fiscal_csc_id: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="000001" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CSC Token</label>
                                        <input type="password" value={formData.fiscal_csc_token} onChange={e => setFormData({...formData, fiscal_csc_token: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="••••••••••••••••••••" />
                                    </div>
                                </div>
                            </section>

                            {/* Certificado Digital */}
                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5 text-gray-400" /> Certificado Digital A1
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Arquivo .pfx ou .p12 do certificado e-CNPJ ou e-CPF da empresa. Armazenado com segurança no servidor.</p>
                                {configs.fiscal_cert_nome && (
                                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
                                        <Check className="w-4 h-4 shrink-0" />
                                        Certificado atual: <strong>{configs.fiscal_cert_nome}</strong>
                                    </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Arquivo do Certificado (.pfx)</label>
                                        <input type="file" id="certInput" accept=".pfx,.p12" className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Senha do Certificado</label>
                                        <input type="password" id="certSenha" className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="••••••••" />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const f = document.getElementById('certInput').files[0];
                                        const s = document.getElementById('certSenha').value;
                                        if (!f || !s) { alert('Selecione o arquivo e informe a senha.'); return; }
                                        const fd = new FormData();
                                        fd.append('certificado', f);
                                        fd.append('certificado_senha', s);
                                        router.post(route('configuracoes.certificado'), fd, { forceFormData: true });
                                    }}
                                    className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                                >
                                    <ShieldCheck className="w-5 h-5" /> Enviar Certificado com Segurança
                                </button>
                            </section>
                        </div>
                    )}

                    {/* ABA FINANCEIRO */}
                    {activeTab === 'financeiro' && (
                        <div className="p-6 md:p-8 space-y-8 bg-gray-50/50">

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-gray-400" /> Taxa de Serviço e Couvert
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Taxa de Serviço (%)</label>
                                            <input type="number" min="0" max="100" value={formData.taxa_servico} onChange={e => setFormData({...formData, taxa_servico: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                        </div>
                                        <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.taxa_servico_ativa_padrao ? 'bg-blue-600' : 'bg-gray-300'}`} onClick={() => setFormData({...formData, taxa_servico_ativa_padrao: !formData.taxa_servico_ativa_padrao})}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${formData.taxa_servico_ativa_padrao ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900 text-sm">Ativada por padrão no PDV</div>
                                                <div className="text-xs text-gray-500">Se desmarcado, o caixa escolhe aplicar ou não a cada conta.</div>
                                            </div>
                                        </label>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Couvert Artístico (R$)</label>
                                            <input type="number" min="0" step="0.01" value={formData.couvert_valor} onChange={e => setFormData({...formData, couvert_valor: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="0,00" />
                                        </div>
                                        <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.couvert_ativo ? 'bg-blue-600' : 'bg-gray-300'}`} onClick={() => setFormData({...formData, couvert_ativo: !formData.couvert_ativo})}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${formData.couvert_ativo ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900 text-sm">Cobrar couvert por padrão</div>
                                                <div className="text-xs text-gray-500">Será adicionado automaticamente ao abrir mesa.</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <Zap className="w-5 h-5 text-gray-400" /> Gateway de Pagamento (PIX e Cartão Digital)
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Configure para receber pagamentos diretamente pelo cardápio digital (QR Code PIX automático).</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Chave PIX Manual</label>
                                        <select value={formData.gateway_pix_tipo} onChange={e => setFormData({...formData, gateway_pix_tipo: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm">
                                            <option value="">Não configurado</option>
                                            <option value="cpf">CPF</option>
                                            <option value="cnpj">CNPJ</option>
                                            <option value="email">E-mail</option>
                                            <option value="telefone">Telefone</option>
                                            <option value="aleatoria">Chave Aleatória</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Chave PIX</label>
                                        <input type="text" value={formData.gateway_pix_chave} onChange={e => setFormData({...formData, gateway_pix_chave: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="Sua chave PIX" />
                                    </div>
                                    <div className="md:col-span-2"><hr className="border-gray-100" /></div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Mercado Pago – Access Token</label>
                                        <input type="password" value={formData.gateway_mp_token} onChange={e => setFormData({...formData, gateway_mp_token: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="APP_USR-..." />
                                        <p className="text-xs text-gray-400 mt-1">Para PIX automático com QR Code no cardápio digital.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Mercado Pago – PIX User ID</label>
                                        <input type="text" value={formData.gateway_mp_pix_id} onChange={e => setFormData({...formData, gateway_mp_pix_id: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="Seu User ID do MP" />
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ABA INTEGRAÇÕES */}
                    {activeTab === 'integracoes' && (
                        <div className="p-6 md:p-8 space-y-8 bg-gray-50/50">

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">🛵 iFood</h2>
                                        <p className="text-sm text-gray-500 mt-1">Importa pedidos do iFood automaticamente para o KDS (Kitchen Display).</p>
                                    </div>
                                    <span className="px-2.5 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">Em breve</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-70 pointer-events-none">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Client ID</label>
                                        <input type="text" value={formData.integracao_ifood_client_id} onChange={e => setFormData({...formData, integracao_ifood_client_id: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="••••••••-••••-••••" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Client Secret</label>
                                        <input type="password" value={formData.integracao_ifood_client_secret} onChange={e => setFormData({...formData, integracao_ifood_client_secret: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="••••••••••••••••" />
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">💬 WhatsApp Bot</h2>
                                        <p className="text-sm text-gray-500 mt-1">Envie recibos e notificações automáticas pelo WhatsApp do cliente.</p>
                                    </div>
                                    <span className="px-2.5 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">Em breve</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-70 pointer-events-none">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Número do WhatsApp (com DDI)</label>
                                        <input type="text" value={formData.integracao_whatsapp_numero} onChange={e => setFormData({...formData, integracao_whatsapp_numero: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="+5511999999999" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Token da API WhatsApp</label>
                                        <input type="password" value={formData.integracao_whatsapp_token} onChange={e => setFormData({...formData, integracao_whatsapp_token: e.target.value})} className="w-full rounded-lg border-gray-300 shadow-sm font-mono" placeholder="••••••••••••••••" />
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ABA PERSONALIZAÇÃO */}
                    {activeTab === 'personalizacao' && (
                        <div className="p-6 md:p-8 space-y-8 bg-gray-50/50">

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <Palette className="w-5 h-5 text-gray-400" /> Identidade do Cardápio Digital
                                </h2>
                                <p className="text-sm text-gray-500 mb-6">Cores e mensagens que aparecem para seus clientes no cardápio online.</p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Cor Primária</label>
                                        <div className="flex items-center gap-3">
                                            <input type="color" value={formData.wl_cor_primaria} onChange={e => setFormData({...formData, wl_cor_primaria: e.target.value})} className="w-14 h-10 rounded-lg border border-gray-300 cursor-pointer p-1" />
                                            <span className="font-mono text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">{formData.wl_cor_primaria}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2">Botões, destaques e links.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Cor Secundária</label>
                                        <div className="flex items-center gap-3">
                                            <input type="color" value={formData.wl_cor_secundaria} onChange={e => setFormData({...formData, wl_cor_secundaria: e.target.value})} className="w-14 h-10 rounded-lg border border-gray-300 cursor-pointer p-1" />
                                            <span className="font-mono text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">{formData.wl_cor_secundaria}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2">Badges, gradientes e tags.</p>
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Pré-visualização</label>
                                        <div className="h-10 rounded-lg" style={{ background: `linear-gradient(135deg, ${formData.wl_cor_primaria}, ${formData.wl_cor_secundaria})` }} />
                                        <p className="text-xs text-gray-400 mt-2">Gradiente do cardápio digital.</p>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-gray-400" /> Mensagem do Cupom / Rodapé
                                </h2>
                                <p className="text-sm text-gray-500 mb-4">Esta mensagem aparecerá no final de cada comanda e recibo impresso.</p>
                                <textarea
                                    value={formData.wl_mensagem_cupom}
                                    onChange={e => setFormData({...formData, wl_mensagem_cupom: e.target.value})}
                                    rows={3}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Ex: Obrigado pela preferência! Siga-nos @restaurante"
                                />
                                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200 border-dashed">
                                    <div className="text-center text-xs text-gray-500 font-mono space-y-1">
                                        <div>────────────────────</div>
                                        <div className="text-gray-700">{formData.wl_mensagem_cupom || 'Mensagem aqui...'}</div>
                                        <div>────────────────────</div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                {/* MODAL USUARIO */}

                {usuarioModal.open && (
                    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                <h3 className="text-lg font-bold text-gray-900">{usuarioModal.edit ? 'Editar Acesso' : 'Adicionar Membro'}</h3>
                                <button onClick={() => setUsuarioModal({ ...usuarioModal, open: false })} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                                    <input type="text" value={usuarioModal.nome} onChange={(e) => setUsuarioModal({ ...usuarioModal, nome: e.target.value })} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    {errors?.nome && <p className="text-red-500 text-xs mt-1">{errors.nome}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">E-mail (Login)</label>
                                    <input type="email" value={usuarioModal.email} onChange={(e) => setUsuarioModal({ ...usuarioModal, email: e.target.value })} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    {errors?.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Senha {usuarioModal.edit && <span className="text-gray-400 font-normal">(deixe vazio para manter)</span>}</label>
                                    <input type="password" value={usuarioModal.password} onChange={(e) => setUsuarioModal({ ...usuarioModal, password: e.target.value })} className="w-full rounded-lg border-gray-300 shadow-sm" />
                                    {errors?.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Perfil de Acesso</label>
                                    <select value={usuarioModal.role} onChange={(e) => setUsuarioModal({ ...usuarioModal, role: e.target.value })} className="w-full rounded-lg border-gray-300 shadow-sm bg-gray-50">
                                        <option value="admin">Administrador (Total)</option>
                                        <option value="gerente">Gerente de Loja</option>
                                        <option value="caixa">Operador de Caixa</option>
                                        <option value="garcom">Garçom (App Mobile)</option>
                                    </select>
                                </div>
                                {usuarioModal.role === 'garcom' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">PIN do Garçom</label>
                                        <input type="text" value={usuarioModal.codigo_garcom} onChange={(e) => setUsuarioModal({ ...usuarioModal, codigo_garcom: e.target.value })} className="w-full rounded-lg border-gray-300 shadow-sm" placeholder="Ex: 1001" />
                                    </div>
                                )}
                                <div className="pt-2">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${usuarioModal.ativo ? 'bg-green-500' : 'bg-gray-300'}`}>
                                            <input type="checkbox" className="sr-only" checked={usuarioModal.ativo} onChange={(e) => setUsuarioModal({ ...usuarioModal, ativo: e.target.checked })} />
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${usuarioModal.ativo ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </div>
                                        <span className="font-medium text-gray-900">Usuário Ativo (Pode fazer login)</span>
                                    </label>
                                </div>
                            </div>
                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                                <button onClick={() => setUsuarioModal({ ...usuarioModal, open: false })} className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-xl transition-colors">Cancelar</button>
                                <button onClick={salvarUsuario} className="px-5 py-2.5 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-xl transition-colors shadow-sm">Confirmar</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}