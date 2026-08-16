# 🏢 PLANO DE IMPLEMENTAÇÃO - MULTI-TENANT SAAS

**Funcionalidade:** Transformar RestPro em SaaS Multi-Tenant  
**Projeto:** RestPro  
**Data:** 26/04/2026  
**Status:** 📐 PLANEJAMENTO (não implementar ainda)

---

## 🎯 VISÃO GERAL

Transformar o RestPro de um sistema single-tenant (uma empresa por instalação) para um **SaaS Multi-Tenant**, onde uma única instância da aplicação serve múltiplos restaurantes (tenants), mantendo os dados isolados e seguros.

### O que é Multi-Tenant?
Um único servidor, uma única aplicação, múltiplos clientes (restaurantes). Cada restaurante vê apenas seus próprios dados, mas todos compartilham a mesma infraestrutura.

---

## 🏗️ ESTRATÉGIA DE ISOLAMENTO ESCOLHIDA

### ✅ Shared Database + `tenant_id` (Nível 1)

Após análise das 3 estratégias disponíveis, recomendamos **Shared Database + tenant_id** para o RestPro.

| Estratégia | Custo | Complexidade | Isolamento | Recomendado |
|-----------|-------|-------------|------------|-------------|
| **Shared DB + tenant_id** | ⭐ Baixo | ⭐ Baixa | 🟡 Médio | ✅ **SIM** |
| Schema per Tenant | 🔶 Médio | 🔶 Média | 🟢 Bom | ❌ Não |
| DB per Tenant | 🔴 Alto | 🔴 Alta | 🟢 Excelente | ❌ Não |

### Por que Shared Database + tenant_id?

1. **Custo-benefício:** Um único banco de dados MySQL serve todos os clientes
2. **Simplicidade:** Migrations, backups e manutenção são mais simples
3. **Escalabilidade inicial:** Suporta facilmente 1.000+ restaurantes
4. **Facilidade de desenvolvimento:** Laravel tem suporte nativo com Global Scopes
5. **Upgrade futuro:** Se necessário, migramos para DB per Tenant depois (enterprise)

---

## 📐 ARQUITETURA GERAL

