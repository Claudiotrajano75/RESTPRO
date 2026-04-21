import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Save, DollarSign, Printer, Database, Users, Lock, Package, Plus, Trash2, Edit2, X, Download } from 'lucide-react';

export default function ConfiguracoesIndex({ auth, configs, usuarios }) {
    const { props } = usePage();
    const [activeTab, setActiveTab] = useState('geral');
    const [usuarioModal, setUsuarioModal] = useState({ open: false, edit: null, nome: '', email: '', password: '', is_garcom: false, ativo: true });
    const [formData, setFormData] = useState({
        restaurante_nome: configs.restaurante_nome || '',
        restaurante_cnpj: configs.restaurante_cnpj || '',
        restaurante_endereco: configs.restaurante_endereco || '',
        restaurante_telefone: configs.restaurante_telefone || '',
        taxa_servico: configs.taxa_servico || 10,
        impressora_usb_vendor_id: configs.impressora_usb_vendor_id || '',
        backup_automatico: configs.backup_automatico || false,
        backup_dias: configs.backup_dias || '0,6',
        backup_hora: configs.backup_hora || '02:00',
    });

    const tabs = [
        { id: 'geral', name: 'Geral', icon: Package },
        { id: 'backup', name: 'Backup', icon: Database },
        { id: 'usuarios', name: 'Usuários', icon: Users },
    ];

    const handleSalvar = () => {
        router.post(route('configuracoes.atualizar'), formData);
    };

    const gerarBackup = () => {
        router.post(route('configuracoes.backup'));
    };

    const criarUsuario = () => {
        setUsuarioModal({ open: true, edit: null, nome: '', email: '', password: '', is_garcom: false, ativo: true });
    };

    const salvarUsuario = () => {
        if (usuarioModal.edit) {
            router.put(route('configuracoes.usuarios.atualizar', usuarioModal.edit.id), {
                nome: usuarioModal.nome,
                email: usuarioModal.email,
                password: usuarioModal.password,
                is_garcom: usuarioModal.is_garcom,
                ativo: usuarioModal.ativo,
            }, {
                onSuccess: () => setUsuarioModal({ open: false, edit: null, nome: '', email: '', password: '', is_garcom: false, ativo: true })
            });
        } else {
            router.post(route('configuracoes.usuarios.criar'), {
                nome: usuarioModal.nome,
                email: usuarioModal.email,
                password: usuarioModal.password,
                is_garcom: usuarioModal.is_garcom,
                ativo: usuarioModal.ativo,
            }, {
                onSuccess: () => setUsuarioModal({ open: false, edit: null, nome: '', email: '', password: '', is_garcom: false, ativo: true })
            });
        }
    };

    const excluirUsuario = (id) => {
        if (confirm('Tem certeza que deseja excluir este usuário?')) {
            router.delete(route('configuracoes.usuarios.excluir', id));
        }
    };

    return (
        <DashboardLayout>
            <Head title="Configurações" />

            <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Configurações</h1>

                <div className="flex gap-4 mb-6 border-b">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                                    activeTab === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.name}
                            </button>
                        );
                    })}
                </div>

                {activeTab === 'geral' && (
                    <div className="bg-white rounded-lg shadow p-6 space-y-4">
                        <h2 className="text-lg font-semibold">Logo e Identidade</h2>
                        
                        <div className="flex items-start gap-6">
                            <div className="flex-shrink-0">
                                {configs.restaurante_logo ? (
                                    <img 
                                        src={configs.restaurante_logo} 
                                        alt="Logo" 
                                        className="w-32 h-32 object-contain border rounded-lg bg-gray-50"
                                    />
                                ) : (
                                    <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400">
                                        <span>Sem logo</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Logo</label>
                                <input
                                    type="file"
                                    id="logoInput"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files[0]) {
                                            const formData = new FormData();
                                            formData.append('logo', e.target.files[0]);
                                            router.post(route('configuracoes.logo'), formData, {
                                                forceFormData: true,
                                                onSuccess: () => router.reload({ only: ['configs'] }),
                                            });
                                        }
                                    }}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('logoInput').click()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Selecionar Imagem
                                </button>
                                <p className="text-xs text-gray-500 mt-1">PNG, JPG ou GIF. Máx 2MB.</p>
                            </div>
                        </div>

                        <hr className="my-4" />
                        
                        <h2 className="text-lg font-semibold">Dados do Restaurante</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                            <input
                                type="text"
                                value={formData.restaurante_nome}
                                onChange={(e) => setFormData({...formData, restaurante_nome: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ</label>
                            <input
                                type="text"
                                value={formData.restaurante_cnpj}
                                onChange={(e) => setFormData({...formData, restaurante_cnpj: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                            <input
                                type="text"
                                value={formData.restaurante_endereco}
                                onChange={(e) => setFormData({...formData, restaurante_endereco: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                            <input
                                type="text"
                                value={formData.restaurante_telefone}
                                onChange={(e) => setFormData({...formData, restaurante_telefone: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>

                        <hr className="my-4" />

                        <h2 className="text-lg font-semibold">Taxa de Serviço</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Percentual (%)</label>
                            <input
                                type="number"
                                value={formData.taxa_servico}
                                onChange={(e) => setFormData({...formData, taxa_servico: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                                min="0"
                                max="100"
                            />
                        </div>

                        <hr className="my-4" />

                        <h2 className="text-lg font-semibold">Impressão USB</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Vendor ID da Impressora</label>
                            <input
                                type="text"
                                value={formData.impressora_usb_vendor_id}
                                onChange={(e) => setFormData({...formData, impressora_usb_vendor_id: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="04B8 (Padrão Epson)"
                            />
                            <p className="text-xs text-gray-500 mt-1">Deixe em branco para detecting automático</p>
                        </div>

                        <button
                            onClick={handleSalvar}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Save className="w-4 h-4" />
                            Salvar Configurações
                        </button>
                    </div>
                )}

                {activeTab === 'backup' && (
                    <div className="bg-white rounded-lg shadow p-6 space-y-4">
                        <h2 className="text-lg font-semibold">Backup Automático</h2>
                        
                        <div className="flex items-center gap-4">
                            <input
                                type="checkbox"
                                id="backup_automatico"
                                checked={formData.backup_automatico}
                                onChange={(e) => setFormData({...formData, backup_automatico: e.target.checked})}
                                className="w-4 h-4"
                            />
                            <label htmlFor="backup_automatico">Habilitar backup automático</label>
                        </div>

                        {formData.backup_automatico && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Dias da semana (0=Domingo, 6=Sábado)</label>
                                    <input
                                        type="text"
                                        value={formData.backup_dias}
                                        onChange={(e) => setFormData({...formData, backup_dias: e.target.value})}
                                        className="w-full px-3 py-2 border rounded-lg"
                                        placeholder="0,6"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Ex: 0,6 = Domingo e Sábado</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Horário</label>
                                    <input
                                        type="time"
                                        value={formData.backup_hora}
                                        onChange={(e) => setFormData({...formData, backup_hora: e.target.value})}
                                        className="w-full px-3 py-2 border rounded-lg"
                                    />
                                </div>
                            </>
                        )}

                        <hr className="my-4" />

                        <h2 className="text-lg font-semibold">Backup Manual</h2>
                        <p className="text-gray-500 text-sm">Clique no botão abaixo para gerar um backup agora.</p>
                        <button
                            onClick={gerarBackup}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Download className="w-4 h-4" />
                            Gerar Backup (.sql)
                        </button>

                        <button
                            onClick={handleSalvar}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Save className="w-4 h-4" />
                            Salvar Configurações
                        </button>
                    </div>
                )}

                {activeTab === 'usuarios' && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold">Usuários do Sistema</h2>
                            <button
                                onClick={criarUsuario}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                <Plus className="w-4 h-4" />
                                Novo Usuário
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Nome</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Email</th>
<th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Tipo</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                                            <th className="px-4 py-2 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuarios?.map((u) => (
                                        <tr key={u.id}>
                                            <td className="px-4 py-2">{u.name}</td>
                                            <td className="px-4 py-2">{u.email}</td>
                                            <td className="px-4 py-2">
                                                {u.is_garcom ? (
                                                    <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">Garçom</span>
                                                ) : (
                                                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">Admin</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2">
                                                {u.ativo ? (
                                                    <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">Ativo</span>
                                                ) : (
                                                    <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded">Inativo</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <button
                                                    onClick={() => setUsuarioModal({ open: true, edit: u, nome: u.name, email: u.email, password: '', is_garcom: u.is_garcom, ativo: u.ativo !== false })}
                                                    className="text-blue-600 hover:text-blue-800 mr-2"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                {u.id !== auth.user?.id && (
                                                    <button
                                                        onClick={() => excluirUsuario(u.id)}
                                                        className="text-red-600 hover:text-red-800"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {usuarioModal.open && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-96">
                            <h3 className="text-lg font-semibold mb-4">
                                {usuarioModal.edit ? 'Editar' : 'Novo'} Usuário
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                                    <input
                                        type="text"
                                        value={usuarioModal.nome}
                                        onChange={(e) => setUsuarioModal({ ...usuarioModal, nome: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={usuarioModal.email}
                                        onChange={(e) => setUsuarioModal({ ...usuarioModal, email: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Senha {usuarioModal.edit && '(deixe em branco para manter)'}
                                    </label>
                                    <input
                                        type="password"
                                        value={usuarioModal.password}
                                        onChange={(e) => setUsuarioModal({ ...usuarioModal, password: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg"
                                        minLength="8"
                                    />
                                </div>
                                <div>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={usuarioModal.is_garcom}
                                            onChange={(e) => setUsuarioModal({ ...usuarioModal, is_garcom: e.target.checked })}
                                            className="w-4 h-4"
                                        />
                                        <span>É garçom</span>
                                    </label>
                                </div>
                                <div>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={usuarioModal.ativo}
                                            onChange={(e) => setUsuarioModal({ ...usuarioModal, ativo: e.target.checked })}
                                            className="w-4 h-4"
                                        />
                                        <span>Ativo</span>
                                    </label>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setUsuarioModal({ open: false, edit: null, nome: '', email: '', password: '', is_garcom: false, ativo: true })}
                                        className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={salvarUsuario}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg"
                                    >
                                        Salvar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}