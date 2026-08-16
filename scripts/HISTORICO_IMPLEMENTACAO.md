# 📋 Histórico de Implementação — RestPro

> Documento vivo que registra todas as correções, melhorias e o plano de evolução do sistema.

---

## 🔧 Fase 1 — Correções Realizadas

### 1.1 Menu lateral — Ícone "Bebidas" não aparecia
**Problema:** O ícone `Wine` (🍷) não estava importado do `lucide-react` no `DashboardLayout.jsx`, causando `ReferenceError: Wine is not defined` e quebrando o menu.
**Solução:** Adicionado `Wine` ao import e incluído o ícone no submenu de Estoque > Bebidas.
**Arquivos alterados:** `resources/js/Layouts/DashboardLayout.jsx`

### 1.2 Estoque — Abas com race condition (mostravam zero)
**Problema:** Ao alternar entre abas "Insumos"/"Bebidas", o componente fazia requisição ao servidor via `router.visit()`, que retornava apenas itens filtrados. Ao mudar de aba, o `itens` ainda tinha dados da aba anterior, fazendo o filtro local retornar zero.
**Solução:** Controller agora retorna TODOS os itens (sem filtro server-side). Frontend faz filtragem 100% local via `setActiveTab()`, sem requisição ao servidor. Cards de estatísticas agora refletem a aba ativa.
**Arquivos alterados:**
- `app/Http/Controllers/Estoque/IngredientesController.php`
- `resources/js/Pages/Estoque/Index.jsx`

### 1.3 Importação de bebidas do cardápio para o estoque
**Problema:** A empresa Delicia.com tinha 300 produtos no cardápio mas apenas 1 bebida e 27 insumos no estoque.
**Solução:** Criado comando Artisan `php artisan estoque:importar-bebidas --empresa=3` que varre produtos da categoria "Bebidas" do cardápio, classifica em subcategorias (Cervejas, Refrigerantes, etc.) e cria itens de estoque. 83 bebidas importadas + 86 vinculações cardápio↔estoque.
**Arquivos criados:** `app/Console/Commands/ImportarBebidasCardapio.php`

### 1.4 Baixa de estoque não acontecia ao finalizar venda
**Problema:** O método `EstoqueService::baixarEstoque()` estava implementado mas NUNCA era chamado no fluxo de pagamento. Ao vender "Agua Mineral 500ml", o estoque não era debitado.
**Solução:** Adicionada chamada a `$this->estoqueService->baixarEstoque($pedido, auth()->id())` no `processarPagamento()` quando o pedido é fechado totalmente.
**Arquivos alterados:** `app/Http/Controllers/FechamentoController.php`

---

## 📊 Fase 2 — Análise do Sistema (Diagnóstico Completo)

### 2.1 Arquitetura
- **Backend:** Laravel 11 com PHP 8.x
- **Frontend:** React 18 + Inertia.js 2 + Tailwind CSS 3
- **Banco:** MySQL
- **Real-time:** Laravel Reverb + WebSockets
- **Multi-tenancy:** Trait `Tenantable` + Global Scope `EmpresaScope`
- **Autenticação:** Login web + App Garçom (código PIN)

### 2.2 Módulos existentes
| Módulo | Status |
|--------|--------|
| PDV (Mesa) | ✅ Completo |
| Balcão (Venda Rápida) | ✅ Completo |
| Cardápio Digital QR | ✅ Completo |
| App Garçom Mobile | ✅ Completo |
| Estoque (insumos/bebidas) | ✅ Completo |
| Ficha Técnica | ✅ Completo |
| Caixa | ✅ Completo |
| Financeiro (Contas/DRE) | ✅ Completo |
| Impressoras (por setor) | ✅ Completo |
| KDS (Cozinha/Bar) | ✅ Completo |
| Reservas | ✅ Completo |
| Clientes | ✅ Completo |
| Auditoria | ✅ Completo |
| Relatórios (vendas/produtos/garçons) | ✅ Completo |
| Assinaturas/Planos | ✅ Completo |
| Super Admin | ✅ Completo |
| Multi-idioma (pt_BR) | ✅ Parcial |
| **Testes automatizados** | ❌ Inexistente |
| **Cache de performance** | ❌ Não configurado |