```
┌─────────────────────────────────────────────────────────────────┐
│                     RESTPRO SAAS PLATFORM                        │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ SUPER ADMIN  │  │   TENANT 1   │  │     TENANT 2         │  │
│  │  (Você)      │  │ Restaurante  │  │  Restaurante B       │  │
│  │              │  │  Bom Sabor   │  │                      │  │
│  │ • Dashboard  │  │              │  │                      │  │
│  │ • Empresas   │  │ • Dashboard  │  │  • Dashboard         │  │
│  │ • Planos     │  │ • Mesas      │  │  • Mesas             │  │
│  │ • Pagamentos │  │ • Pedidos    │  │  • Pedidos           │  │
│  │ • Relatórios │  │ • Estoque    │  │  • Estoque           │  │
│  │ • Suporte    │  │ • Relatórios │  │  • Relatórios        │  │
│  │              │  │              │  │                      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    INFRAESTRUTURA COMPARTILHADA              │ │
│  │  • Servidor Laravel único                                  │ │
│  │  • Banco MySQL único (com tenant_id em cada tabela)        │ │
│  │  • Redis (cache/sessions)                                  │ │
│  │  • Queue Workers                                           │ │
│  │  • WebSockets (Reverb)                                     │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 👤 PERFIS DE USUÁRIO

### 1. Super Administrador (Você/Equipe RestPro)
- Acesso total à plataforma
- Gerencia empresas/tenants
- Configura planos e preços
- Visualiza relatórios globais
- Suporte técnico

### 2. Administrador da Empresa (Dono do Restaurante)
- Gerencia seu próprio restaurante
- Configura usuários/garçons
- Visualiza relatórios do seu restaurante
- Configura pagamentos

### 3. Gerente
- Acesso operacional
- Não pode alterar configurações financeiras

### 4. Garçom/Operador
- Acesso apenas ao app e PDV

---

## 🗄️ ESTRUTURA DE BANCO DE DADOS

### TABELAS GLOBAIS (Sem tenant_id)

Estas tabelas pertencem à plataforma, não a nenhum tenant específico:

| Tabela | Descrição |
|--------|-----------|
| `users` (super admin) | Usuários da plataforma RestPro (você) |
| `empresas` | Cadastro de tenants (restaurantes) |
| `planos` | Planos de assinatura (Básico, Pro, Enterprise) |
| `assinaturas` | Assinaturas ativas/inativas de cada empresa |
| `pagamentos` | Histórico de pagamentos/faturas |
| `configuracoes_global` | Configurações da plataforma |
| `logs_atividades` | Logs de atividades (audit trail) |
| `tickets_suporte` | Sistema de suporte |

### TABELAS POR TENANT (Com tenant_id)

Todas as tabelas atuais do RestPro ganham uma coluna `empresa_id`:

| Tabela | tenant_id | Descrição |
|--------|-----------|-----------|
| `users` (tenant) | ✅ | Usuários do restaurante (garçons, gerentes) |
| `mesas` | ✅ | Mesas do restaurante |
| `pedidos` | ✅ | Pedidos |
| `pedido_items` | ✅ | Itens dos pedidos |
| `cardapio_itens` | ✅ | Produtos do cardápio |
| `categorias` | ✅ | Categorias |
| `estoque_items` | ✅ | Ingredientes |
| `ficha_tecnicas` | ✅ | Fichas técnicas |
| `movimentacoes_estoque` | ✅ | Movimentações |
| `clientes` | ✅ | Clientes |
| `reservas` | ✅ | Reservas |
| `setors` | ✅ | Setores |
| `caixas` | ✅ | Caixas |
| `caixa_movimentos` | ✅ | Movimentos de caixa |
| `caixa_fechamentos` | ✅ | Fechamentos |
| `auditorias` | ✅ | Auditoria |
| `configuracoes` | ✅ | Configurações do restaurante |
| `pagamentos` (pedido) | ✅ | Pagamentos dos pedidos |

---

## 🔐 SEGURANÇA E ISOLAMENTO

### 1. Global Scope (Laravel)

```php
// app/Scopes/EmpresaScope.php
class EmpresaScope implements Scope
{
    public function apply(Builder $builder, Model $model)
    {
        if (auth()->check() && auth()->user()->empresa_id) {
            $builder->where('empresa_id', auth()->user()->empresa_id);
        }
    }
}
```

### 2. Aplicação Automática nos Models

```php
// Em todos os models tenant:
protected static function booted()
{
    static::addGlobalScope(new EmpresaScope);
    
    static::creating(function ($model) {
        if (auth()->check() && auth()->user()->empresa_id) {
            $model->empresa_id = auth()->user()->empresa_id;
        }
    });
}
```

### 3. Validação em TODOS os Controllers

```php
// Antes de qualquer operação:
if ($model->empresa_id !== auth()->user()->empresa_id) {
    abort(403, 'Acesso não autorizado.');
}
```

### 4. Middleware de Tenant

```php
// Verifica se empresa está ativa e pagamento em dia
class EnsureTenantActive
{
    public function handle($request, Closure $next)
    {
        $empresa = auth()->user()->empresa;
        
        if (!$empresa || !$empresa->ativa) {
            abort(403, 'Empresa inativa.');
        }
        
        if ($empresa->assinatura && $empresa->assinatura->vencida) {
            return redirect()->route('assinatura.renovar');
        }
        
        return $next($request);
    }
}
```

---

## 💰 PLANOS DE ASSINATURA

### Estrutura de Planos Sugerida

| Recurso | FREE | BÁSICO | PRO | ENTERPRISE |
|---------|------|--------|-----|------------|
| **Preço** | R$ 0 | R$ 99/mês | R$ 199/mês | R$ 499/mês |
| Mesas | 5 | 15 | 40 | Ilimitado |
| Usuários | 2 | 5 | 15 | Ilimitado |
| Produtos | 20 | 100 | 500 | Ilimitado |
| KDS | ❌ | ✅ | ✅ | ✅ |
| App Garçom | ❌ | ✅ | ✅ | ✅ |
| Estoque | ❌ | ✅ | ✅ | ✅ |
| Relatórios Básicos | ✅ | ✅ | ✅ | ✅ |
| Relatórios Avançados | ❌ | ❌ | ✅ | ✅ |
| QR Code Mesa | ❌ | ❌ | ✅ | ✅ |
| WhatsApp | ❌ | ❌ | ❌ | ✅ |
| iFood | ❌ | ❌ | ❌ | ✅ |
| API Acesso | ❌ | ❌ | ✅ | ✅ |
| Suporte | Email | Email | Chat | Dedicado |
| Backup | Diário | Diário | Horário | Tempo real |

### Tabela de Planos (Migration)

```php
Schema::create('planos', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('nome');                    // Básico, Pro, Enterprise
    $table->string('slug')->unique();
    $table->text('descricao')->nullable();
    $table->decimal('preco_mensal', 10, 2);
    $table->decimal('preco_anual', 10, 2);     // com desconto
    $table->integer('limite_mesas')->nullable();
    $table->integer('limite_usuarios')->nullable();
    $table->integer('limite_produtos')->nullable();
    $table->json('recursos');                   // ["kds", "app_garcom", "estoque"]
    $table->boolean('ativo')->default(true);
    $table->timestamps();
});
```

### Tabela de Assinaturas (Migration)

```php
Schema::create('assinaturas', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->foreignUuid('empresa_id')->constrained('empresas');
    $table->foreignUuid('plano_id')->constrained('planos');
    $table->string('status');                   // ativa, trial, cancelada, suspensa
    $table->timestamp('inicio');
    $table->timestamp('vencimento');
    $table->string('gateway');                  // stripe, mercadopago, pix
    $table->string('gateway_id')->nullable();   // ID externo
    $table->timestamp('cancelada_em')->nullable();
    $table->text('motivo_cancelamento')->nullable();
    $table->timestamps();
});
```

---

## 🎛️ PAINEL ADMINISTRATIVO (SUPER ADMIN)

### Dashboard Super Admin

```
┌─────────────────────────────────────────────────────────────┐
│  RESTPRO ADMIN                    Olá, Super Admin 👋       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  🏢 45   │ │ 💰 R$12k │ │ 👤 120   │ │ 📈 +15%  │      │
│  │ Empresas │ │Receita   │ │Usuários  │ │Cresc.    │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  ┌────────────────────┐    ┌──────────────────────────┐    │
│  │ Gráfico:           │    │ Empresas Recentes        │    │
│  │ Receita Mensal     │    │ • Restaurante Bom Sabor  │    │
│  │                    │    │ • Pizzaria Bella         │    │
│  │ [recharts]         │    │ • Bar do Zé              │    │
│  │                    │    │                          │    │
│  └────────────────────┘    └──────────────────────────┘    │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Status das Assinaturas                               │   │
│  │ ████████░░ Ativas: 35  │ ███░░░░░░░ Trial: 8        │   │
│  │ ██░░░░░░░░ Vencidas: 2 │ █░░░░░░░░░ Suspensas: 0    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Menu do Super Admin

