# RestPro - Sistema de Restaurante

## Estado Atual do Projeto
**Data:** 08/04/2026
**Status:** Desenvolvimento ativo

---

## Funcionalidades Implementadas

### Core do Sistema
- Laravel 12 + React (Inertia.js)
- Banco de dados MySQL com UUID
- Autenticação de usuários
- PWA configurado (manifest.json + service worker)
- Timezone: America/Sao_Paulo
- Laravel Reverb para WebSockets
- Handler de erros customizado com mensagens em português

### PDV / Mesas
- CRUD completo de mesas
- Status: livre, ocupada, reservada
- Transferência de mesas
- Mesclar mesas
- Mover itens específicos entre mesas
- Fechamento de conta com modal elegante
- Alocação de garçom por mesa
- **Modal de confirmação de chegada** para mesas reservadas

### Cardápio
- CRUD de categorias e produtos
- Upload de imagens
- Campos: nome, descrição, preço, **custo**, categoria, setor
- **Setor de impressão** configurável por produto

### Pedidos
- Criação por mesa
- Adicionar/remover itens
- Cálculo automático de total
- Status: pendente, em_preparo, pronto, pago
- Comissões por garçom (5%)
- **Modificações de pedido** (ex: "sem cebola", "bem passado")
- **Modificações rápidas** pré-definidas
- **Campo de observação** por item
- **Edição de quantidade** com botões +/-

### KDS (Kitchen Display System)
- `/cozinha` - Painel cozinha
- `/bar` - Painel bar
- Tempo de preparo
- Status com cores e badge
- Som de notificação
- **Observações em destaque** para modificações

### Real-time (Laravel Reverb)
- WebSockets configurados
- Notificações sonoras

### App Garçom Mobile (`/app/garcom`)
- Login por código (1001, 1002, 1003, 1004)
- Seleção de mesas
- Carrinho de compras
- Bloqueio de segurança para outros garçons
- **Visualização de modificações** na lista

### Estoque Inteligente
- Ingredientes com controle de entrada/saída
- Ficha Técnica (produto → ingredientes → CMV)
- Movimentações com histórico
- Baixa automática ao fechar conta
- **Quantidade mínima** configurável
- **Alertas de estoque baixo** no dashboard

### Fechamento de Conta (Modal)
- Formas de pagamento: PIX, Crédito, Débito, Dinheiro
- Toggle para taxa de serviço (10%)
- Dividir conta por pessoas
- Cálculo de troco em tempo real
- Estoque atualizado automaticamente

### Impressão de Comandas
- **Cadastro de setores** (Cozinha, Bar, Pizzaria, etc.)
- **Setor de impressão** configurável por produto
- **Modal de impressão** no PDV
- Comandas agrupadas por setor
- Preview visual antes de imprimir
- Impressão individual ou em massa

### Relatórios Financeiros
- Faturamento total
- Taxa de serviço
- Pedidos e ticket médio
- Vendas por dia (gráfico com recharts)
- Formas de pagamento (gráfico)
- Produtos mais vendidos
- Comissão dos garçons (5%)
- Filtros: hoje, semana, mês, ano

### DRE (Demonstrativo do Resultado do Exercício)
- Receitas (faturamento bruto - taxas)
- Custos dos produtos (baseado em `cardapio_itens.custo`)
- Comissões
- Lucro bruto e líquido
- Gráfico comparativo por mês
- Dados anuais completos

### Sistema de Reservas
- Nome, telefone, email do cliente
- Data e hora da reserva
- Quantidade de pessoas
- Mesa atribuída (opcional)
- **Cliente vinculado** (opcional)
- Observações
- Status: pendente, confirmada, cancelada, concluída
- Lógica de reserva de mesa com timezone

### Clientes
- CRUD completo
- Nome, telefone, email
- Data de nascimento
- Observações
- Histórico de pedidos por cliente

---

## Novas Funcionalidades (08/04/2026)

### ✅ Modificações de Pedido
- Modal para adicionar item com observação
- Modificações rápidas: "Sem cebola", "Extra bacon", "Bem passado", etc.
- Campo livre para observações
- Edição de observação em itens existentes
- KDS mostra observações em destaque

### ✅ Alertas de Estoque
- Campo `quantidade_minima` nos ingredientes
- Badge "REPOR" pulsante para estoque baixo
- Alertas no dashboard
- Link direto para reposição

### ✅ Impressão de Comandas por Setor
- Cadastro de setores/impressoras
- Setor de impressão configurável por produto
- Modal de impressão no PDV
- Comandas separadas por setor
- Preview e impressão direta

---

## Próximas Funcionalidades

1. ⬜ Dashboard com gráficos em tempo real
2. ⬜ NFC-e - Nota fiscal (requer certificado digital)
3. ⬜ Aplicativo para clientes (reservas online)
4. ⬜ Balcão / Comanda rápida
5. ⬜ Integração com fornecedores
6. ⬜ Contas a pagar/receber

---

## Dados de Acesso

### Administrador
- Acesse: `/dashboard`
- Login via auth normal

### Garçons
- Acesse: `/app/garcom/login`
- Códigos: 1001, 1002, 1003, 1004

---

## Rotas Principais

| Rota | Descrição |
|------|-----------|
| `/dashboard` | Painel principal |
| `/mesas` | Gerenciar mesas |
| `/reservas` | Sistema de reservas |
| `/pedidos` | Ver pedidos |
| `/cadastros/produtos` | Produtos |
| `/cadastros/categorias` | Categorias |
| `/cadastros/setores` | Setores/Impressoras |
| `/cadastros/clientes` | Clientes |
| `/estoque` | Controle de estoque |
| `/ficha-tecnica` | Cálculo de CMV |
| `/movimentacoes` | Histórico de estoque |
| `/app/garcom/login` | App garçom |
| `/cozinha` | KDS cozinha |
| `/bar` | KDS bar |
| `/relatorios` | Relatórios financeiros |
| `/clientes` | Gerenciamento de clientes |
| `/dre` | DRE - Demonstrativo financeiro |

---

## Estrutura de Setores

Setores padrão cadastrados:
- **Cozinha** (Vermelho) - Comidas quentes
- **Bar** (Azul) - Bebidas
- **Pizzaria** (Amarelo) - Pizzas

Cada produto pode ter:
- **Setor**: Define para qual KDS vai
- **Setor de Impressão**: Define onde a comanda será impressa


<!-- grid do relatortio de vendas-->
Mesa: ta trazendo o nome do garçom
Garçom: ta trazendo o status
Status: ta trazendo o nome do garçom outra vez
depois tem uma coluna com um ifem -
Subtotal não ta trazendo nada
Taxa: ta trazendo subtotal
Total: ta trazendo a taxa
e o valor de total esta foram sem titulo


mysqldump -u root motel produtos > backup_produtos.sql