---

## 🚀 Fase 3 — Plano de Melhorias (Implementação Sequencial)

### 3.1 🔴 Prioridade Máxima — Estabilidade

#### 3.1.1 Otimização de Performance (Inicialização)
**O que:** Adicionar comandos de otimização ao iniciar o servidor.
**Por que:** Laravel sem cache é 3-5x mais lento em produção.
**Arquivos:** `iniciar_restpro.bat`, `.env.production`
**Tarefas:**
- [x] Substituir `config:clear` + `cache:clear` por `optimize:clear` + `config:cache` + `event:cache`
  - ⚠️ `route:cache` não funciona com closures nas rotas (pulado intencionalmente)
- [x] Criar `.env.production` como template para deploy
- [x] Adicionar APP_KEY placeholder + comentários nas variáveis do Reverb
- [ ] Verificar se o ambiente de produção está detectado corretamente

#### 3.1.2 Base de Testes Automatizados ✅
**O que:** Criar testes feature para os módulos principais.
**Por que:** 0 testes = qualquer alteração pode quebrar o sistema sem aviso.
**Arquivos:** `tests/Feature/Estoque/EstoqueCrudTest.php`, `tests/Feature/Estoque/BaixaEstoqueTest.php`, `tests/Feature/Estoque/IsolamentoEstoqueTest.php`
**Tarefas:**
- [x] Teste: Estoque — criar item, dar entrada, dar saída (6 testes)
- [x] Teste: Baixa de estoque ao finalizar pedido (4 testes)
- [x] Teste: Multi-tenancy — empresa A não vê dados da empresa B (4 testes)
- [x] Factory `EstoqueItemFactory` para criação de itens nos testes
- [x] 14 testes, 0 falhas

#### 3.1.3 Cache de Consultas Frequentes ✅
**O que:** Cachear cardápio público.
**Por que:** Cardápio QR é público e consultado a cada scan — sem cache = consulta ao banco toda vez.
**Arquivos:** `app/Http/Controllers/CardapioQRController.php`, `app/Http/Controllers/CardapioItemController.php`, `app/Http/Controllers/CategoriaController.php`
**Tarefas:**
- [x] Cachear cardápio por empresa com `Cache::remember()` (TTL 5 min)
- [x] Invalidar cache ao criar/editar/excluir produto
- [x] Invalidar cache ao criar/editar/excluir categoria
- [x] Métodos estáticos `cacheKey()` e `forgetCache()` no CardapioQRController

---

### 3.2 🟡 Prioridade Média — UX e Profissionalismo ✅

#### 3.2.1 Loading Skeletons e Estados de Carregamento ✅
**O que:** Adicionar feedback visual durante carregamentos.
**Por que:** Telas sem feedback parecem travadas.
**Arquivos:**
- `resources/js/Components/Skeleton.jsx` (novo — 11 componentes)
- `resources/js/Layouts/DashboardLayout.jsx` (adicionado PageLoader)
- `resources/js/Pages/Caixa/Index.jsx` (spinner substituído por skeletons)
**Tarefas:**
- [x] Criar componente `Skeleton` reutilizável (base, text, card, table, stats, chart, badge, page)
- [x] Hook `usePageLoading` para detectar transições Inertia
- [x] `PageLoader` overlay global com spinner durante navegação
- [x] Substituir spinner manual no Caixa por SkeletonStatsGrid + SkeletonTable

**Correção — Incompatibilidade Inertia v2:**
- `router.off()` não existe no Inertia v2. `router.on()` retorna função de unsubscribe.
- Alterado cleanup no `usePageLoading` de `router.off()` para chamar a função retornada.