| Menu | Submenus | Descrição |
|------|----------|-----------|
| 🏠 Dashboard | - | Visão geral da plataforma |
| 🏢 Empresas | • Listar<br>• Cadastrar<br>• Suspender | Gerenciar tenants |
| 💰 Planos | • Listar<br>• Criar<br>• Preços | Planos de assinatura |
| 💳 Pagamentos | • Faturas<br>• Recebimentos<br>• Reembolsos | Financeiro |
| 📊 Relatórios | • Receita<br>• Crescimento<br>• Churn | Analytics |
| 🎫 Suporte | • Tickets<br>• FAQ<br>• Chat | Atendimento |
| ⚙️ Configurações | • Geral<br>• Email<br>• Gateway | Plataforma |
| 📝 Logs | • Atividades<br>• Erros<br>• Acessos | Auditoria |

---

## 🖥️ PAINEL DA EMPRESA (TENANT)

### O que muda para o usuário do restaurante?

**ANTES (Single Tenant):**
- Login → Dashboard do restaurante
- Tudo é do restaurante, não precisa selecionar

**DEPOIS (Multi Tenant):**
- Login → Verifica empresa → Dashboard da empresa
- Todos os dados filtrados automaticamente
- URL pode ter subdomínio: `restaurante-bom-sabor.seudominio.com`

### Novas Telas para o Administrador do Restaurante

1. **Configurações da Empresa**
   - Nome, logo, endereço, telefone
   - CNPJ, IE (dados fiscais)
   - Configurações de impressão
   - Horário de funcionamento

2. **Usuários e Permissões**
   - Cadastrar usuários do restaurante
   - Definir papéis (admin, gerente, garçom)
   - Controle de acesso granular

