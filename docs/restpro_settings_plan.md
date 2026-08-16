# ⚙️ Plano de Implementação: Módulo de Configurações (RestPro)

Um sistema de restaurante profissional (SaaS) precisa de um painel de configurações centralizado, dividido em abas (tabs) lógicas para facilitar a navegação do dono do restaurante.

Abaixo estão as ideias para tornarmos o **Menu de Configurações** de nível empresarial.

---

## 1. 🏢 Dados do Estabelecimento (Perfil)
A base do sistema. Informações que aparecerão em cupons, cardápio digital e notas fiscais.
*   **Logo e Capa:** Upload de imagens para o sistema e cardápio digital.
*   **Dados Cadastrais:** Razão Social, Nome Fantasia, CNPJ/CPF, Inscrição Estadual.
*   **Contato e Endereço:** Telefone (WhatsApp), E-mail, CEP, Rua, Bairro, Cidade, Estado.
*   **Redes Sociais:** Links do Instagram, Facebook e site próprio.

## 2. 🧾 Fiscal e Tributação (NFC-e / NF-e)
Essencial para que o PDV seja completo e não apenas um emissor de comandas.
*   **Certificado Digital:** Upload do certificado A1 (`.pfx`) e senha.
*   **Regime Tributário:** Simples Nacional, Lucro Presumido ou Lucro Real.
*   **Padrões Fiscais:** CFOP padrão para vendas (ex: 5102), NCM padrão, CSOSN.
*   **Token CSC (IdToken):** Para emissão de NFC-e.
*   **Ambiente:** Alternância entre Homologação (Testes) e Produção.

## 3. 💳 Financeiro e Pagamentos
Configurações que afetam os valores cobrados dos clientes.
*   **Taxa de Serviço (Gorjeta):** Definir a porcentagem padrão (ex: 10%) e se ela vem ativada por padrão no PDV.
*   **Taxa de Couvert Artístico:** Valor fixo opcional.
*   **Integração de Gateway:** Chaves de API (Mercado Pago, Stripe ou Pagar.me) para aceitar Pix e Cartão via QR Code no cardápio digital.

## 4. 🕒 Operação e Horários
Como o restaurante funciona no dia a dia.
*   **Horário de Funcionamento:** Tabela configurável de dias da semana e horários de abertura/fechamento. Útil para bloquear pedidos no cardápio digital fora do horário.
*   **Controle de Mesas:** Quantidade total de mesas no salão (para gerar o mapa de mesas).
*   **Fuso Horário:** Garantir que a hora do cupom esteja correta dependendo do estado do cliente.

## 5. 📱 Integrações (Avançado)
Módulo que agrega muito valor ao seu plano mais caro.
*   **iFood:** Campos para Client ID e Client Secret para importar pedidos automaticamente para o KDS.
*   **WhatsApp Bot:** Conexão com API para enviar recibos no WhatsApp do cliente ou notificar que o pedido "Para Retirada" está pronto.

## 6. 🎨 Personalização (White Label)
Permite que o restaurante deixe o Cardápio Digital com a "cara" dele.
*   **Cor Primária e Secundária:** Seletor de cores (Color Picker).
*   **Mensagem do Cupom:** Texto de rodapé personalizado (ex: *"Agradecemos a preferência! Siga nosso Instagram @restaurante"*).

---

## 🛠️ Plano de Ação Sugerido (Fases)

Para não fazermos tudo de uma vez e mantermos a estabilidade, sugiro dividirmos em fases. Qual você prefere começar?

*   **[ FASE 1 ] O Básico e Visível:** Criar a estrutura da página em abas com os **Dados do Estabelecimento** e **Personalização/Operação**. (Rápido e alto impacto visual).
*   **[ FASE 2 ] Preparação Fiscal:** Desenvolver a aba de **Fiscal** com upload de Certificado Digital, que é o primeiro passo para emitir NFC-e.
*   **[ FASE 3 ] Financeiro e Integrações:** Integração com Mercado Pago (Pix automático) e configurações de KDS/iFood.