#### 3.2.2 ErrorBoundary Global ✅
**O que:** Capturar erros de renderização no React sem quebrar a página inteira.
**Por que:** Um erro em um componente não deve derrubar todo o dashboard.
**Arquivos:**
- `resources/js/Components/ErrorBoundary.jsx` (novo)
- `resources/js/app.jsx` (root-level ErrorBoundary)
- `resources/js/Layouts/DashboardLayout.jsx` (page-level ErrorBoundary)
- `resources/js/Layouts/AuthenticatedLayout.jsx` (page-level ErrorBoundary)
**Tarefas:**
- [x] Criar ErrorBoundary com fallback UI profissional (gradiente, ícone, mensagem, botões)
- [x] Anti-loop: se erro persistir após reset em 5s, força reload
- [x] Detalhes collapsible (stack trace + component stack)
- [x] Suporte a fallback customizado via props
- [x] Acessível: `role="alert"`

#### 3.2.3 Modal de Confirmação Customizado ✅
**O que:** Substituir `confirm()` nativo por modal estilizado.
**Por que:** `confirm()` é feio, bloqueante e inconsistentemente estilizado entre navegadores.
**Arquivos:**
- `resources/js/Components/ConfirmModal.jsx` (novo)
- `resources/js/app.jsx` (envolvido com ConfirmProvider)
- 14 páginas com `confirm()` substituído (Estoque, Categorias, Produtos, Clientes, Configurações, Impressão, Mesas, Reservas, Setores, Financeiro, SuperAdmin)
**Tarefas:**
- [x] Criar `ConfirmProvider` com context + `useConfirm` hook
- [x] Modal estilizado com 3 variantes: danger, warning, info
- [x] Promise-based API: `await confirm({ title, message, ... })`
- [x] Escape key via document.addEventListener (não depende de foco)
- [x] Backdrop click fecha modal
- [x] Body scroll lock enquanto modal aberto

#### 3.2.4 Sistema de Toast/Notificações ✅
**O que:** Feedback visual não-intrusivo para ações do usuário.
**Por que:** Atualmente usa `alert()` e `confirm()` — experiência pobre.
**Arquivos:**
- `resources/js/Components/Toast.jsx` (novo)
- `resources/js/app.jsx` (envolvido com ToastProvider)
- `resources/js/Layouts/DashboardLayout.jsx` (ToastContainer)
- `resources/js/Layouts/AuthenticatedLayout.jsx` (ToastContainer)
**Tarefas:**
- [x] Criar ToastProvider, useToast hook, ToastItem com progress bar animada
- [x] 4 tipos: success (verde), error (vermelho), warning (âmbar), info (azul)
- [x] Auto-dismiss com duração configurável (4s success, 8s error)
- [x] FlashMessageDetector: detecta flash messages do Inertia automaticamente
- [x] Animações de entrada (slide-in) e saída (slide-out + fade)
- [x] Acessível: role="alert", aria-live="polite"
- [x] Cleanup completo de timers e RAF

---

### 3.3 🟢 Prioridade Baixa — Funcionalidades Avançadas

#### 3.3.1 Notificações em Tempo Real (Reverb) ✅
**O que:** Notificar cozinha/bar quando novo pedido chegar.
**Por que:** Já tem Laravel Reverb configurado mas não está sendo usado para notificações em tempo real.
**Arquivos:** `app/Events/ItemProntoEvent.php` (novo), `routes/channels.php`, `resources/js/Pages/KDS/Cozinha.jsx`, `resources/js/Pages/KDS/Bar.jsx`, `resources/js/Pages/Garcom/Painel.jsx`, `resources/js/utils/realtime.js`, `app/Http/Controllers/KDSController.php`, `app/Http/Controllers/BalcaoController.php`
**Tarefas:**
- [x] Criar Event `ItemProntoEvent` para notificar garçom
- [x] Frontend KDS: badge persistente + flash overlay + som para novos pedidos
- [x] Frontend Garçom: badge persistente + flash overlay + som para itens prontos
- [x] BalcaoController agora dispara `PedidoItemAtualizadoEvent`
- [x] Filtro `data.acao === 'criado'` no KDS para evitar loop de notificação