3. **Assinatura e Pagamentos**
   - Plano atual e recursos utilizados
   - Upgrade/Downgrade de plano
   - Histórico de faturas
   - Pagamento com PIX, cartão, boleto

4. **Meu Restaurante**
   - Personalização de cores/tema
   - Configuração de taxa de serviço
   - Mensagens personalizadas

---

## 💳 SISTEMA DE PAGAMENTO

### Gateways Suportados

| Gateway | Tipo | Facilidade | Recomendado |
|---------|------|-----------|-------------|
| **Stripe** | Internacional | ⭐⭐⭐ | ✅ PIX + Cartão |
| **MercadoPago** | Brasil | ⭐⭐⭐ | ✅ PIX + Cartão + Boleto |
| **Pagar.me** | Brasil | ⭐⭐⭐ | ✅ Completo |
| **ASAAS** | Brasil | ⭐⭐⭐ | ✅ PIX + Boleto + Assinatura |

### Fluxo de Assinatura (PIX)

```
1. Cliente acessa "Assinatura"
2. Escolhe plano PRO (R$ 199/mês)
3. Clica "Assinar com PIX"
4. Sistema gera QR Code PIX via API
5. Cliente paga pelo celular
6. Webhook do gateway confirma pagamento
7. Sistema ativa assinatura
8. Cliente recebe email de confirmação
9. Dashboard liberado
```

### Webhooks (Receber Confirmação)

```php
// routes/web.php
Route::post('/webhook/mercadopago', [WebhookController::class, 'mercadoPago']);
Route::post('/webhook/stripe', [WebhookController::class, 'stripe']);
Route::post('/webhook/asaas', [WebhookController::class, 'asaas']);
```

---

## 📧 NOTIFICAÇÕES E EMAILS

### Emails Automáticos

| Evento | Destinatário | Conteúdo |
|--------|-------------|----------|
| Cadastro | Empresa | Bem-vindo ao RestPro + dados de acesso |
| Assinatura Ativa | Empresa | Confirmação de pagamento |
| Vencimento (7 dias) | Empresa | Alerta: fatura vence em 7 dias |
| Vencimento (1 dia) | Empresa | Urgente: fatura vence amanhã |
| Assinatura Suspensa | Empresa | Acesso suspenso - pagamento não identificado |
| Novo Ticket | Super Admin | Novo chamado de suporte |
| Backup Diário | Super Admin | Relatório de backup |
| Relatório Semanal | Empresa | Resumo de vendas do restaurante |

---

## 🛡️ SEGURANÇA ADICIONAL

