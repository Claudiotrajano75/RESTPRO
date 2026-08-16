# 📋 PLANO DE IMPLEMENTAÇÃO - CARDÁPIO DIGITAL POR QR CODE

**Funcionalidade:** Cardápio Digital por QR Code para Clientes  
**Projeto:** RestPro  
**Data:** 26/04/2026  
**Status:** 📐 PLANEJAMENTO (não implementar ainda)

---

## 🎯 VISÃO GERAL

O cliente chega no restaurante, escaneia um **QR Code** na mesa com o celular, acessa o cardápio digital do restaurante, visualiza produtos com fotos e preços, e pode **fazer pedidos diretamente** pelo celular. O pedido cai no KDS (Cozinha/Bar) em tempo real via WebSockets, igual um pedido normal do garçom.

---

## 🏗️ ARQUITETURA TÉCNICA

### 1. FLUXO DE DADOS

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  CLIENTE CELULAR │────▶│  CARDÁPIO DIGITAL │────▶│  SEU SERVIDOR   │
│  (Escaneia QR)   │     │  (React Público)  │     │  (Laravel)      │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                                                           │
                                                           ▼
                                                  ┌─────────────────┐
                                                  │  KDS (Cozinha)  │
                                                  │  WebSocket      │
                                                  └─────────────────┘
```

### 2. ESTRUTURA DE ROTAS

```
/cardapio/{empresa:slug}           → Página pública do cardápio (não precisa login)
/cardapio/{empresa:slug}/{mesa}    → Cardápio vinculado a uma mesa específica
/api/cardapio/{empresa}/produtos   → API pública para listar produtos
/api/cardapio/pedido               → API para criar pedido pelo cliente
```

---

## 📁 ARQUIVOS QUE SERÃO CRIADOS/MODIFICADOS

### 🔧 BACKEND (Laravel)

#### 1. NOVO: `app/Models/Empresa.php` (modificar)
Adicionar campo `slug` para URL amigável:
```php
// Adicionar no $fillable:
'slug'  // exemplo: 'restaurante-bom-sabor'
```

#### 2. NOVO: `database/migrations/2026_04_26_000000_add_slug_to_empresas.php`
```php
Schema::table('empresas', function (Blueprint $table) {
    $table->string('slug')->unique()->after('nome');
});
```

#### 3. NOVO: `app/Http/Controllers/CardapioPublicoController.php`
Controller para servir o cardápio público (sem autenticação):
```php
class CardapioPublicoController extends Controller
{
    // Lista produtos ativos da empresa
    public function produtos(Empresa $empresa)
    
    // Cria um pedido vinculado a uma mesa
    public function criarPedido(Request $request, Empresa $empresa, Mesa $mesa)
}
```

#### 4. MODIFICAR: `routes/web.php`
Adicionar rotas públicas (SEM middleware auth):
```php
// Rotas PÚBLICAS - Cardápio Digital
Route::get('/cardapio/{empresa:slug}', [CardapioPublicoController::class, 'index'])
    ->name('cardapio.publico');
    
Route::get('/cardapio/{empresa:slug}/mesa/{mesa}', [CardapioPublicoController::class, 'indexComMesa'])
    ->name('cardapio.publico.mesa');