#### 3.3.2 Comanda Digital com Acompanhamento ✅
**O que:** Cliente escaneia QR, vê status do pedido em tempo real.
**Por que:** Cardápio QR já existe, mas cliente não acompanha o andamento.
**Arquivos:**
- `app/Events/ItemStatusChangedEvent.php` (novo)
- `resources/js/Components/OrderTimeline.jsx` (novo)
- `resources/js/Pages/CardapioQR/Cardapio.jsx`
- `app/Http/Controllers/KDSController.php`
- `app/Http/Controllers/GarcomController.php`
- `app/Http/Controllers/CardapioQRController.php`
- `resources/js/utils/realtime.js`
**Tarefas:**
- [x] Canal público Echo `mesa.{codigo_qr}.status` para o cliente escutar sem autenticação
- [x] Evento `ItemStatusChangedEvent` — disparado a cada mudança de status (criado, em_preparo, pronto, servido)
- [x] Broadcast automático no KDSController (iniciar, marcar pronto)
- [x] Broadcast no GarcomController (marcar servido)
- [x] Broadcast no CardapioQRController (item criado)
- [x] Componente `OrderTimeline` com steps animados: 🟡 Recebido → 🔵 Preparando → 🟢 Pronto → ✅ Entregue
- [x] Flash notification (overlay animado) no evento
- [x] Som de notificação via Web Audio API quando item fica pronto
- [x] Atualização em tempo real dos itens no pedido sem refresh

#### 3.3.3 Backup Automático do Banco
**O que:** Agendar dump semanal do banco via Laravel Scheduler.
**Por que:** Backup manual é esquecível.
**Arquivos:** `app/Console/Kernel.php`, `routes/console.php`
**Tarefas:**
- [ ] Criar comando `backup:database`
- [ ] Configurar scheduler para executar semanalmente
- [ ] Manter últimos 5 backups e rotacionar

#### 3.3.4 Relatório Comparativo (Mês vs Mês)
**O que:** Gráficos comparando vendas, custos e lucro entre meses.
**Por que:** DRE já existe mas não tem comparação histórica visual.
**Arquivos:** `resources/js/Pages/Dre/`, `app/Http/Controllers/DreController.php`
**Tarefas:**
- [ ] Adicionar seção de comparação na página DRE
- [ ] Gráfico de barras lado a lado (mês atual vs anterior)
- [ ] Indicadores de variação percentual (↑/↓)

---

## 🗄️ 4.3 Seeders — Análise e Execução
**Contexto:** Banco foi restaurado (schema vazio). Todos os seeders foram analisados, organizados e executados.

**Estrutura dos Seeders:**

| Seeder | Função | Idempotente |
|--------|--------|:-----------:|
| `PlanoSeeder` | 4 planos: FREE, Básico, PRO, Enterprise | ✅ |
| `SuperAdminSeeder` | Super admin: trajano75@hotmail.com / 230310 | ✅ |
| `EmpresaBaseSeeder` | 3 empresas + admins + setores padrão | ✅ |
| `EmpresaDadosDemoSeeder` | Dados demo por empresa (requer EMPRESA_ID) | ✅ |
| `SetorSeeder` | Utilitário — garante setores em todas as empresas | ✅ |
| `EmpresaSeeder` | ⚠️ Depreciado — apenas exibe aviso | — |

**Dados inseridos:**
- 4 planos, 4 usuários, 3 empresas
- 6 setores (2/empresa), 18 categorias (6/empresa)
- 78 produtos cardápio (26/empresa)
- 30 mesas (10/empresa), 81 itens estoque (27/empresa)
- 27 contas a pagar (9/empresa)