### 1. SSL/TLS (HTTPS)
- Todos os tenants em HTTPS
- Certificado SSL gratuito (Let's Encrypt)

### 2. Rate Limiting por Tenant
```php
// Limitar requisições por empresa
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->empresa_id ?: $request->ip());
});
```

### 3. Backup e Disaster Recovery
- Backup diário automático do banco
- Retenção de 30 dias
- Restore por tenant (se necessário)

### 4. Audit Trail Completo
- Quem fez o quê, quando, de onde
- Logs imutáveis
- Alerta de atividades suspeitas

### 5. Two-Factor Authentication (2FA)
- Para Super Admin (obrigatório)
- Para Administradores de Empresa (opcional)

---

## 🚀 ESCALABILIDADE FUTURA

### Fase 1: MVP (0-50 empresas)
- Shared Database + tenant_id
- Um servidor
- Backup diário

### Fase 2: Crescimento (50-500 empresas)
- Redis para cache
- CDN para assets
- Read replicas do banco

### Fase 3: Escala (500-5.000 empresas)
- Load balancer
- Múltiplos servidores de aplicação
- Sharding de banco de dados
- Filas dedicadas por tenant tier

### Fase 4: Enterprise (5.000+)
- DB per Tenant para clientes Enterprise
- Workers dedicados
- Suporte 24/7
- SLAs garantidos

---

## 📁 ARQUIVOS QUE SERÃO CRIADOS/MODIFICADOS

### NOVOS ARQUIVOS

#### Backend (Laravel)
```
app/
├── Http/
│   ├── Controllers/
│   │   └── SuperAdmin/
│   │       ├── DashboardController.php
│   │       ├── EmpresaController.php
│   │       ├── PlanoController.php
│   │       ├── AssinaturaController.php
│   │       ├── PagamentoController.php
│   │       ├── SuporteController.php
│   │       └── ConfiguracaoController.php
│   │
│   ├── Controllers/
│   │   └── Tenant/
│   │       └── AssinaturaController.php
│   │
│   ├── Middleware/
│   │   ├── EnsureTenantActive.php
│   │   ├── EnsureSuperAdmin.php
│   │   └── CheckSubscriptionLimits.php
│   │
│   └── Requests/
│       ├── EmpresaStoreRequest.php
│       ├── PlanoStoreRequest.php
│       └── AssinaturaStoreRequest.php
│
├── Models/
│   ├── Plano.php
│   ├── Assinatura.php
│   └── Pagamento.php
│
├── Scopes/
│   └── EmpresaScope.php
│
├── Services/
│   ├── TenantService.php
│   ├── PagamentoService.php
│   ├── MercadoPagoService.php
│   └── StripeService.php
│
├── Policies/
│   ├── EmpresaPolicy.php
│   └── PlanoPolicy.php
│
└── Notifications/
    ├── AssinaturaAtivada.php
    ├── AssinaturaVencendo.php
    └── AssinaturaSuspensa.php

database/migrations/
├── 2026_04_26_000001_create_planos_table.php
├── 2026_04_26_000002_create_assinaturas_table.php
├── 2026_04_26_000003_add_empresa_id_to_all_tables.php
├── 2026_04_26_000004_add_role_to_users.php
├── 2026_04_26_000005_create_pagamentos_table.php
└── 2026_04_26_000006_create_tickets_suporte_table.php

routes/
├── web.php (modificar - adicionar rotas super admin)
└── admin.php (novo - rotas do painel admin)
```

#### Frontend (React)
```
resources/js/
├── Pages/
│   └── SuperAdmin/
│       ├── Dashboard.jsx
│       ├── Empresas/
│       │   ├── Index.jsx
│       │   ├── Create.jsx
│       │   └── Edit.jsx
│       ├── Planos/
│       │   ├── Index.jsx
│       │   └── Create.jsx
│       ├── Assinaturas/
│       │   └── Index.jsx
│       ├── Pagamentos/
│       │   └── Index.jsx
│       ├── Suporte/
│       │   └── Index.jsx
│       └── Configuracoes/
│           └── Index.jsx
│
│   └── Tenant/
│       └── Assinatura/
│           ├── Index.jsx
│           └── Checkout.jsx
│
├── Layouts/
│   └── SuperAdminLayout.jsx
│
└── Components/
    └── SuperAdmin/
        ├── StatsCard.jsx
        ├── EmpresaTable.jsx
        ├── PlanoCard.jsx
        ├── PagamentoTable.jsx
        └── SidebarAdmin.jsx
```

### ARQUIVOS MODIFICADOS

```
app/Models/
├── User.php                # Adicionar role, empresa_id
├── Pedido.php              # Adicionar empresa_id
├── Mesa.php                # Adicionar empresa_id
├── CardapioItem.php        # Adicionar empresa_id
├── EstoqueItem.php         # Adicionar empresa_id
├── Cliente.php             # Adicionar empresa_id
├── Reserva.php             # Adicionar empresa_id
├── Categoria.php           # Adicionar empresa_id
├── Setor.php               # Adicionar empresa_id
├── Caixa.php               # Adicionar empresa_id
├── Auditoria.php           # Adicionar empresa_id
└── Configuracao.php        # Adicionar empresa_id

app/Http/Controllers/
├── DashboardController.php     # Filtrar por empresa
├── MesaController.php          # Adicionar scope
├── PedidoController.php        # Adicionar scope
├── EstoqueController.php       # Adicionar scope
└── [Todos os Controllers]      # Adicionar verificação de tenant

resources/js/Layouts/
└── DashboardLayout.jsx         # Verificar assinatura ativa

resources/js/Pages/
└── Dashboard.jsx               # Mostrar limite do plano
```

---

## ⏱️ ESTIMATIVA DE TEMPO

| Etapa | Tempo Estimado |
|-------|---------------|
| Migrations + Models | 4-5 horas |
| Global Scopes + Middleware | 2-3 horas |
| Super Admin Controllers | 6-8 horas |
| Super Admin Frontend | 8-10 horas |
| Tenant Controllers (ajustes) | 4-5 horas |
| Sistema de Planos | 3-4 horas |
| Gateway de Pagamento | 4-6 horas |
| Webhooks | 2-3 horas |
| Emails/Notificações | 2-3 horas |
| Testes e Ajustes | 4-6 horas |
| **TOTAL** | **~40-55 horas** |

---

## 🎯 IMPLEMENTAÇÃO PASSO A PASSO (QUANDO FOR IMPLEMENTAR)

### FASE 1: Fundação (1-2 dias)
1. Criar migrations (planos, assinaturas, pagamentos)
2. Adicionar `empresa_id` em TODAS as tabelas tenant
3. Criar `EmpresaScope` e aplicar nos models
4. Criar middlewares (EnsureTenantActive, EnsureSuperAdmin)
5. Atualizar Model User (role, empresa_id)

### FASE 2: Super Admin (2-3 dias)
6. Criar layout SuperAdminLayout
7. Criar Dashboard do Super Admin
8. Criar CRUD de Empresas
9. Criar CRUD de Planos
10. Criar visualização de Assinaturas
11. Criar visualização de Pagamentos

### FASE 3: Sistema de Pagamentos (2-3 dias)
12. Configurar gateway (MercadoPago/Stripe)
13. Criar fluxo de checkout
14. Configurar webhooks
15. Criar tela de assinatura para tenant
16. Testar fluxo completo de pagamento

### FASE 4: Ajustes Tenant (1-2 dias)
17. Atualizar todos os controllers para filtrar por empresa
18. Adicionar verificação de limites do plano
19. Criar tela de configurações da empresa
20. Atualizar Dashboard com info do plano

### FASE 5: Segurança e Polimento (1 dia)
21. Implementar rate limiting
22. Configurar emails automáticos
23. Testar isolamento de dados entre empresas
24. Revisar permissões
25. Documentar

---

## 💡 DIFERENCIAIS COMPETITIVOS

1. **Onboarding Automatizado**
   - Empresa se cadastra → trial de 14 dias → configura restaurante → pronto

2. **White Label**
   - Cada restaurante pode ter sua própria URL personalizada
   - Logo e cores personalizadas

3. **API Pública**
   - Empresas Enterprise podem integrar com seus próprios sistemas

4. **Marketplace de Integrações**
   - iFood, Rappi, UberEats, WhatsApp Business

5. **App Nativo (Futuro)**
   - Flutter/React Native com branding do restaurante

---

## 📊 COMPARATIVO COM CONCORRENTES SAAS

| Funcionalidade | RestPro (Futuro) | iFood POS | Saipos | Omie |
|---|---|---|---|---|
| Multi-Tenant SaaS | ✅ | ✅ | ✅ | ✅ |
| Planos Flexíveis | ✅ | ❌ (único) | ✅ | ✅ |
| White Label | ✅ | ❌ | ❌ | ❌ |
| API Pública | ✅ | ✅ | ✅ | ✅ |
| Onboarding Auto | ✅ | ❌ | ❌ | ❌ |
| Suporte Granular | ✅ | ❌ | ⚠️ | ⚠️ |
| iFood Integrado | ✅ | ✅ | ✅ | ❌ |
| Estoque + CMV | ✅ | ⚠️ | ✅ | ✅ |
| QR Code Mesa | ✅ | ✅ | ✅ | ❌ |
| Preço Competitivo | ✅ | ✅ | ❌ (caro) | ❌ (caro) |

**Oportunidade:** Poucos concorrentes oferecem White Label e Onboarding Automatizado com preço competitivo.

---

## 🎁 BÔNUS: FUNCIONALIDADES EXTRAS DO PAINEL SUPER ADMIN

### 1. Marketing e Comunicação
- Envio de email marketing para todas as empresas
- Notificações push de novidades
- Blog/Newsletter integrado

### 2. Analytics Avançado
- Mapa de calor de uso
- Features mais utilizadas
- Churn rate por plano
- LTV (Lifetime Value) por cliente

### 3. Sistema de Afiliados
- Indique um amigo → ganhe desconto
- Rastreamento de comissões

### 4. Feedback e NPS
- Pesquisa de satisfação automática
- NPS por empresa
- Alerta de insatisfação

### 5. Documentação e Ajuda
- Base de conhecimento
- Tutoriais em vídeo
- Chatbot de suporte

---

*Plano criado em 26/04/2026 - Aguardando aprovação para implementação*
