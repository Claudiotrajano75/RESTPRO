# 🖨️ Módulo de Impressoras Térmicas — RestPro

> **Data de implementação:** 08/05/2026  
> **Desenvolvido em:** Laravel 11 + React (Inertia.js)  
> **Protocolo de impressão:** ESC/POS via socket TCP (porta 9100)

---

## 📋 Visão Geral

O módulo permite que o restaurante configure impressoras térmicas de rede (Ethernet ou via Print Server USB) para:

- **Impressoras de Setor** — recebem automaticamente as comandas dos itens do seu setor (Bar, Cozinha, Sushi, etc.) quando o garçom confirma o pedido no App do Garçom.
- **Impressoras do PDV** — imprimem conferências e fechamentos de conta ao clicar "Conferência" no PDV.

---

## 🗄️ Banco de Dados

### Tabelas Criadas/Modificadas

1.  **Tabela `impressoras`**: Centraliza o cadastro de dispositivos.
    - `nome`: Identificação amigável (ex: "Impressora Cozinha").
    - `ip`: Endereço IP fixo na rede local.
    - `porta`: Porta TCP (padrão 9100).
    - `tipo`: `setor` ou `pdv`.
    - `ativa`: Status de funcionamento.

2.  **Tabela `setors`**: Atualizada para permitir a associação.
    - `impressora_id`: Chave estrangeira para a tabela `impressoras`.

---

## 🚀 Arquitetura Técnica

### Backend (PHP/Laravel)

- **`ImpressaoService.php`**: O coração do módulo. Gerencia a conexão via sockets TCP, converte os dados do pedido em comandos **ESC/POS** puros e lida com o corte automático de papel.
- **`ImpressaoController.php`**: Fornece os endpoints para o CRUD de impressoras, associação com setores e gatilhos manuais de impressão.
- **`GarcomAppController.php`**: Integrado para disparar a impressão automática assim que um pedido é confirmado.

### Frontend (React/Inertia)

- **`Impressao/Index.jsx`**: Interface administrativa premium para gerenciamento de impressoras, com testes de conectividade em tempo real.
- **`PDV/Index.jsx`**: Botões de impressão integrados ao fluxo de caixa com suporte a fallback automático para o navegador caso a impressora de rede falhe.

---

## 🛠️ Guia de Configuração de Hardware

### 1. Impressoras Ethernet (Nativas)
- Conecte ao cabo de rede.
- Configure um IP fixo (estático) no menu da impressora ou via reserva de DHCP no roteador.

### 2. Impressoras USB (ex: Daruma DR700)
- É obrigatório o uso de um **Print Server USB** (ex: TP-Link TL-PS110U).
- O Print Server converte a conexão USB em uma porta de rede IP.
- Configure o IP no Print Server e use a porta `9100` no RestPro.

---

## 🧪 Como Testar
1. Acesse o menu **Impressão**.
2. Cadastre uma nova impressora com o IP correto.
3. Clique no botão **🔌 Testar**. Se uma pequena fita de teste sair, a conexão está OK.
4. Associe a impressora ao setor correspondente.

---
*Documentação gerada automaticamente para o sistema RestPro.*


✅ Novo Sistema de Impressoras
Como funciona agora:
Seção	Função
"+ Nova Impressora"	Cadastra uma nova impressora com nome, IP, porta e tipo
Lista de impressoras	Mostra todas as impressoras com status, botões de editar, excluir e testar
Associar Setores	Dropdown para vincular cada setor (Cozinha, Bar...) a uma impressora
Fluxo correto de uso quando tiver as impressoras Ethernet:
Clique em "+ Nova Impressora"
Preencha: Nome = Cozinha, IP = 192.168.1.101, Porta = 9100, Tipo = Setor
Repita para Bar, Sushi, PDV
Na seção "Associar Setores", selecione qual impressora vai para cada setor no dropdown
Clique "Testar" para confirmar a conexão TCP com cada impressora
Tipos de impressora:
🍳 Setor → imprime comanda automática quando o garçom confirma o pedido
🏪 PDV → imprime conferência/conta ao clicar "Conferência" no PDV