**Credenciais:**
- Super Admin: `trajano75@hotmail.com` / `230310`
- Admin empresas: `admin@bomsabor.com`, `admin@delicia.com`, `admin@picanha.com` / senha `empresa123`

**Para popular nova empresa no futuro:**
```powershell
$env:EMPRESA_ID=18; php artisan db:seed --class=EmpresaDadosDemoSeeder
```

### 4.4 Bug Fix — Inertia v2: `v.off is not a function`
**Problema:** Todas as páginas quebravam com erro `v.off is not a function` capturado pelo ErrorBoundary.
**Causa:** `Skeleton.jsx` usava `router.off('start', callback)` para limpar event listeners — método removido no Inertia v2 (`@inertiajs/react@^2.0.0`).
**Solução:** No Inertia v2, `router.on()` retorna uma função de unsubscribe. Alterado cleanup para:
```js
const removeStart = router.on('start', start);
const removeFinish = router.on('finish', finish);
return () => { removeStart(); removeFinish(); };
```
**Arquivo:** `resources/js/Components/Skeleton.jsx`

### 4.5 Bug Fix — Coluna `cancelado_em` inexistente no banco
**Problema:** Erro `SQLSTATE[42S22]: Column not found: 1054 Unknown column 'cancelado_em'` ao tentar adicionar item no PDV. A query `WHERE cancelado_em IS NULL` falhava porque a coluna não existia.
**Causa:** As colunas `cancelado_em`, `motivo_cancelamento` e `cancelado_por` estavam no `$fillable` do model `PedidoItem` e eram usadas em 22+ referências no código (PDV, GarcomApp, Relatorios, ImpressaoService...) mas **nunca foram adicionadas em uma migration**. A migração `add_impresso_em_to_pedido_itens_table.php` já alertava com um comentário: *"cancelado_em nunca foi adicionado em uma migration"*.
**Solução:** Criada e executada migration `2026_06_14_224034_add_cancelado_em_to_pedido_itens_table.php` adicionando as 3 colunas:

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `cancelado_em` | `timestamp nullable` (after `pronto_em`) | Marca quando o item foi cancelado |
| `motivo_cancelamento` | `text nullable` (after `cancelado_em`) | Motivo do cancelamento |
| `cancelado_por` | `foreignId → users nullOnDelete` (after `motivo_cancelamento`) | Quem cancelou (FK para users.id — BIGINT, não UUID) |

**Down:** Remove FK primeiro, depois as colunas.
**Arquivo:** `database/migrations/2026_06_14_224034_add_cancelado_em_to_pedido_itens_table.php`
**Lição:** Sempre validar que colunas do model existem no banco antes de implantar.

---

## 📐 Fase 5 — Como Implementar

Cada melhoria segue este fluxo para não quebrar o que já funciona:

1. **Planejamento** — identificar arquivos a alterar e impacto
2. **Implementação isolada** — alterar apenas o necessário
3. **Review** — revisor verifica o código
4. **Build** — recompilar assets do frontend
5. **Validação** — verificar se nada quebrou
6. **Registro** — atualizar este documento

> ⚠️ Regra de ouro: nunca alterar mais de 3 arquivos por vez sem testar.

---

## 🎯 Análise de Profissionalização (15/06/2026)

### 🔴 Prioridade Alta — Impacto Imediato

| # | Melhoria | Esforço | Impacto |
|---|----------|:-------:|:-------:|
| 1 | **Dashboard com indicadores em tempo real** (WebSocket) | ⭐⭐ | 🔥🔥🔥🔥 | ✅ |
| 2 | **Notificações em tempo real via Reverb** (som + badge) | ⭐⭐ | 🔥🔥🔥🔥 | ✅ |
| 3 | **Divisão de Conta** por pessoa/item | ⭐⭐⭐ | 🔥🔥🔥🔥 |
| 4 | **Comanda Digital QR** — cliente vê status ao vivo | ⭐⭐⭐ | 🔥🔥🔥 | ✅ |