// API pública (sem auth)
Route::get('/api/cardapio/{empresa}/produtos', [CardapioPublicoController::class, 'produtos']);
Route::post('/api/cardapio/{empresa}/mesa/{mesa}/pedido', [CardapioPublicoController::class, 'criarPedido']);
```

#### 5. MODIFICAR: `app/Models/Pedido.php`
Adicionar campo para identificar origem do pedido:
```php
protected $fillable = [
    'mesa_id', 
    'garcom_id', 
    'status', 
    'total', 
    'taxa_servico', 
    'desconto',
    'origem'  // NOVO: 'garcom', 'cliente_qr', 'balcao', 'ifood'
];
```

#### 6. NOVO: Migration para campo `origem` em pedidos
```php
Schema::table('pedidos', function (Blueprint $table) {
    $table->string('origem')->default('garcom')->after('status');
});
```

---

### 🎨 FRONTEND (React + Inertia)

#### 1. NOVO: `resources/js/Pages/CardapioPublico/Index.jsx`
Página pública do cardápio digital. **NÃO usa DashboardLayout**, usa layout próprio limpo:

```jsx
// Características:
- Design mobile-first (cliente acessa pelo celular)
- Fotos dos produtos em grid
- Categorias em tabs ou accordion
- Botão "Adicionar ao Carrinho"
- Carrinho flutuante (bottom sheet)
- Botão "Enviar Pedido" → chama API
```

#### 2. NOVO: `resources/js/Pages/CardapioPublico/Components/CategoriaTabs.jsx`
Tabs horizontais para navegar entre categorias (Bebidas, Lanches, etc.)

#### 3. NOVO: `resources/js/Pages/CardapioPublico/Components/ProdutoCard.jsx`
Card do produto com foto, nome, descrição, preço, botão "+"

#### 4. NOVO: `resources/js/Pages/CardapioPublico/Components/CarrinhoSheet.jsx`
Bottom sheet do carrinho (estilo iFood) com:
- Lista de itens
- Botão +/- para quantidade
- Total
- Botão "Confirmar Pedido"

#### 5. NOVO: `resources/js/Pages/CardapioPublico/Components/PedidoSucesso.jsx`
Tela de confirmação após enviar pedido:
- "Pedido enviado para a cozinha!"
- Número do pedido
- Tempo estimado

---

### 📱 GERAÇÃO DO QR CODE

#### 1. NOVO: `app/Http/Controllers/QRCodeController.php` (ou adicionar em ConfigSystemController)
```php
public function gerarQRCode(Request $request, Mesa $mesa)
{
    $empresa = EmpresaHelper::getAll();
    $url = route('cardapio.publico.mesa', [
        'empresa' => $empresa['slug'], 
        'mesa' => $mesa->numero_mesa
    ]);
    
    // Gerar QR Code como imagem PNG
    $qrCode = QrCode::format('png')
        ->size(300)
        ->generate($url);
        
    return response($qrCode)->header('Content-Type', 'image/png');
}
```

#### 2. PACOTE NECESSÁRIO (composer)
```bash
composer require simplesoftwareio/simple-qrcode
```

#### 3. IMPRESSÃO DOS QR CODES
Na tela de mesas (`/mesas`), adicionar botão "📱 QR Code" em cada mesa:
- Abre modal com QR Code grande
- Opção "Imprimir" (layout A4 com 4 QR codes por folha)
- Texto abaixo: "Aponte a câmera do celular e faça seu pedido!"

---

## 🔄 FLUXO COMPLETO DE FUNCIONAMENTO

### CENÁRIO: Cliente chega e senta na Mesa 5

```
1. GARÇOM/MANAGER
   └── Acessa /mesas → clica "QR Code" na Mesa 5
   └── Imprime QR code e cola na mesa (ou plastifica)

2. CLIENTE
   └── Senta na Mesa 5
   └── Abre câmera do celular → escaneia QR
   └── Abre: https://seudominio.com/cardapio/restaurante-bom-sabor/mesa/5
   └── Visualiza cardápio com fotos e preços
   └── Adiciona itens ao carrinho
   └── Clica "Enviar Pedido"

3. SERVIDOR (Laravel)
   └── Recebe POST /api/cardapio/{empresa}/mesa/5/pedido
   └── Cria Pedido com origem = 'cliente_qr'
   └── Cria PedidoItems
   └── Dispara evento WebSocket: PedidoItemAtualizadoEvent
   └── Retorna { sucesso: true, pedido_id: "uuid", tempo_estimado: "25 min" }

4. KDS (Cozinha/Bar)
   └── Recebe evento WebSocket em tempo real
   └── Novo pedido aparece na tela com som!
   └── Mostra: "Mesa 5 - Origem: Cliente QR"

5. GARÇOM
   └── Quando item fica "pronto", leva para a mesa
   └── (ou cliente vai buscar no balcão, depende do restaurante)

6. CLIENTE
   └── Vê tela de confirmação: "Pedido #123 enviado!"
   └── Pode fazer mais pedidos (acumula no mesmo pedido)
