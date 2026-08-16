# 🚀 Roadmap RestPro - Sistema de Gestão de Restaurante

## Sequência de Desenvolvimento Passo a Passo

---

## FASE 1: FUNDO DO SISTEMA (Base)
**Objetivo:** Ter a estrutura mínima funcionando

### 1.1 Estrutura de Dados
- [x] ~~Migrations de mesas, pedidos, itens~~
- [x] ~~Models com relacionamentos~~
- [x] ~~Seeders com dados de exemplo~~

### 1.2 Autenticação
- [x] ~~Login/Logout~~
- [x] ~~Proteção de rotas~~

### 1.3 Cadastros Básicos
- [x] ~~Cadastro de Produtos (CRUD)~~
- [x] ~~Cadastro de Categorias (CRUD)~~
- [x] ~~Cadastro de Mesas (CRUD)~~
- [x] ~~Upload de imagens~~

---

## FASE 2: OPERACIONAL (PDV + Mesas)
**Objetivo:** Sistema básico de vendas funcionando

### 2.1 Mapa de Mesas
- [x] ~~Visualização de mesas (livre/ocupada/reservada)~~
- [x] ~~Modal de criar/editar mesa~~
- [x] ~~Confirmar abertura de mesa~~

### 2.2 PDV (Ponto de Venda)
- [x] ~~Interface de vendas~~
- [x] ~~Adicionar/remover itens~~
- [x] ~~Calcular total~~
- [x] ~~Taxa de serviço 10%~~
- [x] ~~Fechar conta~~
- [x] ~~Atalhos de teclado (F2)~~

### 2.3 Gestão de Pedidos
- [x] ~~Listar pedidos~~
- [x] ~~Visualizar itens do pedido~~

---

## FASE 3: KDS (Cozinha + Bar)
**Objetivo:** Eliminar uso de papel na cozinha

### 3.1 KDS Cozinha
- [x] ~~Tela de pedidos pendentes~~
- [x] ~~Status: Pendente → Em Preparo → Pronto~~
- [x] ~~Timer de tempo~~
- [x] ~~Indicador de urgência (cores)~~
- [x] ~~Atualização em tempo real (WebSockets)~~

### 3.2 KDS Bar
- [x] ~~Mesma estrutura da cozinha~~
- [x] ~~Separado para bebidas~~

### 3.3 KDS Tempo Real
- [x] ~~Instalar Laravel Reverb (WebSockets)~~
- [x] ~~Criar evento `PedidoItemAtualizadoEvent`~~
- [x] ~~Integrar com frontend (Echo)~~
- [x] ~~Adicionar som/notification ao chegar pedido~~

---

## FASE 4: ATENDIMENTO (Painéis)
**Objetivo:** Integrar garçom no fluxo

### 4.1 Painel do Garçom
- [x] ~~Visualizar mesas ocupadas~~
- [x] ~~Ver itens prontos para servir~~
- [x] ~~Marcar item como servido~~
- [x] ~~Atualização em tempo real (WebSockets)~~

### 4.2 App Garçom (Mobile)
- [x] ~~Tela otimizada para celular~~
- [x] ~~Selecionar mesa~~
- [x] ~~Adicionar produtos~~
- [x] ~~Enviar para cozinha~~
- [x] ~~Verificar se produto está pronto~~

### 4.3 Divisão de Conta
- [ ] Dividir conta por pessoa
- [ ] Dividir por item
- [ ] Múltiplas formas de pagamento

---

## FASE 5: ESTOQUE INTELIGENTE
**Objetivo:** Controle real de ingredientes

### 5.1 Cadastro de Ingredientes
- [x] ~~Tabela `estoque_itens`~~
- [x] ~~CRUD de ingredientes~~
- [x] ~~Unidade de medida (kg, g, ml, L, un)~~
- [x] ~~Custo unitário~~

### 5.2 Ficha Técnica
- [x] ~~Tabela `ficha_tecnicas`~~
- [x] ~~Relacionar produto → ingredientes~~
- [x] ~~Definir quantidade por produto~~
- [x] ~~Calcular custo (CMV)~~

### 5.3 Movimentações
- [x] ~~Tabela `movimentacoes_estoque`~~
- [x] ~~Entrada manual (compra)~~
- [x] ~~Baixa manual~~
- [ ] Baixa automática ao vender (integração com PDV)
- [x] ~~Alerta de estoque baixo~~
- [x] ~~Relatório de entradas/saídas~~

---

## FASE 6: FINANCEIRO
**Objetivo:** Controle de caixa e relatórios

### 6.1 Abertura/Fechamento de Caixa
- [ ] Tabela `caixas`
- [ ] Registrar abertura (usuário, valor inicial)
- [ ] Registrar fechamento (total, diferença)
- [ ] Sangrias

### 6.2 Formas de Pagamento
- [ ] Tabela `pagamentos`
- [ ] Dinheiro
- [ ] PIX
- [ ] Cartão Débito
- [ ] Cartão Crédito

### 6.3 Relatórios
- [ ] Faturamento do dia
- [ ] Faturamento por período
- [ ] Gráficos (pizza, barra)
- [ ] Exportar PDF/Excel

---