**1. Dashboard com Indicadores em Tempo Real** ✅
- Evento `DashboardUpdatedEvent` criado: broadcast no canal privado `empresa.{id}.dashboard`
- 8 indicadores em tempo real: Faturamento Hoje, Pedidos Hoje, Itens em Preparo, Mesas Ocupadas, Ticket Médio, Pedidos Abertos, Status do Caixa, Estoque Baixo
- Cards com animação de transição suave (easeOutCubic) e sparklines animados
- Atualização via WebSocket (Reverb) + fallback polling a cada 30s
- Eventos disparados de: PDV, Balcão, KDS (iniciar + pronto), Garçom (servir), Cardápio QR, Caixa (abrir/fechar/movimento)
- Canal privado com autorização multi-tenant

**2. Notificações em Tempo Real (Reverb)** ✅
- Evento `ItemProntoEvent` criado: notifica garçom via canal `empresa.{id}.garcom-alertas`
- Badge persistente no KDS (Cozinha/Bar) com contador de novos pedidos
- Badge persistente no Painel do Garçom com contador de itens prontos
- Som de notificação (Web Audio API) + overlay animado em todas as telas
- `PedidoItemAtualizadoEvent` agora disparado também do BalcãoController
- KDS filtra eventos: só notifica como NOVO quando `acao === 'criado'` (evita loop)
- Canais dedicados: KDS escuta KDS, Garçom escuta `garcom-alertas`

**3. Divisão de Conta**
- Cliente pode dividir igualmente ou por item consumido
- Fundamental para qualquer restaurante (Fase 4.3 do roadmap original)
- Impacto direto na satisfação do cliente

**4. Comanda Digital — Acompanhamento pelo QR** ✅
- Cliente escaneia o QR, faz o pedido e vê o status ao vivo
- Status: 🟡 Recebido → 🔵 Preparando → 🟢 Pronto → ✅ Entregue
- Atualização via WebSocket (Reverb) em tempo real
- Som de notificação quando item fica pronto
- Reduz ansiedade do cliente e volume de perguntas ao garçom

---

### 🟡 Prioridade Média — UX e Diferenciais Competitivos

| # | Melhoria | Esforço | Impacto |
|---|----------|:-------:|:-------:|
| 5 | **Temas Dark/Light e responsividade mobile** | ⭐ | 🔥🔥🔥 |
| 6 | **Exportação de relatórios PDF/Excel** | ⭐⭐ | 🔥🔥🔥 |
| 7 | **Histórico de Preços dos Produtos** | ⭐⭐ | 🔥🔥 |
| 8 | **Recibo/Comprovante de Pagamento** | ⭐⭐ | 🔥🔥 |

**5. Temas Dark/Light**
- Modo escuro para uso noturno (já tem classes `dark:` no Toast/Skeleton)
- Layout 100% responsivo para tablets e celulares

**6. Exportação de Relatórios (PDF/Excel)**
- Relatórios de vendas, DRE, estoque em PDF e Excel
- Clientes enviam para o contador sem precisar de print
- Bibliotecas sugeridas: `barryvdh/laravel-dompdf` + `maatwebsite/laravel-excel`

**7. Histórico de Preços**
- Manter preço anterior ao alterar
- Gráfico de evolução de preços
- Essencial para análise de margem

**8. Recibo/Comprovante de Pagamento**
- Gerar PDF ou impressão térmica do comprovante
- Com QR Code PIX, formas de pagamento, troco

---

### 🟢 Prioridade Baixa — Funcionalidades Avançadas

| # | Melhoria | Esforço | Impacto |
|---|----------|:-------:|:-------:|
| 9 | **NFC-e (Nota Fiscal Eletrônica)** | ⭐⭐⭐⭐⭐ | 🔥🔥🔥🔥🔥 |
| 10 | **Integração com iFood** | ⭐⭐⭐⭐ | 🔥🔥🔥🔥🔥 |
| 11 | **Backup Automático do Banco** | ⭐ | 🔥🔥 |
| 12 | **Aplicativo Cliente (Reservas + Cardápio)** | ⭐⭐⭐⭐ | 🔥🔥🔥 |