```

---

## 🗄️ DADOS ENVIADOS NA API

### Request: POST `/api/cardapio/{empresa}/mesa/{mesa}/pedido`

```json
{
  "itens": [
    {
      "produto_id": "uuid-do-hamburguer",
      "quantidade": 2,
      "observacao": "Sem cebola",
      "modificacoes": ["sem_cebola"]
    },
    {
      "produto_id": "uuid-do-refrigerante",
      "quantidade": 1,
      "observacao": "Com gelo",
      "modificacoes": []
    }
  ]
}
```

### Response:
```json
{
  "sucesso": true,
  "pedido_id": "550e8400-e29b-41d4-a716-446655440000",
  "mesa": 5,
  "total": 89.90,
  "itens_count": 3,
  "tempo_estimado": "25 min",
  "mensagem": "Seu pedido foi enviado para a cozinha!"
}
```

---

## 🔐 SEGURANÇA E VALIDAÇÕES

1. **Rate Limiting:** Limitar a 5 pedidos/minuto por IP (evitar spam)
2. **Validar mesa:** Verificar se mesa existe e está "ocupada" ou "livre"
3. **Validar produtos:** Só aceitar produtos da empresa correta
4. **Preço no servidor:** NUNCA confiar no preço enviado pelo frontend. Buscar do banco.
5. **CSRF:** Como é API pública, usar token simples ou apenas rate limit

---

## 🎨 DESIGN SUGERIDO (UI/UX)

### Cores
- **Fundo:** Branco ou off-white (#FAFAFA)
- **Primária:** Mesma cor do restaurante (cobalt/cor da marca)
- **Cards:** Branco com sombra suave
- **Fotos:** 1:1 quadrado, border-radius 12px

### Layout Mobile
```
┌─────────────────────┐
│  🍔 Restaurante     │  ← Header fixo com logo/nome
├─────────────────────┤
│  [Todos][Bebidas]   │  ← Tabs horizontais scrolláveis
│  [Lanches][Sobrem]  │
├─────────────────────┤
│  ┌─────────────┐    │
│  │  [FOTO]     │    │  ← Grid 2 colunas
│  │  Hambúrguer │    │
│  │  R$ 29,90   │    │
│  │  [+]        │    │
│  └─────────────┘    │
│  ┌─────────────┐    │
│  │  [FOTO]     │    │
│  │  Refrigeran │    │
│  │  R$ 8,00    │    │
│  │  [+]        │    │
│  └─────────────┘    │
├─────────────────────┤
│  🛒 2 itens  R$37,90│  ← Bottom bar fixo (carrinho)
│  [Ver Carrinho]     │
└─────────────────────┘
```

---

## 📦 DEPENDÊNCIAS NECESSÁRIAS

### Composer (PHP)
```bash
composer require simplesoftwareio/simple-qrcode
```

### NPM (JS)
Nenhuma nova! Você já tem:
- ✅ React
- ✅ Tailwind CSS
- ✅ Axios (já vem com Laravel)
- ✅ Lucide React (ícones)

---

## ⚡ INTEGRAÇÃO COM SISTEMA EXISTENTE

### O que JÁ EXISTE e será REUTILIZADO:
| Componente | Status | Como Reutilizar |
|-----------|--------|-----------------|
| KDS (Cozinha/Bar) | ✅ Existe | Recebe pedido via WebSocket igual pedido do garçom |
| WebSockets/Reverb | ✅ Existe | Mesmo evento `PedidoItemAtualizadoEvent` |
| CardapioItem (Model) | ✅ Existe | API pública retorna produtos ativos |
| Mesa (Model) | ✅ Existe | Vincular pedido à mesa |
| Pedido/PedidoItem | ✅ Existe | Criar com `origem = 'cliente_qr'` |
| Estoque | ✅ Existe | Baixa automática ao fechar conta (já funciona) |
| Fechamento de Conta | ✅ Existe | Garçom/Cliente fecha pela mesma tela |

### O que PRECISA ser CRIADO:
- Cardápio público (página React sem login)
- API pública para produtos
- API pública para criar pedido
- Geração de QR Code
- Impressão de QR Code

---

## ⏱️ ESTIMATIVA DE TEMPO

| Etapa | Tempo Estimado |
|-------|---------------|
| Backend (rotas, controller, API) | 3-4 horas |
| Migration + Model adjustments | 1 hora |
| QR Code generation | 1 hora |
| Frontend (Cardápio público) | 6-8 horas |
| Integração WebSocket/KDS | 1 hora (já existe) |
| Testes e ajustes | 2-3 horas |
| **TOTAL** | **~14-18 horas** |

---

## 🚀 IMPLEMENTAÇÃO PASSO A PASSO (QUANDO FOR IMPLEMENTAR)

### Passo 1: Preparação do Backend
1. Criar migration `add_slug_to_empresas`
2. Criar migration `add_origem_to_pedidos`
3. Atualizar Model `Empresa` (add slug)
4. Atualizar Model `Pedido` (add origem)
5. Criar `CardapioPublicoController`
6. Adicionar rotas públicas em `web.php`

### Passo 2: API Pública
1. Método `produtos()` - lista produtos ativos da empresa
2. Método `criarPedido()` - cria pedido com validações
3. Testar API com Postman/Insomnia

### Passo 3: QR Code
1. Instalar pacote `simple-qrcode`
2. Criar endpoint para gerar QR Code PNG
3. Adicionar botão "QR Code" na tela de mesas

### Passo 4: Frontend do Cardápio
1. Criar página `CardapioPublico/Index.jsx`
2. Criar componentes (CategoriaTabs, ProdutoCard, CarrinhoSheet)
3. Implementar carrinho com Context API ou useState
4. Integrar chamada API para enviar pedido

### Passo 5: Integração KDS
1. Verificar se evento WebSocket chega no KDS
2. Adicionar badge "Cliente QR" nos itens do KDS
3. Testar fluxo completo

### Passo 6: Testes
1. Escanear QR code com celular
2. Fazer pedido pelo celular
3. Verificar se aparece no KDS
4. Verificar se garçom consegue fechar conta

---

## 💡 DIFERENCIAIS QUE PODEMOS INCLUIR

1. **"Chamar Garçom"** - Botão no cardápio para chamar atendimento
2. **"Pedir Conta"** - Cliente solicita a conta pelo celular
3. **Split de conta** - Cada cliente na mesa paga o que pediu
4. **Avaliação** - Após pagamento, cliente avalia o atendimento
5. **Histórico** - Cliente pode ver pedidos anteriores (com login opcional)

---

*Plano criado em 26/04/2026 - Aguardando aprovação para implementação*
