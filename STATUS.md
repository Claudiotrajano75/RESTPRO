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

---

## Credenciais de Acesso

### Super Admin
- **Email:** `trajano75@hotmail.com`
- **Senha:** `230310`
- Acessa: `/super-admin/dashboard`

### Admin de Empresa
| Empresa | Email | Senha |
|---------|-------|-------|
| Restaurante Bom Sabor | `admin@bomsabor.com` | `empresa123` |
| Delicia.com | `admin@delicia.com` | `empresa123` |
| Picanha e Cia | `admin@picanha.com` | `empresa123` |

### Garçons (App Mobile)
- Acesse: `/app/garcom/login`
- Códigos: 1001, 1002, 1003, 1004, 1005

### Garçons
- Acesse: `/app/garcom/login`
- Códigos: 1001, 1002, 1003, 1004, 1005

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


Teste agora:

Acesse http://localhost:8000/
Faça login com trajano75@hotmail.com / 230310
Você será redirecionado automaticamente para /super-admin/dashboard



Para colocar o projeto em produção no cliente com segurança e sem medo de problemas, ainda existem alguns passos técnicos fundamentais que você precisa realizar.

Embora as funcionalidades do sistema estejam prontas, a infraestrutura e a segurança precisam ser preparadas para o ambiente de produção. Abaixo está o checklist do que você precisa ajustar:

1. Segurança e Configurações no arquivo .env
APP_DEBUG=false: Crucial! Atualmente está como true no seu projeto. Se houver qualquer erro no restaurante (ex: queda do banco ou erro de rede), o Laravel mostrará uma tela detalhada com as senhas do seu banco de dados e chaves do Reverb para qualquer pessoa ver.
APP_ENV=production: Mude de local para production.
Senha do Banco de Dados: O seu arquivo .env está com a senha do banco em branco (DB_PASSWORD=). Defina uma senha forte para o MySQL.
APP_URL: Configure o IP de rede fixo do servidor local (ex: http://192.168.15.80:8000) para garantir que os links e assets do Inertia carreguem corretamente.

2. Automação dos Serviços (Reverb e Filas)
Atualmente, você roda os comandos manualmente no terminal (php artisan serve, queue:work e reverb:start). Em um cliente, se o computador reiniciar ou o terminal for fechado por engano por um funcionário, o sistema para de funcionar.

Se o servidor for Windows: Você precisará configurar o Reverb e a Fila de Jobs como Serviços do Windows (usando utilitários como o NSSM) para que eles iniciem automaticamente ao ligar o computador, mesmo sem nenhum usuário logado.
Se o servidor for Linux: Use o Supervisor para monitorar e manter os processos do Reverb e da fila ativos em segundo plano.
3. A Questão Fiscal (NFC-e / SAT) — Muito Importante no Brasil
Como listado no seu arquivo 

STATUS.md
, a emissão de NFC-e/SAT (Nota Fiscal do Consumidor) ainda está pendente.
Atenção: Na maioria dos estados brasileiros, bares e restaurantes formalizados são obrigados por lei a emitir o cupom fiscal. Se o seu cliente exigir a emissão de notas fiscais integradas no fechamento, o projeto ainda não está pronto para atendê-lo nesse quesito. Se ele for um cliente MEI ou não exigir emissão fiscal direta pelo sistema, você pode rodar sem problemas.
4. Rotinas de Backup Automático
Discos rígidos de computadores locais de restaurantes falham frequentemente devido a quedas de energia e gordura/poeira do ambiente.

Crie um script automático (usando o Agendador de Tarefas do Windows ou Cron no Linux) para rodar um backup do banco de dados MySQL diariamente e, de preferência, salvá-lo automaticamente em algum serviço de nuvem gratuito (como Google Drive ou OneDrive) para o cliente não perder o histórico de vendas em caso de quebra do computador.
5. Otimização de Performance
Antes de empacotar o projeto para o cliente, rode os comandos de otimização do Laravel para deixá-lo mais rápido e leve:

bash
# Compilar e minificar o CSS/JavaScript do React
npm run build
# Otimizar as configurações e rotas do Laravel
php artisan config:cache
php artisan route:cache
php artisan view:cache

Resumo
O projeto está funcionalmente maduro (e o bug de lentidão na impressão foi resolvido), mas para colocar no cliente com total segurança, resolva a automação dos processos em segundo plano (Reverb/Fila), desative o APP_DEBUG e avalie se o cliente precisa de Cupom Fiscal (NFC-e) imediato.



Transformar em Serviços do Windows (A mais profissional e recomendada)


Sim, no Windows você pode simplificar isso drasticamente. Atualmente você está rodando 4 terminais abertos, o que é ruim para produção porque qualquer pessoa pode fechá-los sem querer, e se o computador reiniciar, o sistema não volta sozinho.

Aqui está como organizar e simplificar isso:

1. Elimine o php artisan serve (Use o Apache do XAMPP)
Como o seu projeto está dentro do diretório c:\xampp\htdocs\RestPro, o melhor caminho é utilizar o Apache do próprio XAMPP para servir o site. O Apache já roda como um serviço do Windows em segundo plano, é muito mais rápido, seguro e aguenta múltiplos acessos simultâneos (o php artisan serve é apenas para desenvolvimento local e trava se duas pessoas tentarem acessar ao mesmo tempo).

Para configurar o Apache do XAMPP para rodar seu projeto:

Abra o arquivo C:\xampp\apache\conf\extra\httpd-vhosts.conf e adicione a configuração:
apache
<VirtualHost *:80>
    DocumentRoot "C:/xampp/htdocs/RestPro/public"
    ServerName restpro.local
    <Directory "C:/xampp/htdocs/RestPro/public">
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
Salve o arquivo e inicie/reinicie o Apache pelo painel do XAMPP. O site passará a responder direto no Apache (você não precisará mais de nenhum comando de serve).
2. Duas formas de automatizar o Reverb e a Fila (Queue)
Com o Apache rodando, você só precisará manter ativos o Reverb (Websockets) e a Fila (Queue). Existem duas ótimas maneiras de fazer isso no Windows:

Opção A: Criar um Script Único .bat (A mais simples)
Você pode criar um arquivo de lote do Windows que abre e executa todos os comandos de uma vez só com um clique (ou inicia sozinho com o Windows).

Crie um arquivo de texto no seu computador e cole o seguinte conteúdo:
bat
@off
cd c:\xampp\htdocs\RestPro
start /min php artisan reverb:start --host=0.0.0.0 --port=8080
start /min php artisan queue:work --queue=default
exit
Salve o arquivo com o nome iniciar_servicos.bat (mude a extensão de .txt para .bat).
Ao dar dois cliques nesse arquivo, ele abrirá os comandos de Fila e Reverb minimizados na barra de tarefas.
Para iniciar sozinho com o Windows: Pressione Win + R, digite shell:startup e dê Enter. Isso abrirá a pasta de inicialização do Windows. Mova um atalho do seu arquivo iniciar_servicos.bat para dentro dessa pasta. Toda vez que o computador for ligado, os comandos iniciam sozinhos.

Opção B: Transformar em Serviços do Windows (A mais profissional e recomendada)
Se você quer que os comandos rodem escondidos em segundo plano (sem janelas abertas) e reiniciem sozinhos caso o PHP trave, a melhor ferramenta é o NSSM (Non-Sucking Service Manager).

Baixe o NSSM (é um executável leve e gratuito de 300KB) e extraia no seu computador.

Abra o Prompt de Comando (CMD) como Administrador e navegue até a pasta do NSSM.

Crie o serviço da Fila (Queue):

cmd
nssm install RestProQueue
Uma interface visual se abrirá. Configure assim:

Path: c:\xampp\php\php.exe
Startup directory: c:\xampp\htdocs\RestPro
Arguments: artisan queue:work --queue=default
Clique em Install service.
Crie o serviço do Reverb (Websockets):

cmd
nssm install RestProReverb
Configure na interface:

Path: c:\xampp\php\php.exe
Startup directory: c:\xampp\htdocs\RestPro
Arguments: artisan reverb:start --host=0.0.0.0 --port=8080
Clique em Install service.
Vá no gerenciador de Serviços do Windows (services.msc), procure por RestProQueue e RestProReverb e alterne o tipo de inicialização de ambos para Automático.

Pronto! Usando o Apache do XAMPP + os Serviços do Windows criados pelo NSSM, seu sistema rodará 100% em segundo plano de forma invisível. Se o computador for desligado, o Windows iniciará todos eles sozinho assim que ligar.