**9. NFC-e**
- Emissão de NFC-e para clientes
- Exige certificado digital + configuração fiscal
- Obrigatório para restaurantes formais

**10. Integração iFood**
- Receber pedidos do iFood diretamente no KDS
- Sincronizar cardápio automaticamente

**11. Backup Automático**
- Dump semanal automático no Storage
- Manter últimos 5 backups com rotação

**12. App Cliente**
- App PWA para o cliente final
- Fazer reservas, ver cardápio, histórico de pedidos
- Programa de fidelidade

---

### 🧹 Manutenção — Correções e Dívida Técnica

| # | Item |
|---|------|
| 13 | **Auditoria de colunas "fantasma"** — verificar se todas as colunas dos models existem no banco (cancelado_em era uma delas) |
| 14 | **TypeScript no Frontend** — migrar .jsx para .tsx gradualmente |
| 15 | **Testes no módulo Financeiro** — cobrir Caixa, Pagamentos, DRE |

---

## 💡 Recomendação — Ordem Sugerida de Implementação

1. Dashboard com indicadores em tempo real (melhor custo-benefício)
2. Notificações em tempo real (Reverb) — já configurado, falta conectar
3. Divisão de Conta — backlog do roadmap original
4. ~~Comanda Digital QR~~ — integração com Cardápio existente ✅
5. Temas Dark/Light — classes já espalhadas, falta finalizar

---

## 📋 Status Atual das Pendências (18/06/2026)

> Atualizado automaticamente com base nas correções realizadas e análise do sistema.

### 🔴 Bugs do ANALISE.MD

| # | Pendência | Severidade | Status |
|---|-----------|------------|:------:|
| 1 | **Relatório Vendas** — Colunas trocadas (Mesa mostra Garçom, etc.) | 🔴 Crítico | ✅ Corrigido |
| 2 | **User.php** — Falta import `BelongsTo` | 🔴 Crítico | ✅ Corrigido |
| 3 | **Rotas Garçons** — Hífen vs ponto (`/relatorios-garcons` vs ponto) | 🟡 Médio | ✅ Corrigido |
| 4 | **Pedido** — `empresa_id` ausente no `$fillable` | 🔴 Crítico | ✅ Corrigido |

### ⚠️ Code Smells — Melhorias Técnicas

| # | Pendência | Severidade | Status |
|---|-----------|------------|:------:|
| 5 | **Controllers gigantes** (Ex: EstoqueController faz tudo) | 🟡 Média | 🔴 Pendente |
| 6 | **Sem Policies/Autorização** | 🟡 Média | 🔴 Pendente |
| 7 | **Sem Form Requests** (validação nos controllers) | 🟢 Baixa | 🔴 Pendente |
| 8 | **Tratamento de erro genérico** (`catch(Exception $e)`) | 🟡 Média | 🔴 Pendente |
| 9 | **N+1 queries** em alguns controllers | 🔴 Alta | 🔴 Pendente |
| 10 | **url.startsWith('/relatorios')** afeta submenus | 🟢 Baixa | 🔴 Pendente |
| 11 | **Testes automatizados** | 🔴 Alta | ✅ Criados (32 testes) |
| 12 | **PWA sem cache strategy real** | 🟢 Baixa | 🔴 Pendente |
| 13 | **CardapioItem relaciona categoria por nome** (não por id) | 🟡 Média | 🔴 Pendente |
| 14 | **ROADMAP desatualizado** vs STATUS.md | 🟢 Baixa | 🔴 Pendente |

### 🆕 Melhorias Recentes Implementadas