## FASE 7: FISCAL (NFC-e)
**Objetivo:** Emissão de notas fiscais eletrônicas

### 7.1 Dados Fiscais
- [ ] Ajustar produtos (NCM, CFOP, CEST, CST)
- [ ] Tabela `configuracoes_fiscais` (CNPJ, IE, CSC)
- [ ] Cadastro de empresa

### 7.2 Motor NFC-e
- [ ] Instalar `nfephp-org/sped-nfe`
- [ ] Classe `NfceService`
- [ ] Montar XML
- [ ] Assinar com certificado
- [ ] Enviar para SEFAZ

### 7.3 Retorno SEFAZ
- [ ] Tratar retorno (Autorizado/Rejeitado)
- [ ] Salvar XML final
- [ ] Gerar QR Code
- [ ] Gerar DANFE (PDF)

### 7.4 Frontend Fiscal
- [ ] Botão "Emitir NFC-e"
- [ ] Modal de processamento
- [ ] Exibir DANFE
- [ ] Impressão térmica

---

## FASE 8: EXTRAS
**Objetivo:** Melhorias finais

### 8.1 Relatórios Avançados
- [ ] DRE (Demonstração do Resultado)
- [ ] Produtos mais vendidos
- [ ]ticket médio

### 8.2 Integrações
- [ ] iFood (futuro)
- [ ] Delivery (futuro)

### 8.3 PWA
- [ ] Service Worker
- [ ] Ícones installáveis
- [ ] Offline básico

---

## ORDEM DE PRIORIDADE SUGERIDA

```
1. FASE 1 - FUNDO        ✅ Feito
2. FASE 2 - OPERACIONAL  ✅ Feito  
3. FASE 3 - KDS          ✅ Feito
4. FASE 4 - ATENDIMENTO  ✅ Feito
5. FASE 5 - ESTOQUE      ✅ Feito
6. FASE 6 - FINANCEIRO   ❌ Não feito
7. FASE 7 - FISCAL       ❌ Não feito
8. FASE 8 - EXTRAS       ❌ Não feito
```

---

## PRÓXIMO PASSO SUGERIDO

### 🎯 Começar pela FASE 6 (Financeiro) ou FASE 7 (Fiscal)

**Opções:**
1. **FASE 6 - Financeiro**: Cadastro de usuários, relatórios de vendas
2. **FASE 7 - Fiscal**: Integração NFC-e (requer certificado digital)

**Melhorias pendentes no estoque:**
- Baixa automática ao vender (integração com PDV)
- Alertas por e-mail/SMS de estoque baixo

---

*Documento criado para acompanhar o desenvolvimento do GastrO*
*Última atualização: 02/04/2026*

---

## NOTAS DE EXECUÇÃO

### Para iniciar o sistema completo:
```bash
# Terminal 1: Laravel
php artisan serve

# Terminal 2: Reverb (WebSockets)
php artisan reverb:start --port=8080

# Terminal 3: Vite (Frontend)
npm run dev
```

### Para testar o tempo real:
1. Abra `/cozinha` ou `/bar` em um navegador
2. Adicione um item pelo PDV em outra janela
3. O KDS deve receber instantaneamente com som!

### Para testar o estoque:
1. Acesse `/estoque` para gerenciar ingredientes
2. Acesse `/ficha-tecnica` para calcular custos de produtos
3. Acesse `/movimentacoes` para ver histórico de entradas/saídas



📌 Como popular uma nova empresa no futuro?

Sim, o seeder usa o slug por padrão — mas agora aceitamos os dois:

📌 Opção 1 — Por ID (mais simples!)
powershell
$env:EMPRESA_ID=4; php artisan db:seed --class=EmpresaDadosDemoSeeder
📌 Opção 2 — Por Slug
powershell
$env:EMPRESA_SLUG="Picanha-e-Cia"; php artisan db:seed --class=EmpresaDadosDemoSeeder
📌 Sem informar nada — mostra ajuda automática
Empresas disponíveis:
-------------------------------------------------------
ID  | Slug                          | Nome
-------------------------------------------------------
1   | super-admin                   | Painel Super Admin
2   | restaurante-bom-sabor         | Restaurante Bom Sabor
3   | delicia.com                   | Delicia.com
4   | Picanha-e-Cia                 | Picanha e Cia
-------------------------------------------------------
Se esquecer qual é o slug, é só rodar o seeder sem variável que ele te mostra a tabela completa de empresas disponíveis 😉


✅ Seed rodou com sucesso na empresa ID 1 — Restaurante Bom Sabor:

É idempotente — pode rodar de novo sem duplicar nada. Agora se quiser buscar imagens para os produtos dessa empresa também, é só rodar:


php artisan cardapio:buscar-imagens --empresa=1

// bash
php artisan cardapio:gerar-codigos --empresa=5


Estado do Banco Agora
Empresa	Setores	Admin
Bom Sabor (id=2)	Cozinha, Bar, Pizzaria	
admin@bomsabor.com
empresa123

Delicia.com (id=3)	Cozinha, Bar, Pizzaria	
admin@delicia.com
empresa123

Picanha e Cia (id=4)	Cozinha, Bar	
admin@picanha.com
empresa123