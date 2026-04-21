/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `atendimentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `atendimentos` (
  `id` char(36) NOT NULL,
  `garcom_id` bigint(20) unsigned NOT NULL,
  `mesa_id` char(36) NOT NULL,
  `pedido_id` char(36) DEFAULT NULL,
  `iniciado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  `encerrado_em` timestamp NULL DEFAULT NULL,
  `status` enum('ativo','encerrado') NOT NULL DEFAULT 'ativo',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `atendimentos_garcom_id_foreign` (`garcom_id`),
  KEY `atendimentos_mesa_id_foreign` (`mesa_id`),
  KEY `atendimentos_pedido_id_foreign` (`pedido_id`),
  KEY `atendimentos_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `atendimentos_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `atendimentos_garcom_id_foreign` FOREIGN KEY (`garcom_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `atendimentos_mesa_id_foreign` FOREIGN KEY (`mesa_id`) REFERENCES `mesas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `atendimentos_pedido_id_foreign` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `auditorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auditorias` (
  `id` char(36) NOT NULL,
  `tipo_acao` varchar(255) NOT NULL,
  `modulo` varchar(255) NOT NULL,
  `registro_id` char(36) NOT NULL,
  `tabela` varchar(255) DEFAULT NULL,
  `dados_antes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`dados_antes`)),
  `dados_depois` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`dados_depois`)),
  `descricao` text DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `usuario_nome` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `auditorias_modulo_registro_id_index` (`modulo`,`registro_id`),
  KEY `auditorias_created_at_index` (`created_at`),
  KEY `auditorias_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `caixa_fechamentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caixa_fechamentos` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `caixa_id` bigint(20) unsigned NOT NULL,
  `saldo_inicial` decimal(10,2) NOT NULL,
  `vendas_dinheiro` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_pix` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_cartao` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_voucher` decimal(10,2) NOT NULL DEFAULT 0.00,
  `suprimentos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `sangrias` decimal(10,2) NOT NULL DEFAULT 0.00,
  `descontos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `cancelamentos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `retiradas` decimal(10,2) NOT NULL DEFAULT 0.00,
  `saldo_esperado` decimal(10,2) NOT NULL,
  `saldo_contado` decimal(10,2) NOT NULL,
  `diferenca` decimal(10,2) NOT NULL DEFAULT 0.00,
  `observacoes` text DEFAULT NULL,
  `user_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `caixa_fechamentos_caixa_id_index` (`caixa_id`),
  CONSTRAINT `caixa_fechamentos_caixa_id_foreign` FOREIGN KEY (`caixa_id`) REFERENCES `caixas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `caixa_movimentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caixa_movimentos` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `caixa_id` bigint(20) unsigned NOT NULL,
  `tipo` varchar(255) NOT NULL,
  `subtipo` varchar(255) DEFAULT NULL,
  `valor` decimal(10,2) NOT NULL,
  `motivo` text DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `caixa_movimentos_tipo_index` (`tipo`),
  KEY `caixa_movimentos_caixa_id_index` (`caixa_id`),
  CONSTRAINT `caixa_movimentos_caixa_id_foreign` FOREIGN KEY (`caixa_id`) REFERENCES `caixas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `caixas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caixas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `data` date NOT NULL,
  `saldo_inicial` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_dinheiro` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_pix` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_cartao` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vendas_voucher` decimal(10,2) NOT NULL DEFAULT 0.00,
  `suprimentos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `sangrias` decimal(10,2) NOT NULL DEFAULT 0.00,
  `descontos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `cancelamentos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `retiradas` decimal(10,2) NOT NULL DEFAULT 0.00,
  `entradas` decimal(10,2) NOT NULL DEFAULT 0.00,
  `saidas` decimal(10,2) NOT NULL DEFAULT 0.00,
  `saldo_final` decimal(10,2) NOT NULL DEFAULT 0.00,
  `saldo_esperado` decimal(10,2) DEFAULT NULL,
  `diferenca` decimal(10,2) DEFAULT NULL,
  `motivo_diferenca` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'aberto',
  `user_id` char(36) DEFAULT NULL,
  `fechamento_user_id` char(36) DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `fechamento_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `caixas_data_unique` (`data`),
  KEY `caixas_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cardapio_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cardapio_itens` (
  `id` char(36) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `preco` decimal(10,2) NOT NULL,
  `custo` decimal(10,2) NOT NULL DEFAULT 0.00,
  `categoria` varchar(255) NOT NULL,
  `imagem` varchar(255) DEFAULT NULL,
  `tipo` enum('normal','combo') NOT NULL DEFAULT 'normal',
  `itens_combo` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`itens_combo`)),
  `setor` varchar(255) NOT NULL DEFAULT 'cozinha',
  `setor_impressao` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` char(36) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `cor` varchar(255) NOT NULL DEFAULT '#6B7280',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categorias_nome_unique` (`nome`),
  KEY `categorias_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `categorias_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id` char(36) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `telefone` varchar(20) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `clientes_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `clientes_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `configuracoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `configuracoes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `chave` varchar(255) NOT NULL,
  `valor` text DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `tipo` varchar(255) NOT NULL DEFAULT 'string',
  `descricao` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `configuracoes_chave_unique` (`chave`),
  KEY `configuracoes_chave_index` (`chave`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `empresas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `empresas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `dominio` varchar(255) DEFAULT NULL,
  `cnpj` varchar(255) DEFAULT NULL,
  `telefone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `endereco` text DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `cor_primaria` varchar(255) NOT NULL DEFAULT '#6366f1',
  `ativa` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `empresas_slug_unique` (`slug`),
  UNIQUE KEY `empresas_dominio_unique` (`dominio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `estoque_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `estoque_itens` (
  `id` char(36) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `unidade_medida` varchar(255) NOT NULL,
  `quantidade_atual` decimal(10,3) NOT NULL DEFAULT 0.000,
  `quantidade_minima` decimal(10,3) NOT NULL DEFAULT 0.000,
  `custo_unitario` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `ficha_tecnicas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ficha_tecnicas` (
  `id` char(36) NOT NULL,
  `produto_id` char(36) NOT NULL,
  `ingrediente_id` char(36) NOT NULL,
  `quantidade` decimal(10,3) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ficha_tecnicas_produto_id_ingrediente_id_unique` (`produto_id`,`ingrediente_id`),
  KEY `ficha_tecnicas_ingrediente_id_foreign` (`ingrediente_id`),
  KEY `ficha_tecnicas_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `ficha_tecnicas_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ficha_tecnicas_ingrediente_id_foreign` FOREIGN KEY (`ingrediente_id`) REFERENCES `estoque_itens` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ficha_tecnicas_produto_id_foreign` FOREIGN KEY (`produto_id`) REFERENCES `cardapio_itens` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `mesas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mesas` (
  `id` char(36) NOT NULL,
  `numero_mesa` int(11) NOT NULL,
  `capacidade` int(11) NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'livre',
  `mesa_agrupada_id` char(36) DEFAULT NULL,
  `é_principal` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mesas_empresa_id_foreign` (`empresa_id`),
  KEY `mesas_mesa_agrupada_id_foreign` (`mesa_agrupada_id`),
  CONSTRAINT `mesas_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `mesas_mesa_agrupada_id_foreign` FOREIGN KEY (`mesa_agrupada_id`) REFERENCES `mesas` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `movimentacoes_estoque`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movimentacoes_estoque` (
  `id` char(36) NOT NULL,
  `estoque_item_id` char(36) NOT NULL,
  `tipo` enum('entrada','saida') NOT NULL,
  `quantidade` decimal(10,3) NOT NULL,
  `motivo` varchar(255) DEFAULT NULL,
  `usuario_id` bigint(20) unsigned NOT NULL,
  `pedido_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `movimentacoes_estoque_estoque_item_id_foreign` (`estoque_item_id`),
  KEY `movimentacoes_estoque_usuario_id_foreign` (`usuario_id`),
  KEY `movimentacoes_estoque_pedido_id_foreign` (`pedido_id`),
  KEY `movimentacoes_estoque_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `movimentacoes_estoque_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimentacoes_estoque_estoque_item_id_foreign` FOREIGN KEY (`estoque_item_id`) REFERENCES `estoque_itens` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimentacoes_estoque_pedido_id_foreign` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `movimentacoes_estoque_usuario_id_foreign` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `pagamentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pagamentos` (
  `id` char(36) NOT NULL,
  `pedido_id` char(36) NOT NULL,
  `atendimento_id` char(36) DEFAULT NULL,
  `valor` decimal(10,2) NOT NULL,
  `forma_pagamento` enum('dinheiro','pix','cartao_credito','cartao_debito') NOT NULL,
  `status` enum('pendente','confirmado','estornado') NOT NULL DEFAULT 'confirmado',
  `observacoes` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pagamentos_pedido_id_foreign` (`pedido_id`),
  KEY `pagamentos_atendimento_id_foreign` (`atendimento_id`),
  KEY `pagamentos_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `pagamentos_atendimento_id_foreign` FOREIGN KEY (`atendimento_id`) REFERENCES `atendimentos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `pagamentos_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pagamentos_pedido_id_foreign` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `pedido_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedido_itens` (
  `id` char(36) NOT NULL,
  `pedido_id` char(36) NOT NULL,
  `item_id` char(36) NOT NULL,
  `quantidade` int(11) NOT NULL DEFAULT 1,
  `preco_unitario` decimal(10,2) NOT NULL DEFAULT 0.00,
  `valor_total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `observacoes` text DEFAULT NULL,
  `setor` varchar(255) NOT NULL DEFAULT 'cozinha',
  `status_kds` varchar(255) NOT NULL DEFAULT 'pendente',
  `iniciado_em` timestamp NULL DEFAULT NULL,
  `pronto_em` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pedido_itens_pedido_id_foreign` (`pedido_id`),
  KEY `pedido_itens_item_id_foreign` (`item_id`),
  CONSTRAINT `pedido_itens_item_id_foreign` FOREIGN KEY (`item_id`) REFERENCES `cardapio_itens` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pedido_itens_pedido_id_foreign` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedidos` (
  `id` char(36) NOT NULL,
  `mesa_id` char(36) DEFAULT NULL,
  `garcom_id` bigint(20) unsigned DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'pendente',
  `tipo` varchar(255) NOT NULL DEFAULT 'mesa',
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `taxa_servico` decimal(10,2) NOT NULL DEFAULT 0.00,
  `desconto` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pedidos_mesa_id_foreign` (`mesa_id`),
  KEY `pedidos_garcom_id_foreign` (`garcom_id`),
  KEY `pedidos_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `pedidos_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pedidos_garcom_id_foreign` FOREIGN KEY (`garcom_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `pedidos_mesa_id_foreign` FOREIGN KEY (`mesa_id`) REFERENCES `mesas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `reservas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservas` (
  `id` char(36) NOT NULL,
  `nome_cliente` varchar(255) NOT NULL,
  `telefone` varchar(20) NOT NULL,
  `cliente_id` char(36) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `data_hora` datetime NOT NULL,
  `quantidade_pessoas` int(11) NOT NULL,
  `observacoes` text DEFAULT NULL,
  `status` enum('pendente','confirmada','cancelada','concluida') NOT NULL DEFAULT 'pendente',
  `mesa_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `reservas_mesa_id_foreign` (`mesa_id`),
  KEY `reservas_cliente_id_foreign` (`cliente_id`),
  KEY `reservas_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `reservas_cliente_id_foreign` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE SET NULL,
  CONSTRAINT `reservas_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reservas_mesa_id_foreign` FOREIGN KEY (`mesa_id`) REFERENCES `mesas` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `setors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `setors` (
  `id` char(36) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `cor` varchar(255) NOT NULL DEFAULT '#6B7280',
  `icone` varchar(255) NOT NULL DEFAULT 'chef',
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `ordem` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setors_nome_unique` (`nome`),
  KEY `setors_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `setors_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `transferencias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transferencias` (
  `id` char(36) NOT NULL,
  `mesa_origem_id` char(36) NOT NULL,
  `mesa_destino_id` char(36) NOT NULL,
  `pedido_origem_id` char(36) DEFAULT NULL,
  `pedido_destino_id` char(36) DEFAULT NULL,
  `usuario_id` bigint(20) unsigned DEFAULT NULL,
  `tipo` enum('transferencia','mesclagem') NOT NULL,
  `valor_transferido` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transferencias_mesa_origem_id_foreign` (`mesa_origem_id`),
  KEY `transferencias_mesa_destino_id_foreign` (`mesa_destino_id`),
  KEY `transferencias_usuario_id_foreign` (`usuario_id`),
  CONSTRAINT `transferencias_mesa_destino_id_foreign` FOREIGN KEY (`mesa_destino_id`) REFERENCES `mesas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `transferencias_mesa_origem_id_foreign` FOREIGN KEY (`mesa_origem_id`) REFERENCES `mesas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `transferencias_usuario_id_foreign` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `codigo_garcom` varchar(20) DEFAULT NULL,
  `is_garcom` tinyint(1) NOT NULL DEFAULT 0,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_empresa_id_foreign` (`empresa_id`),
  CONSTRAINT `users_empresa_id_foreign` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (1,'0001_01_01_000000_create_users_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (2,'0001_01_01_000001_create_cache_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (3,'0001_01_01_000002_create_jobs_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (4,'2026_03_22_133441_create_cardapio_items_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (5,'2026_03_22_133441_create_mesas_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (6,'2026_03_22_133441_create_pedidos_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (7,'2026_03_22_133442_create_estoque_items_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (8,'2026_03_22_133442_create_pedido_items_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (9,'2026_03_29_005147_add_prices_to_pedido_itens_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (10,'2026_04_01_232746_create_categorias_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (11,'2026_04_02_001629_add_kds_fields_to_pedido_itens_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (12,'2026_04_02_001706_add_setor_to_cardapio_itens_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (13,'2026_04_02_010000_create_movimentacoes_estoque_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (14,'2026_04_02_010001_create_ficha_tecnicas_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (15,'2026_04_02_010002_add_custo_to_estoque_itens_table',1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (16,'2026_04_02_020000_create_atendimentos_table',2);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (17,'2026_04_02_020001_add_codigo_to_users_table',2);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (18,'2026_04_06_000001_create_pagamentos_table',3);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (19,'2026_04_07_000001_create_transferencias_table',4);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (20,'2026_04_07_000002_add_garcom_id_to_pedidos_table',5);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (21,'2026_04_07_000003_add_taxa_servico_to_pedidos_table',6);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (22,'2026_04_08_000001_create_reservas_table',7);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (23,'2026_04_08_000002_add_reservada_status_to_mesas',8);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (24,'2026_04_08_000003_create_clientes_table',9);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (25,'2026_04_08_000004_add_custo_to_cardapio_itens',10);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (26,'2026_04_08_224914_add_cliente_id_to_reservas_table',11);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (27,'2026_04_08_234659_create_setors_table',12);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (28,'2026_04_08_234755_add_uuid_to_setors_table',13);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (29,'2026_04_08_234853_add_setor_impressao_to_cardapio_itens_table',14);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (30,'2026_04_10_193234_add_desconto_to_pedidos_table',15);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (31,'2026_04_10_194936_add_tipo_to_pedidos_table',16);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (32,'2026_04_10_195352_allow_null_mesa_id_pedidos',17);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (33,'2026_04_11_231447_create_empresas_table',18);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (35,'2026_04_11_231457_add_empresa_id_to_tables',19);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (36,'2026_04_14_000001_add_combo_fields_to_cardapio_itens',19);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (37,'2026_04_14_000002_add_agrupamento_mesas',20);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (38,'2026_04_15_000001_create_auditorias_table',21);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (39,'2026_04_15_000002_create_configuracoes_table',22);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (40,'2026_04_15_000003_create_caixas_table',22);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (41,'2026_04_16_000001_add_logo_to_configuracoes',23);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (42,'2026_04_17_000001_update_caixas_table',24);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (43,'2026_04_17_000002_create_caixa_movimentos_table',24);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (44,'2026_04_17_000003_create_caixa_fechamentos_table',24);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (45,'2026_04_17_000004_allow_null_user_id_caixa_movimentos',25);