| # | Melhoria | Status |
|---|----------|:------:|
| 15 | **Tela de Balcão** — Layout profissional completo (3 fases: pagamento, layout, detalhes) | ✅ Feito |
| 16 | **Impressão automática** ao adicionar item no PDV | ✅ Feito |
| 17 | **Seeders populados** para todas as 3 empresas (Bom Sabor, Delícia, Picanha e Cia) | ✅ Feito |
| 18 | **Relatório Vendas** — Subtotal ajustado para incluir desconto | ✅ Feito |

### 🔴 Funcionalidades Futuras (ANALISE.MD)

| # | Funcionalidade | Complexidade | Status |
|---|---------------|:------------:|:------:|
| 19 | **QR Code na Mesa** (autoatendimento cliente) | 🟡 Média | ✅ Feito |
| 20 | **Cardápio Digital / Digital Menu** | 🟢 Baixa | ✅ Feito |
| 21 | **PIX QR Dinâmico no fechamento** | 🟡 Média | 🔴 Pendente |
| 22 | **Programa de Fidelidade** (pontos/cashback) | 🟢 Baixa | 🔴 Pendente |
| 23 | **Relatórios avançados** (curva ABC, horário pico) | 🟡 Média | 🔴 Pendente |
| 24 | **Integração iFood** | 🟡 Média | 🔴 Pendente |
| 25 | **Notificações WhatsApp** | 🟢 Baixa | 🔴 Pendente |
| 26 | **Contas a Receber** (ContaPagar existe, mas ContaReceber não) | 🟡 Média | 🟡 Parcial |
| 27 | **NFC-e** (Nota Fiscal) | 🔴 Alta | 🔴 Pendente |
| 28 | **AI / Previsões de demanda** | 🔴 Alta | 🔴 Pendente |
| 29 | **Comanda Digital com Acompanhamento em Tempo Real** | ⭐⭐⭐ | ✅ Feito |

### 📊 Resumo Geral

| Categoria | Total | ✅ Feito | 🔴 Pendente | 🟡 Parcial |
|-----------|:-----:|:---------:|:------------:|:----------:|
| Bugs (ANALISE.MD) | 4 | **4 (100%)** | 0 | 0 |
| Code Smells (ANALISE.MD) | 10 | **1 (10%)** | 9 | 0 |
| Melhorias Recentes | 4 | **4 (100%)** | 0 | 0 |
| Funcionalidades Futuras | 10 | 0 | **9** | 1 |
| **Total Geral** | **28** | **9 (32%)** | **18 (64%)** | **1 (4%)** |

---

### 🎯 Próximos Passos Recomendados

#### Impacto Imediato (Menor esforço, maior retorno)

| # | Tarefa | Esforço | Retorno |
|---|--------|:-------:|:-------:|
| 1 | **Corrigir N+1 queries** nos controllers (PedidoController, RelatoriosController) | ⭐ | 🔥🔥🔥 |
| 2 | **Criar Policies** de autorização para models principais | ⭐⭐ | 🔥🔥🔥🔥 |
| 3 | **Refatorar controllers gigantes** em controllers menores | ⭐⭐⭐ | 🔥🔥🔥 |

#### Curto Prazo (Funcionalidades)

| # | Tarefa | Esforço | Retorno |
|---|--------|:-------:|:-------:|
| 4 | ~~Dashboard com indicadores em tempo real~~ | ⭐⭐ | 🔥🔥🔥🔥 | ✅ |
| 5 | ~~Notificações em tempo real via Reverb~~ | ⭐⭐ | 🔥🔥🔥🔥 | ✅ |
| 6 | **Divisão de Conta** por pessoa/item | ⭐⭐⭐ | 🔥🔥🔥🔥 |

---

## 📌 Legenda

| Símbolo | Significado |
|---------|-------------|
| ✅ | Completo |
| 🔄 | Em andamento |
| ⏳ | Aguardando |
| ❌ | Bloqueado |
| 🔴 | Prioridade máxima |
| 🟡 | Prioridade média |
| 🟢 | Prioridade baixa |
