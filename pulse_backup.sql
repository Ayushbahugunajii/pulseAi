-- MySQL dump 10.13  Distrib 8.0.40, for Win64 (x86_64)
--
-- Host: localhost    Database: pulse_db
-- ------------------------------------------------------
-- Server version	9.5.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `pulse_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `pulse_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `pulse_db`;

--
-- Table structure for table `ai_usage`
--

DROP TABLE IF EXISTS `ai_usage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_usage` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `usage_date` date NOT NULL,
  `kind` varchar(50) NOT NULL,
  `count` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_date_kind` (`user_id`,`usage_date`,`kind`),
  CONSTRAINT `ai_usage_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_usage`
--

LOCK TABLES `ai_usage` WRITE;
/*!40000 ALTER TABLE `ai_usage` DISABLE KEYS */;
INSERT INTO `ai_usage` VALUES ('20e3b6e7-cc04-419c-ba8d-8d7c17b38be4','6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11','board_generation',1),('2294ddbb-9884-46bd-a120-cbe0d2c461c1','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-12','subtasks_comments',1),('40f5bd25-1c54-4e0c-af33-bcb447402645','9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22','subtasks_comments',1),('44256950-2770-4c1c-9315-6c3c477037e7','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11','subtasks_comments',1),('5843f725-7dbc-4b35-916f-6ed6c2696abe','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11','board_generation',1),('6061504f-6c6a-4586-8bad-1f66294c6ce2','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-12','board_generation',1),('66291edb-a434-4336-b9b3-2cbd9767f510','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-27','subtasks_comments',2),('7d670e9e-8ae6-4e17-ba66-4c09bdf6c1d4','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12','subtasks_comments',1),('a4c3a9e5-d88b-4a4c-b8bc-953b4bbd0d9b','9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22','board_generation',1),('b2cd4ea4-9e89-4638-861a-b9cd9bff51f8','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-22','board_generation',2);
/*!40000 ALTER TABLE `ai_usage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `board_members`
--

DROP TABLE IF EXISTS `board_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `board_members` (
  `id` char(36) NOT NULL,
  `board_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `role` enum('owner','admin','member') DEFAULT 'member',
  `joined_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `board_id` (`board_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `board_members_ibfk_1` FOREIGN KEY (`board_id`) REFERENCES `boards` (`id`) ON DELETE CASCADE,
  CONSTRAINT `board_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `board_members`
--

LOCK TABLES `board_members` WRITE;
/*!40000 ALTER TABLE `board_members` DISABLE KEYS */;
INSERT INTO `board_members` VALUES ('8aa49199-d839-4550-a1ad-ceea7a25d133','f3e6b174-be32-4efa-bbe6-df9525260f1e','7e724425-af38-11f1-87a4-bce92fbf939a','member','2026-12-26 02:49:25'),('a7b10857-9cd8-461a-b41e-6c10eb867d27','f3e6b174-be32-4efa-bbe6-df9525260f1e','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','member','2026-12-12 07:24:59'),('df6ee6dc-b48d-4204-895e-14afc2f078d8','d9f80616-813d-4051-ac5c-bc02771f85c3','6c404293-282d-4abd-b4f3-58887d80c38c','member','2026-12-12 07:21:57');
/*!40000 ALTER TABLE `board_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `boards`
--

DROP TABLE IF EXISTS `boards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `boards` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `workspace_id` char(36) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `color` varchar(20) DEFAULT '#F5CB5C',
  PRIMARY KEY (`id`),
  KEY `workspace_id` (`workspace_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `boards_ibfk_1` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE,
  CONSTRAINT `boards_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `boards`
--

LOCK TABLES `boards` WRITE;
/*!40000 ALTER TABLE `boards` DISABLE KEYS */;
INSERT INTO `boards` VALUES ('042067b7-af7f-11f1-87a4-bce92fbf939a',NULL,'pulse_Ai',NULL,'2026-09-13 14:25:49','#F5CB5C'),('0ffc4f6b-4d60-4850-b6cf-262f0d11836d','6024580e-b04c-11f1-a635-bce92fbf939a','AI Agent Development',NULL,'2026-10-16 18:35:06','#F5CB5C'),('13341770-0098-40b5-a5b0-b704b0ce9952','eb291856-eda5-11f1-a036-bce92fbf939a','Ui Board',NULL,'2026-12-01 17:12:07','#F5CB5C'),('13852100-ec62-4dab-ba18-fa54085e4fff','eb291856-eda5-11f1-a036-bce92fbf939a','Ui Design Backlog',NULL,'2026-12-01 18:37:25','#F5CB5C'),('13a5de6f-a006-4649-a2b9-473600e37a80','9eb3bf2c-e643-11f1-9182-bce92fbf939a','Clothing E-commerce Web Development',NULL,'2026-11-22 07:27:52','#C7B8E8'),('1d66579d-9893-4888-bdcb-d22a66111243','431533ee-edb7-11f1-a036-bce92fbf939a','Software Development Sprint Board - Q3 Release Team Alpha',NULL,'2026-12-07 13:33:44','#F5CB5C'),('2fafbbb3-5e52-4da3-b14c-bdf0b00af2bb','6024580e-b04c-11f1-a635-bce92fbf939a','Online Shopping System Development',NULL,'2026-11-20 16:24:09','#E9A6A6'),('3f62d75b-b644-408c-9a85-d066063069e5','9eb3bf2c-e643-11f1-9182-bce92fbf939a','Asdas',NULL,'2026-11-22 07:10:24','#F5CB5C'),('40944b78-4127-4194-a81a-916b2cb16b92','14544653-f589-11f1-8dd3-bce92fbf939a','Asda Project Management Board',NULL,'2026-12-11 18:05:37','#F5CB5C'),('5ada0c42-af7d-11f1-87a4-bce92fbf939a',NULL,'pulse_AI board',NULL,'2026-09-13 14:13:55','#F5CB5C'),('5d53479c-3061-4c75-8094-3a323b7f2657','6024580e-b04c-11f1-a635-bce92fbf939a','Fachion Comapy Ui Design','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:20','#1D1D1F'),('6bb2b557-e0c5-4cee-9586-be8eab7348cd','6024580e-b04c-11f1-a635-bce92fbf939a','Software Development Sprint Board',NULL,'2026-12-14 17:34:29','#F5CB5C'),('7de0f94f-6cf6-442e-854c-5d253fcc2fda','6024580e-b04c-11f1-a635-bce92fbf939a','Clothing Website Design',NULL,'2026-11-22 15:29:11','#F5CB5C'),('7e4753dd-5a3d-456f-af6a-d3d0e8123ccb','a3dcd4d7-ec76-11f1-a036-bce92fbf939a','Ui Development',NULL,'2026-11-30 04:30:28','#F5CB5C'),('8d322fa7-139e-4326-b869-244809c767fc','eb291856-eda5-11f1-a036-bce92fbf939a','Clothing Brand 2',NULL,'2026-12-01 16:41:56','#F5CB5C'),('8d9d6dc1-a5d5-4b49-ad3a-d38ada7610d4','eb291856-eda5-11f1-a036-bce92fbf939a','Clothing Brand',NULL,'2026-12-01 16:41:28','#F5CB5C'),('a05bfe1a-8d95-4e13-9759-340ef6420e8e','6024580e-b04c-11f1-a635-bce92fbf939a','Team Onboarding Program',NULL,'2026-11-21 17:09:35','#9AA8C0'),('a8664d87-8dfa-4856-8f07-925f9a4cc867','6024580e-b04c-11f1-a635-bce92fbf939a','PulseAI Kanban Tool Development',NULL,'2026-10-18 18:16:13','#C7B8E8'),('bb5ecfb1-b69c-11f1-b60e-bce92fbf939a','b1842725-b69b-11f1-b60e-bce92fbf939a','ui development ',NULL,'2026-09-22 15:46:09','#F5CB5C'),('c5efbbdc-b04e-11f1-a635-bce92fbf939a','be46cc07-b04e-11f1-a635-bce92fbf939a','ui design ',NULL,'2026-09-14 15:12:59','#F5CB5C'),('c7a469b9-af44-11f1-87a4-bce92fbf939a',NULL,'pulse_ai',NULL,'2026-09-13 07:28:56','#F5CB5C'),('d9f80616-813d-4051-ac5c-bc02771f85c3','6024580e-b04c-11f1-a635-bce92fbf939a','Ui Design Task Board',NULL,'2026-12-11 17:25:19','#F5CB5C'),('f15f2e3f-ce65-4b0a-9c39-34268754ae0a','6024580e-b04c-11f1-a635-bce92fbf939a','Clothing Brand',NULL,'2026-12-01 16:38:26','#F5CB5C'),('f3e6b174-be32-4efa-bbe6-df9525260f1e','737ee25b-f5fb-11f1-aab9-bce92fbf939a','Hr Recruitment & Team Onboarding Pipeline Q3 Board',NULL,'2026-12-12 07:14:25','#C7B8E8');
/*!40000 ALTER TABLE `boards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calendar_task_assignees`
--

DROP TABLE IF EXISTS `calendar_task_assignees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calendar_task_assignees` (
  `id` char(36) NOT NULL,
  `task_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_calendar_task_user` (`task_id`,`user_id`),
  KEY `idx_calendar_assignee_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calendar_task_assignees`
--

LOCK TABLES `calendar_task_assignees` WRITE;
/*!40000 ALTER TABLE `calendar_task_assignees` DISABLE KEYS */;
INSERT INTO `calendar_task_assignees` VALUES ('03da51bd-3b52-486d-b5fd-f1e9318d5ed2','c2c9d915-f55a-48a5-b66d-d4c3dad4e75f','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-26 02:47:53');
/*!40000 ALTER TABLE `calendar_task_assignees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calendar_tasks`
--

DROP TABLE IF EXISTS `calendar_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calendar_tasks` (
  `id` char(36) NOT NULL,
  `board_id` char(36) NOT NULL,
  `card_id` char(36) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `task_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `created_by` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_calendar_board_date` (`board_id`,`task_date`),
  KEY `idx_calendar_card` (`card_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calendar_tasks`
--

LOCK TABLES `calendar_tasks` WRITE;
/*!40000 ALTER TABLE `calendar_tasks` DISABLE KEYS */;
INSERT INTO `calendar_tasks` VALUES ('c2c9d915-f55a-48a5-b66d-d4c3dad4e75f','6bb2b557-e0c5-4cee-9586-be8eab7348cd','912179b1-85df-4b0f-bccb-9ce386f83b20','Change The Ui','','2026-12-26','09:00:00','16:00:00','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 02:47:52','2026-12-26 02:47:52');
/*!40000 ALTER TABLE `calendar_tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `card_labels`
--

DROP TABLE IF EXISTS `card_labels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `card_labels` (
  `id` char(36) NOT NULL,
  `card_id` char(36) NOT NULL,
  `label` varchar(50) NOT NULL,
  `color` varchar(20) DEFAULT '#F5CB5C',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `card_labels_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `card_labels`
--

LOCK TABLES `card_labels` WRITE;
/*!40000 ALTER TABLE `card_labels` DISABLE KEYS */;
INSERT INTO `card_labels` VALUES ('2b3db88a-3799-458d-95a1-32c61f6d87eb','76845d30-d200-48dc-aba5-855dea26d523','ui desgin done','#F5CB5C','2026-12-11 17:27:01'),('67a64f0a-679e-414b-b8a5-2d49cf68433b','1e6d149e-6f23-4e64-9539-47b88c53cbcb','asd','#F5CB5C','2026-10-18 18:22:32'),('7a96c1f4-1cfc-42a2-952c-e37ca88759ae','1e6d149e-6f23-4e64-9539-47b88c53cbcb','asd','#F5CB5C','2026-10-18 18:22:33'),('824a6abd-a91a-4a36-a49b-0c0118f28876','1e6d149e-6f23-4e64-9539-47b88c53cbcb','as','#F5CB5C','2026-10-18 18:22:33'),('9a27185a-a975-4c2f-b4cb-8f69f7aab669','1e6d149e-6f23-4e64-9539-47b88c53cbcb','asd','#F5CB5C','2026-10-18 18:22:34'),('a67c7c14-5b8f-4011-8359-23fde8516858','76845d30-d200-48dc-aba5-855dea26d523','implement first','#F5CB5C','2026-12-11 17:26:45'),('bdab5cf4-b7cf-48ae-9f42-c54ce858620c','1e6d149e-6f23-4e64-9539-47b88c53cbcb','asd','#F5CB5C','2026-10-18 18:22:32'),('caa26434-75c7-4869-bba5-8229389c73e7','1e6d149e-6f23-4e64-9539-47b88c53cbcb','ngas','#F5CB5C','2026-10-18 18:22:31'),('db55ff8f-94e0-41c4-8283-c63d852d729c','1e6d149e-6f23-4e64-9539-47b88c53cbcb','asd','#F5CB5C','2026-10-18 18:22:32');
/*!40000 ALTER TABLE `card_labels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `card_members`
--

DROP TABLE IF EXISTS `card_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `card_members` (
  `id` char(36) NOT NULL,
  `card_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `card_id` (`card_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `card_members_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`id`) ON DELETE CASCADE,
  CONSTRAINT `card_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `card_members`
--

LOCK TABLES `card_members` WRITE;
/*!40000 ALTER TABLE `card_members` DISABLE KEYS */;
INSERT INTO `card_members` VALUES ('021f8c5e-3df0-4331-a3cf-1a3dbe8b4e9f','9f9efc61-b3f7-421b-bcb0-f1d361c3326f','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-12 07:20:58'),('06dfd391-cf0a-47bb-98bd-7bb44554c739','ec13af58-6839-4cc7-b5ab-16732d320f1c','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-12 07:20:52'),('0cef854f-9bf8-465e-9b15-bbbd633d1d6a','76845d30-d200-48dc-aba5-855dea26d523','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-11 17:26:14'),('0d2717a0-a017-4e4c-8736-e1d3aedd6ea5','023ad058-a70a-4845-977b-c14897669d89','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:30:10'),('58dd8fb2-b967-4288-9f77-be5a5e31a0e1','324c66c6-8b7f-45c0-905e-8630403a81c8','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-27 10:11:38'),('6bfecb73-4ebd-43f2-b131-ba88eaee82ca','76845d30-d200-48dc-aba5-855dea26d523','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:26:16'),('6c6d211a-3ae9-408b-a3c4-3c1463193952','79515c2b-36a9-4879-9fc4-79b6ab6cc171','9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:57:27'),('7b0a3111-3ed0-47f6-884b-f29da59db91d','324c66c6-8b7f-45c0-905e-8630403a81c8','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:07:54'),('817accdf-2183-46b5-ad74-bbbb510dce2f','1e6d149e-6f23-4e64-9539-47b88c53cbcb','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:21:44'),('b64c701a-1d1a-4142-adfb-daf0488f4af1','e55cde2c-a44c-4ed5-ae54-7655ce07e875','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:17:08'),('b78b8f6e-9e21-4cf4-9a33-f9f5956850f6','48fc63f4-7208-4dff-95ab-d98c5c56ff09','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:25:13'),('bb043298-e034-427d-b711-63bcf1899a7c','c3b79a04-4b44-4c9b-a122-8e0665c7487f','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:33:38');
/*!40000 ALTER TABLE `card_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cards`
--

DROP TABLE IF EXISTS `cards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cards` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `list_id` char(36) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `position` int NOT NULL,
  `due_date` timestamp NULL DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_completed` tinyint(1) DEFAULT '0',
  `completed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `list_id` (`list_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `cards_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `lists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cards_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cards`
--

LOCK TABLES `cards` WRITE;
/*!40000 ALTER TABLE `cards` DISABLE KEYS */;
INSERT INTO `cards` VALUES ('023ad058-a70a-4845-977b-c14897669d89','4f69cba2-827a-469d-a071-4acca0f71cad','Draft Technical Tech Packs','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-27 15:23:59',0,NULL),('039467d4-5546-484f-81ec-55c803883ebd','445d5256-8de5-41d0-ad62-edbfab5bfaa2','Setup Frontend Theme Layout','Build the core HTML and CSS structure based on approved designs.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('09b68159-c2d9-4d09-9205-f816c3f94145','88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','Review Pull Request For Payment Gateway Integration','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-14 17:34:29',0,NULL),('09f00fe0-798d-44ca-bffe-8d3125c5065b','b75972b3-4e23-4d21-a005-f1a4143832eb','Prepare Onboarding Welcome Kit','Ensure all hardware, software access, and swag are ready for incoming team members.',2,NULL,'6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:12','2026-12-12 07:16:12',0,NULL),('0ad52fc0-9677-40d3-9740-db1f6c81e189','b6256f50-7fab-4218-bdc8-8766e86bfc0c','Choose E-commerce Platform And Hosting','Select the best platform (Shopify, WooCommerce, etc.) to handle inventory and transactions.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('0ee55cb8-7975-4356-bbd8-68119e1a1a49','63914e7d-d283-4bcc-86b0-c46a59e455a8','Checkout Page Mockups','Review checkout steps with the product team.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('12145fa3-de3d-4c45-a994-0f3ed4c8b068','639f6829-e99f-4b7e-bde3-038adac216c9','Set up React frontend','Initialize the project repository with Tailwind CSS.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-10-18 18:16:13',0,NULL),('156e2d02-badb-440b-9345-552c27a9df4d','44ec7d73-c458-44dc-b07a-c8e4d4c65c86','Perform End-to-end Testing','Test all user workflows from authentication to task management.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:08:40','2026-11-21 17:08:40',0,NULL),('1a7b9cc6-281d-4209-a71b-e9908694f885','d8918ac4-477b-4ff4-bc98-6db8b6e323f1','Build Out Reusable Fashion Card Components In Figma','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('1c564c48-ceb8-4161-8470-58f62f3bee2b','4b474a61-6459-4a81-8fda-06084ff91aef','Select E-commerce Platform Technology','Compare Shopify and WooCommerce for scalability and cost.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('1e6d149e-6f23-4e64-9539-47b88c53cbcb','72179e06-3c44-4e28-a6d1-7694f39d8565','Design user authentication flow','Create wireframes for login and signup screens.',0,'2026-10-20 18:30:00','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-11-11 17:22:54',0,NULL),('1e7bc00b-e7e2-4cbf-9a05-f3f274553e91','e8d030b8-21b6-413d-9c00-66657b287db5','Barcode And Tag Inventory For Fulfillment','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('1ec8dbe4-91a1-4697-b6ee-ab6fac860f7b','63914e7d-d283-4bcc-86b0-c46a59e455a8','Accessibility Contrast Check','Ensure all text meets WCAG AA standards.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('20e69fbe-813e-4937-bf7e-a2822b077b7b','ad2c140e-a62a-454b-85df-417f34d8aa76','Announce Store Launch On Social Media','Publish promotional posts to drive initial traffic to the site.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('270b3c93-dc9b-4950-bad3-bc1ac8f099f4','88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','Design Dark Mode Ui Components','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-25 15:07:14',0,NULL),('2937fcfe-63fd-41c5-9e0f-e2f8a12180a1','7b8a3153-5e60-4b36-88c6-4b766795075c','User Authentication Api','Implement secure login and registration endpoints.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('30562e33-5b6e-40f3-95e6-e87636361dee','72179e06-3c44-4e28-a6d1-7694f39d8565','Define database schema','Establish tables for users, boards, and tasks.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-10-18 18:16:13',0,NULL),('30990dd4-0052-4ef3-8da3-69cc671da455','78249f47-e80b-4884-8661-08ece5076193','Export Final Svg Asset Package For Developers','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('324c66c6-8b7f-45c0-905e-8630403a81c8','7b8a3153-5e60-4b36-88c6-4b766795075c','Database Schema Design','\n',0,'2026-11-18 18:30:00','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-27 10:13:51',1,'2026-11-27 10:13:51'),('32f65eac-a139-4ddc-b36d-9f4ffe4d233b','d9135024-216e-4139-9af4-0cbe9cd925b9','Implement RAG pipeline','Connect external documentation to improve context retrieval accuracy.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('371b27c0-8a7e-4a25-a40a-4351e94bfe77','445d5256-8de5-41d0-ad62-edbfab5bfaa2','Integrate Payment Gateway Services','Connect Stripe and PayPal for secure online transactions.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('3d7c1944-45d3-4df7-af27-6637f578d259','88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','Audit Database Migration Scripts','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-14 17:34:29',0,NULL),('3fe29c68-d00c-4689-b327-0949420eab94','6e267d79-d23f-46ce-8096-27c22140053e','Design Mobile Responsive Views','Ensure all pages look great on smartphones and tablets.',2,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('435decd4-56ae-40db-a0e8-18547cfae851','445d5256-8de5-41d0-ad62-edbfab5bfaa2','Add Inventory Management System','Track stock levels for different sizes and colors.',3,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('447f6cd3-2e81-455d-8802-84adfd7714d0','d9135024-216e-4139-9af4-0cbe9cd925b9','Build tool calling interface','Enable the agent to execute predefined external functions.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('4575f328-fef6-4fa1-a239-5c309e24e2d4','c98828b2-3b88-417c-9513-85f06004c16f','Design memory architecture','Plan how the agent will store and retrieve past interactions.',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('46eb861c-031c-417f-8cd1-5aa5e44cdd44','17080448-39d0-4f0b-9976-7a408ac81168','Assign Mentors','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-22 15:33:11',0,NULL),('48fc63f4-7208-4dff-95ab-d98c5c56ff09','b75972b3-4e23-4d21-a005-f1a4143832eb','Set Up Ats And Screening Workflows','Configure the applicant tracking system with interview stages and automated email templates.',1,NULL,'6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:12','2026-12-12 07:16:12',0,NULL),('49df7f03-4897-4011-b8cb-7137ab5293fe','c98828b2-3b88-417c-9513-85f06004c16f','Select foundational LLM','Evaluate and choose the best model for our specific use case.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('4ab3b149-9285-4e87-9230-e780120e51d8','5b820954-c085-49c5-b39d-c7592ab34380','Mobile Responsiveness Check','Ensure the site works on all devices.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('4b62065d-1a2c-4ad4-8db7-e84dba9e855d','619b74dc-c32d-479f-b9af-ca5caccf8e46','Mobile Responsiveness And Browser Testing','Check website layout across various mobile devices, tablets, and web browsers.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('4bc75f08-1ea0-4676-8a8d-c31f3a217a82','3cad350e-4dc0-47a4-92a7-9e4c27c5f078','Workstation Setup Done','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('504edf80-5666-4e4d-9d29-a7bd8839e2f0','1af024f6-0bc5-48ef-9cc3-b733dc442758','Set Up It Accounts','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('509047c7-d2c5-4491-88e8-4af89644e77c','b75972b3-4e23-4d21-a005-f1a4143832eb','Review Candidate Pipeline','Go through active applications and shortlist qualified candidates for initial outreach.',3,NULL,'6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:18','2026-12-12 07:16:18',0,NULL),('51fcc71e-0a20-4f19-9c91-e7020b1696a3','17080448-39d0-4f0b-9976-7a408ac81168','Schedule Training Sessions','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-22 15:33:04',0,NULL),('53fb2969-6702-40e4-9b03-e823171d5b66','14c7bd50-243b-414c-a0ff-01944776e0a3','Set Up Frontend Storefront','Build out the website pages using the chosen e-commerce template or custom code.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('57ac5fc4-88ce-4cf1-814a-e94d04b88785','382df8de-b324-4e9c-8e17-85d8b257c88c','Evaluate prompt injection defenses','Test the security boundaries against malicious user inputs.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('6289d4a5-389a-4c1b-b6a9-c565002cc6d6','d8259572-5812-4936-8216-f52e47fa8a6e','Define Typography And Color Palette For New Collection','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('6625fa09-3f47-403a-a366-257ad0fbac43','e32b60df-a07e-42b0-9c22-cd6b4cd61478','Compliance Check','Verify all documentation meets standards.',0,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('66d30aea-b03f-43f0-b059-a2c8f610e640','b75972b3-4e23-4d21-a005-f1a4143832eb','Update Job Descriptions','Refine role requirements and post updated descriptions on job boards.',5,NULL,'6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:18','2026-12-12 07:16:18',0,NULL),('6bf4f0ad-4a66-43e5-be19-f8f40a08fdd1','acd75ba5-9ccc-48f2-b6ec-e5f651ddaf89','Post-launch Marketing And Analytics','Enable traffic tracking and announce the store opening to customers.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('6c1b97f7-bb24-4275-ad42-2aa25f2b3202','248ba0b6-c485-4ff0-bd9f-d6dcbf8e59ed','Define Project Scope','Outline the primary objectives for ASDA.',0,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('6fa172d3-7d82-4576-a4f0-0ec9f2668a9f','4e68fba4-1e0d-498e-87a2-8f27f78cc0b6','Sketch Seasonal Collection Concepts','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('70659f4b-47f1-4d0d-aba9-01e520a7449d','4b474a61-6459-4a81-8fda-06084ff91aef','Draft Product Categorization Structure','Organize clothing items into men, women, and accessories.',2,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('712e719e-9b23-490c-8e23-44b6cc9d2e77','b6256f50-7fab-4218-bdc8-8766e86bfc0c','Define Target Audience And Brand Identity','Establish the core aesthetic, brand voice, and ideal customer profile for the clothing line.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('76845d30-d200-48dc-aba5-855dea26d523','047634d9-69b9-4f8f-916a-3688ad03e64a','Design User Onboarding Flow','Create wireframes for the new user introduction.',0,'2026-12-17 18:30:00','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:26:10',0,NULL),('7794e6c8-a0f5-4024-9886-76a10f26fe80','1af024f6-0bc5-48ef-9cc3-b733dc442758','Create Onboarding Handbook','Key objective for the Team Onboarding Program initiative.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('79333205-2005-47ec-96c4-4f7029781c78','248ba0b6-c485-4ff0-bd9f-d6dcbf8e59ed','Allocate Team Resources','Assign key personnel to project tasks.',1,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('79515c2b-36a9-4879-9fc4-79b6ab6cc171','4b474a61-6459-4a81-8fda-06084ff91aef','Define Brand Identity And Style Guide','Establish the color palette and typography for the clothing store.',0,'2026-11-27 18:30:00','9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-27 13:11:15',1,'2026-11-27 13:11:16'),('7a12772c-e921-4a1b-9b9a-d924798e4c6a','8aa72e74-6311-4b3c-a539-36c2bba732ac','Project scope definition','Finalized core requirements and project milestones.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-11-21 17:09:19',0,NULL),('7a55b18a-6acf-4b45-9628-253f77a9a8f2','78249f47-e80b-4884-8661-08ece5076193','Document Design System Guidelines For Responsive Breakpoints','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('7ad0402a-0ff9-4572-b1c9-400d869bbc85','137e9a89-8fe9-49c2-bf92-a96fb35af6df','Review Mobile Navigation Layout With E-commerce Lead','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('7d93b4d1-172f-4e22-83c8-37b915815561','d8259572-5812-4936-8216-f52e47fa8a6e','Assemble Ss24 Seasonal Mood Board','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('805186f8-726b-4e09-bfa9-c0be2a62007f','d8918ac4-477b-4ff4-bc98-6db8b6e323f1','Create Interactive Prototype For Lookbook Gallery','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('83d05458-4c37-423d-90ac-538cbb51090d','c98828b2-3b88-417c-9513-85f06004c16f','Define agent core persona','Establish the primary behavior and response style guidelines.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('8b7d457b-f334-4d71-add6-dcfb71e955cb','70eca6d2-39c8-49a8-a59d-6976104e3f45','Resolve Critical Bug In User Profile Update','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:30','2026-12-14 17:34:30',0,NULL),('8c9f4c4e-0960-4f8f-9464-bc411d2638f8','e2977703-c5fb-4fed-9128-b3bf70a691c9','Landing Page Hero Section','Finalized high-fidelity designs for the main banner.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('8e53a6ac-40dd-41c5-a7e1-30e0431a89d2','17080448-39d0-4f0b-9976-7a408ac81168','Review Onboarding Slides','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('912179b1-85df-4b0f-bccb-9ce386f83b20','520f52b8-e66b-419a-9366-daf8d4e4474d','Update Api Documentation For V2','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-14 17:34:29',0,NULL),('92026d90-7236-4013-890f-69b9284eaf78','6e267d79-d23f-46ce-8096-27c22140053e','Create Homepage Wireframes','Sketch the layout for the main landing page and hero banner.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('92f61e67-555e-48ad-af2b-e92a1455904b','7b8a3153-5e60-4b36-88c6-4b766795075c','Product Catalog Interface','Build the frontend view for browsing items.',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('963ae299-6bf5-420b-ba9e-a9d71962d821','acd75ba5-9ccc-48f2-b6ec-e5f651ddaf89','Final Domain Pointing And Ssl Check','Switch the live domain to the new store and verify SSL security certificates.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('96451251-3f08-40c0-93d3-fd26e73bdb7a','4e68fba4-1e0d-498e-87a2-8f27f78cc0b6','Source Fabric Swatches And Trim Samples','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('96ae5259-0f23-413e-90c5-292360ac33fe','bcc7a95d-ef5d-4ce0-b555-e52dbf818211','wireframingn','',0,NULL,'b1818d22-b69b-11f1-b60e-bce92fbf939a','2026-09-22 15:46:24','2026-09-22 15:46:24',0,NULL),('972123f1-6b15-4bad-a76f-579e9bd04a71','619b74dc-c32d-479f-b9af-ca5caccf8e46','Perform End-to-end Checkout Test','Run test transactions to ensure the payment and confirmation emails work smoothly.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('9b36863e-5c65-4872-9039-b9cd10f82293','047634d9-69b9-4f8f-916a-3688ad03e64a','Update Color Palette','Refresh primary and secondary brand colors.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('9be08592-f0cb-46c1-add2-5bda2c25aa59','1af024f6-0bc5-48ef-9cc3-b733dc442758','Prepare Welcome Kit','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('9c943799-5e49-4902-9a47-9de4cd03fb24','047634d9-69b9-4f8f-916a-3688ad03e64a','Create Mobile Navigation Bar','Draft responsive navigation for smaller screens.',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('9f9efc61-b3f7-421b-bcb0-f1d361c3326f','47b3e780-2bf0-447f-a0a6-27c65dd74941','Redesign Dashboard Layout','Improve widget placement for better data visibility.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('a1b6ae57-8556-4394-993f-843ab7f28168','6e267d79-d23f-46ce-8096-27c22140053e','Design Product Detail Page Template','Include image galleries, size selectors, and add to cart buttons.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('a95916d6-8fd9-44f4-ba0c-a2c20f2dc07c','88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','Fix Memory Leak In Dashboard Chart Rendering','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-25 15:02:40',0,NULL),('a9fd5561-ee90-4989-a35c-77ae578671bb','bcc7a95d-ef5d-4ce0-b555-e52dbf818211','prototyping ','',1,NULL,'b1818d22-b69b-11f1-b60e-bce92fbf939a','2026-09-22 15:46:34','2026-09-22 15:46:34',0,NULL),('aa53d51e-53b3-49aa-91a0-c73b83d11bbb','5b820954-c085-49c5-b39d-c7592ab34380','Order Checkout Workflow','Verify the end-to-end purchasing process.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('ad3d0544-b45b-4f5e-9f55-9c58a5cda671','137e9a89-8fe9-49c2-bf92-a96fb35af6df','Sketch Low-fi Wireframes For Product Detail Page','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('b742b4fb-5e3c-4cc8-bf86-27bbea2aab2e','445d5256-8de5-41d0-ad62-edbfab5bfaa2','Implement Shopping Cart Functionality','Allow users to add, remove, and update clothing items.',2,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('b77433e3-d5bc-4cdd-befa-f3ff1dabdcc5','8aa72e74-6311-4b3c-a539-36c2bba732ac','Drag and drop functionality','Test card movement across different board columns.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-11-21 17:09:19',0,NULL),('ba7973e9-8525-464f-9c0a-97d8f94f8592','d6a86314-28ef-423f-9788-28cd0e09d9b5','Finalize Manufacturing Order Quantities','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('bb30727b-35dd-4e7a-82f8-8ec84273255e','c679890b-31e2-4a42-a5f6-bee6714c29a4','Design High-fidelity Ui And Branding Assets','Produce polished visual designs, banners, and typography for the website.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('bddd4d63-73ae-40c1-b99d-80a65ba38def','72179e06-3c44-4e28-a6d1-7694f39d8565','Research AI recommendation models','Evaluate NLP libraries for task automation.',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-10-18 18:16:13',0,NULL),('be91f8af-fb18-472e-a1c2-331ccc5a5768','e32b60df-a07e-42b0-9c22-cd6b4cd61478','Budget Validation','Ensure expenditures align with initial projections.',1,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('c1ed74d4-7430-4b77-b4d1-901c1946a9ba','6038224c-93c2-49bd-af7b-aeee00e27c0b','Stakeholder Engagement Meetings','Discuss project timelines with all departments.',2,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('c3b79a04-4b44-4c9b-a122-8e0665c7487f','3cad350e-4dc0-47a4-92a7-9e4c27c5f078','Day 1 Orientation Completed','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-22 15:33:41',1,'2026-11-22 15:33:42'),('c77a196a-e3e5-4dba-93a5-8d03027a043c','382df8de-b324-4e9c-8e17-85d8b257c88c','Run hallucination stress tests','Measure the frequency of incorrect or fabricated information output.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('cce1374d-cf8a-4e42-b5f2-0c7d55e44e61','c9e53cc8-b2c2-4580-814b-d86a565e7d78','Setup project repository','Initialize GitHub repo with standard configuration and dependencies.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-16 18:35:06','2026-10-16 18:35:06',0,NULL),('ccfab996-b079-45d8-85a4-9ea8b9a0231b','4f69cba2-827a-469d-a071-4acca0f71cad','Create First-round Samples','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('d12fa7c7-d014-46c3-971b-bfe4111f6984','639f6829-e99f-4b7e-bde3-038adac216c9','Build REST API endpoints','Develop core CRUD operations for Kanban lists.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-10-18 18:16:13','2026-10-18 18:16:13',0,NULL),('d23c4aef-ef2a-460b-873e-df3ec1621480','44ec7d73-c458-44dc-b07a-c8e4d4c65c86','Bug Bash And Regression Testing','Identify and log UI glitches and API errors.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:08:40','2026-11-21 17:08:40',0,NULL),('d2bb0e88-890f-485a-8648-bc521dfbccab','c679890b-31e2-4a42-a5f6-bee6714c29a4','Create Wireframes And Site Architecture','Map out the user journey from homepage to checkout with low-fidelity wireframes.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('d2e5d250-c020-437d-9dd2-e17017cba558','d8259572-5812-4936-8216-f52e47fa8a6e','Audit Competitor Mobile App Ui/ux Trends','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('d3693e1c-eddf-4451-ac25-dc84046d3e6f','6038224c-93c2-49bd-af7b-aeee00e27c0b','Draft Project Requirements','Document technical needs for the system.',1,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('d581af76-1f93-496e-9ba0-7fcd63759e44','88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','Implement Oauth2 Login Flow','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-25 15:02:38',0,NULL),('d60b366d-94d0-4329-b343-073ab8598f2e','906eb4ea-9187-49b0-a6cb-e83665b526ad','Review Customer Support Escalation Tickets And Bug Backlog For Release','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-21 09:29:50','2026-12-21 09:29:50',0,NULL),('d68aea2c-b1b9-4c1e-8695-bb3fe951a529','78249f47-e80b-4884-8661-08ece5076193','Conduct Design Qa Review With Frontend Engineers','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('d6d7c52e-44c1-490a-8b4c-5ea172df9489','d6a86314-28ef-423f-9788-28cd0e09d9b5','Monitor Quality Control During Assembly','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('d77c4f1f-6ec8-4da2-bc55-6961b7e186d4','51185c8c-d5c5-4d20-b9e8-972898eb42f5','Perform Final Garment Inspection','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-27 15:24:31',0,NULL),('d8d8094e-7dce-47a3-a2e4-32565dd899e6','70eca6d2-39c8-49a8-a59d-6976104e3f45','Setup Ci/cd Pipeline For Staging Environment','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:30','2026-12-14 17:34:30',0,NULL),('dc1fdd75-1d3f-4f25-b28e-33780a823526','b08f43d6-7543-49ff-b52f-1cb0439816a4','Payment Gateway Integration','Connect Stripe API for processing secure payments.',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('e06920d0-ff7f-43a7-b81f-7766b0ec25ae','a666f636-e3f5-40c8-bd46-9cced938c8b8','Perform Cross-browser Compatibility Testing','Check website performance on Chrome, Safari, and Firefox.',0,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('e29ae14b-5966-4737-9932-5ba495076362','d8918ac4-477b-4ff4-bc98-6db8b6e323f1','Design High-fidelity Desktop Homepage Mockups','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('e484d3e0-f487-46a7-a63e-167a461cb9a3','6038224c-93c2-49bd-af7b-aeee00e27c0b','Market Research Analysis','Gather data on current retail trends.',0,NULL,'6aeea7e1-e8e8-4361-8183-3c1a989b53e7','2026-12-11 18:05:37','2026-12-11 18:05:37',0,NULL),('e55cde2c-a44c-4ed5-ae54-7655ce07e875','906eb4ea-9187-49b0-a6cb-e83665b526ad','Define Q3 Hiring Needs And Budget','Collaborate with department heads to finalize headcount and role requirements for the quarter.',0,'2026-12-17 18:30:00','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:12','2026-12-25 15:12:23',1,'2026-12-12 07:18:35'),('e6a9c994-6fc1-4022-b9fd-10a815f31e99','b75972b3-4e23-4d21-a005-f1a4143832eb','Schedule Technical Interviews','Coordinate with engineering leads to set up interview slots for shortlisted applicants.',4,NULL,'6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:16:18','2026-12-12 07:16:18',0,NULL),('e76fc942-92ad-4e8b-a8cf-12a042bc359e','14c7bd50-243b-414c-a0ff-01944776e0a3','Configure Product Catalog And Inventory','Upload product listings with high-resolution photos, sizing charts, and pricing.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('ec13af58-6839-4cc7-b5ab-16732d320f1c','47b3e780-2bf0-447f-a0a6-27c65dd74941','Build Design System Components','Standardize buttons, inputs, and cards in Figma.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:19','2026-12-11 17:25:19',0,NULL),('f0b6620f-210e-4067-8365-342826bf586f','14c7bd50-243b-414c-a0ff-01944776e0a3','Integrate Payment Gateways And Shipping','Ensure secure checkout and accurate shipping rate calculations.',2,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:25:38','2026-11-22 07:25:38',0,NULL),('f5a1d6de-3cbb-4ce0-897b-9f73be939cef','137e9a89-8fe9-49c2-bf92-a96fb35af6df','Design Checkout Flow Skeleton','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 03:34:21','2026-12-26 03:34:21',0,NULL),('f5c58e6c-3e7b-45d5-892d-a8e973cc3655','62d13f61-aca2-4cab-8be4-ad97fe652e0a','Prepare First-week Agenda','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('f5df6325-4aa9-403a-a6e3-fe572e0b54d2','a666f636-e3f5-40c8-bd46-9cced938c8b8','Run Test Checkout Transactions','Verify that payment processing and order confirmation emails work correctly.',1,NULL,'9ea498de-e643-11f1-9182-bce92fbf939a','2026-11-22 07:27:52','2026-11-22 07:27:52',0,NULL),('f9cedbc1-14a9-42a6-a59a-d760cc1c7f62','b08f43d6-7543-49ff-b52f-1cb0439816a4','Shopping Cart Logic','Develop functionality to add and remove items.',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-20 16:24:09','2026-11-20 16:24:09',0,NULL),('fbaf9ed3-e9f4-4a5d-8324-8a8bbffacbed','17080448-39d0-4f0b-9976-7a408ac81168','Finalize Policy Documents','',1,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-21 17:09:35','2026-11-21 17:09:35',0,NULL),('fc0f5f8d-b5f1-43e2-96f6-3bb7c6229e9e','4f69cba2-827a-469d-a071-4acca0f71cad','Conduct Fit Session And Adjust Patterns','',2,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-22 15:29:11','2026-11-22 15:29:11',0,NULL),('fd8c2152-05f4-4010-9b1e-b6ec42eca80a','22a22ba9-582a-4bb5-81f7-b367f93e9227','Refactor User Authentication Service','',0,NULL,'5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-14 17:34:29','2026-12-25 15:02:25',0,NULL);
/*!40000 ALTER TABLE `cards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `checklist_items`
--

DROP TABLE IF EXISTS `checklist_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `checklist_items` (
  `id` char(36) NOT NULL,
  `card_id` char(36) NOT NULL,
  `text` varchar(255) NOT NULL,
  `is_done` tinyint(1) DEFAULT '0',
  `position` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `checklist_items_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `checklist_items`
--

LOCK TABLES `checklist_items` WRITE;
/*!40000 ALTER TABLE `checklist_items` DISABLE KEYS */;
INSERT INTO `checklist_items` VALUES ('03fcf029-29bd-4180-abc0-84e8ac32df8f','712e719e-9b23-490c-8e23-44b6cc9d2e77','Define brand guidelines',0,0,'2026-11-22 07:25:38'),('0a298816-bf89-4d61-9824-5cd0a67a8a37','e55cde2c-a44c-4ed5-ae54-7655ce07e875','Approve budget with finance',0,1,'2026-12-12 07:16:12'),('106691b6-15e2-468c-87c3-3dadf9cebd30','53fb2969-6702-40e4-9b03-e823171d5b66','Implement homepage banner',0,0,'2026-11-22 07:25:38'),('16cda755-d46f-4535-947a-2650bd2966fd','e76fc942-92ad-4e8b-a8cf-12a042bc359e','Write product descriptions',0,1,'2026-11-22 07:25:38'),('1801ea84-ab58-4eab-8661-aa84a4b1f887','6bf4f0ad-4a66-43e5-be19-f8f40a08fdd1','Install Google Analytics / Meta Pixel',0,0,'2026-11-22 07:25:38'),('2357eddd-db4b-4696-968b-3f51c282884b','963ae299-6bf5-420b-ba9e-a9d71962d821','Test live redirects',0,2,'2026-11-22 07:25:38'),('27240f74-24ab-4363-aae8-30fa4565ac01','f0b6620f-210e-4067-8365-342826bf586f','Configure shipping zones and rates',0,2,'2026-11-22 07:25:38'),('272e3761-e588-43ce-8e4d-fc748e61e196','0ad52fc0-9677-40d3-9740-db1f6c81e189','Setup domain name',0,2,'2026-11-22 07:25:38'),('2b790e72-d8a5-40fe-96c8-41b6325af07f','324c66c6-8b7f-45c0-905e-8630403a81c8','Identify core data entities and attributes',0,0,'2026-11-27 10:12:00'),('2c570170-9201-42ac-a9b9-da8a8165d23e','972123f1-6b15-4bad-a76f-579e9bd04a71','Verify inventory deduction',0,2,'2026-11-22 07:25:38'),('31c3b8aa-4e67-41ce-a20c-84c18db5cbe1','712e719e-9b23-490c-8e23-44b6cc9d2e77','Determine product categories',0,2,'2026-11-22 07:25:38'),('32a6f372-dc7d-43ef-8957-94b848c79fb3','e55cde2c-a44c-4ed5-ae54-7655ce07e875','Review team capacity',0,0,'2026-12-12 07:16:12'),('38272265-cac7-4e6f-b11b-256108ba5ff6','4b62065d-1a2c-4ad4-8db7-e84dba9e855d','Check loading speeds',0,2,'2026-11-22 07:25:38'),('3f50bfc4-f358-408e-844c-72f81925f947','d2bb0e88-890f-485a-8648-bc521dfbccab','Homepage layout',0,0,'2026-11-22 07:25:38'),('401a0093-a9bc-46d2-9021-545f79094741','76845d30-d200-48dc-aba5-855dea26d523','Design high-fidelity onboarding screens',0,0,'2026-12-11 17:26:05'),('40d89f9e-05f4-4522-b3d4-fe6ce182c9da','e76fc942-92ad-4e8b-a8cf-12a042bc359e','Add product photography',0,0,'2026-11-22 07:25:38'),('44e6abca-3013-4e19-851f-3df0a6c9372f','972123f1-6b15-4bad-a76f-579e9bd04a71','Test credit card payment',0,0,'2026-11-22 07:25:38'),('47b846ee-7100-41f8-b8df-a57cc7b6d70c','79515c2b-36a9-4879-9fc4-79b6ab6cc171','Design brand logo and usage guidelines',0,0,'2026-11-22 07:57:18'),('4c42ac0a-1fa8-4c53-a3a3-297d92839311','324c66c6-8b7f-45c0-905e-8630403a81c8','Review schema for performance and indexing',0,0,'2026-11-27 10:12:01'),('4e6c13d6-d4c6-4a44-9abb-5a53336d6d59','48fc63f4-7208-4dff-95ab-d98c5c56ff09','Test email automation',0,2,'2026-12-12 07:16:12'),('4f5048eb-c201-45fc-a91b-9353d033b1f0','f0b6620f-210e-4067-8365-342826bf586f','Set up tax calculation',0,1,'2026-11-22 07:25:38'),('5786532b-f01d-46aa-a34a-089fdbb92618','09f00fe0-798d-44ca-bffe-8d3125c5065b','Provision email and tool accounts',0,1,'2026-12-12 07:16:12'),('640e7fc4-d3f1-4d30-929c-baf94a162761','53fb2969-6702-40e4-9b03-e823171d5b66','Build navigation menu',0,1,'2026-11-22 07:25:38'),('64e60e29-8816-40c4-a6cf-7d9a6433e4fa','76845d30-d200-48dc-aba5-855dea26d523','Research competing user onboarding flows',0,0,'2026-12-11 17:26:03'),('6663f972-e52b-4857-9773-db2ea2618036','e76fc942-92ad-4e8b-a8cf-12a042bc359e','Configure inventory counts',0,3,'2026-11-22 07:25:38'),('69f1c092-937c-4f6f-b4db-9f9a7e3730ee','09f00fe0-798d-44ca-bffe-8d3125c5065b','Create onboarding schedule',0,2,'2026-12-12 07:16:12'),('6b169a39-dae4-492b-ab3f-073e03376ce2','79515c2b-36a9-4879-9fc4-79b6ab6cc171','Research competitor color palettes and typography',0,0,'2026-11-22 07:57:15'),('6bd7a565-2033-4351-96c7-d569e12d4e44','d2bb0e88-890f-485a-8648-bc521dfbccab','Product category pages',0,1,'2026-11-22 07:25:38'),('6c5f061c-a6e5-4b6e-9672-f407f144a506','972123f1-6b15-4bad-a76f-579e9bd04a71','Test order confirmation emails',0,1,'2026-11-22 07:25:38'),('6ea16b3b-f513-4d49-8e60-5496639c234a','76845d30-d200-48dc-aba5-855dea26d523','Sketch low-fidelity wireframe concepts',0,0,'2026-12-11 17:26:04'),('7dd7f000-de6a-4e0d-90c2-00527e9b5a46','324c66c6-8b7f-45c0-905e-8630403a81c8','Define primary and foreign key relationships',0,0,'2026-11-27 10:12:01'),('7e58e9fb-82e3-496f-b09b-c4b340b71371','d2bb0e88-890f-485a-8648-bc521dfbccab','Checkout flow',0,3,'2026-11-22 07:25:38'),('835f6227-0c62-4430-9eb9-edaa1929cbea','0ad52fc0-9677-40d3-9740-db1f6c81e189','Compare platform fees',0,0,'2026-11-22 07:25:38'),('84168316-f0e0-440c-876c-2aa0df3be621','f0b6620f-210e-4067-8365-342826bf586f','Connect Stripe/PayPal',0,0,'2026-11-22 07:25:38'),('883abd41-dc22-4d79-97c1-09d9f7b3fd52','1e6d149e-6f23-4e64-9539-47b88c53cbcb','Design password recovery screen',0,0,'2026-10-18 18:22:16'),('8ebbb018-402b-4b1c-882e-e9c10782838d','6bf4f0ad-4a66-43e5-be19-f8f40a08fdd1','Post store launch on social media',0,2,'2026-11-22 07:25:38'),('9690f65c-7731-4d89-a673-4c8f9ddcc2d1','bb30727b-35dd-4e7a-82f8-8ec84273255e','Create mobile-responsive designs',0,2,'2026-11-22 07:25:38'),('9ce91303-ea1a-459a-945a-c0eb6ace0421','324c66c6-8b7f-45c0-905e-8630403a81c8','Normalize tables to third normal form',0,0,'2026-11-27 10:12:01'),('9e296248-d955-4839-934b-cee9b9f91b4c','bb30727b-35dd-4e7a-82f8-8ec84273255e','Design logos and banners',0,0,'2026-11-22 07:25:38'),('9fec95e6-a26a-4424-8a8e-bc38c43be8e0','bb30727b-35dd-4e7a-82f8-8ec84273255e','Select color palette and fonts',0,1,'2026-11-22 07:25:38'),('a16be02f-2d80-434a-a6b3-20813e104aa0','79515c2b-36a9-4879-9fc4-79b6ab6cc171','Select primary and secondary brand colors',0,0,'2026-11-22 07:57:17'),('a646b323-f55f-4859-b510-71f881d6866f','e55cde2c-a44c-4ed5-ae54-7655ce07e875','Draft job descriptions',0,2,'2026-12-12 07:16:12'),('a73fef05-af48-4a49-92c5-8c55700e3111','963ae299-6bf5-420b-ba9e-a9d71962d821','Verify active SSL certificate',0,1,'2026-11-22 07:25:38'),('ac506dd3-c37a-49a7-89ee-4c6f6761f4f6','1e6d149e-6f23-4e64-9539-47b88c53cbcb','Define user authentication requirements',0,0,'2026-10-18 18:22:18'),('aece640b-b0b4-4e6d-89cb-3db7760d5788','4b62065d-1a2c-4ad4-8db7-e84dba9e855d','Test on Safari, Chrome, and Firefox',0,1,'2026-11-22 07:25:38'),('ba7681cb-6a49-4bba-9338-b37da2073160','48fc63f4-7208-4dff-95ab-d98c5c56ff09','Update job postings',0,0,'2026-12-12 07:16:12'),('c725fe44-bb61-4a7c-ac70-55dca512732f','09f00fe0-798d-44ca-bffe-8d3125c5065b','Order laptop and equipment',0,0,'2026-12-12 07:16:12'),('c89b6059-1fd5-4e79-a535-2bd51447c9c8','1e6d149e-6f23-4e64-9539-47b88c53cbcb','Draft login and signup wireframes',0,0,'2026-10-18 18:22:15'),('d436305d-15a5-4244-9821-7cdc69acfeb5','4b62065d-1a2c-4ad4-8db7-e84dba9e855d','Test on iOS and Android',0,0,'2026-11-22 07:25:38'),('d5a80808-bb75-4095-a86b-53c340142d0b','963ae299-6bf5-420b-ba9e-a9d71962d821','Point DNS to new store',0,0,'2026-11-22 07:25:38'),('da51ccd9-a320-42e7-a239-64df0c7c8439','1e6d149e-6f23-4e64-9539-47b88c53cbcb','Review wireframes with team',0,0,'2026-10-18 18:22:17'),('dcea24a7-ad54-482f-9901-b39f50bf5035','712e719e-9b23-490c-8e23-44b6cc9d2e77','Analyze competitors',0,1,'2026-11-22 07:25:38'),('e0f1ad25-7c74-4d0c-ac71-3650feecfffd','79515c2b-36a9-4879-9fc4-79b6ab6cc171','Choose primary and secondary font families',0,0,'2026-11-22 07:57:18'),('e1a16976-76b2-423b-82e9-73c11f4b95af','0ad52fc0-9677-40d3-9740-db1f6c81e189','Check payment gateway integrations',0,1,'2026-11-22 07:25:38'),('e1e03688-d8de-40c7-aa1d-996427d3a502','79515c2b-36a9-4879-9fc4-79b6ab6cc171','Compile rules into a style guide document',0,0,'2026-11-22 07:57:19'),('e9643585-31b8-48f7-937e-6edd5b82241e','48fc63f4-7208-4dff-95ab-d98c5c56ff09','Set up scorecards for interviewers',0,1,'2026-12-12 07:16:12'),('eacbc0b3-cb92-4d2d-8d82-d3e9db77a2d8','53fb2969-6702-40e4-9b03-e823171d5b66','Create footer and contact page',0,2,'2026-11-22 07:25:38'),('f59ee736-8cfc-4c29-8944-bef2d9e7fc69','e76fc942-92ad-4e8b-a8cf-12a042bc359e','Set up size and color variants',0,2,'2026-11-22 07:25:38'),('f67d8693-3277-4488-a45f-d6742d421814','d2bb0e88-890f-485a-8648-bc521dfbccab','Product detail page',0,2,'2026-11-22 07:25:38'),('f9b937e6-5507-4514-9b6c-f892e7c2ee74','6bf4f0ad-4a66-43e5-be19-f8f40a08fdd1','Send launch email to subscribers',0,1,'2026-11-22 07:25:38');
/*!40000 ALTER TABLE `checklist_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` char(36) NOT NULL,
  `card_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `text` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `card_id` (`card_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES ('14ed4110-fc3a-4757-a1ea-064498651491','e55cde2c-a44c-4ed5-ae54-7655ce07e875','6c404293-282d-4abd-b4f3-58887d80c38c','asd','2026-12-12 07:16:54'),('60b960e2-22a2-4322-bbbe-f14f7a3a015d','76845d30-d200-48dc-aba5-855dea26d523','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','check all reports','2026-12-12 07:07:19'),('b74b34d9-dd03-4003-8844-5f3fa7feaabc','76845d30-d200-48dc-aba5-855dea26d523','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','how i desgin the protyping','2026-12-12 07:07:32'),('c6e43f8b-2374-478d-9541-58bdcc73143a','e55cde2c-a44c-4ed5-ae54-7655ce07e875','6c404293-282d-4abd-b4f3-58887d80c38c','asd','2026-12-12 07:16:54'),('d7fa862b-aa77-44f4-b853-dc42ad8f674e','e55cde2c-a44c-4ed5-ae54-7655ce07e875','6c404293-282d-4abd-b4f3-58887d80c38c','ayush bahuguna','2026-12-12 07:16:53'),('df75e10f-2bc4-4f78-b1db-f3886c3d1e3c','e55cde2c-a44c-4ed5-ae54-7655ce07e875','6c404293-282d-4abd-b4f3-58887d80c38c','asd','2026-12-12 07:16:54');
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invites`
--

DROP TABLE IF EXISTS `invites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invites` (
  `id` char(36) NOT NULL,
  `workspace_id` char(36) NOT NULL,
  `invited_by` char(36) NOT NULL,
  `invited_user_id` char(36) NOT NULL,
  `status` enum('pending','accepted','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `responded_at` timestamp NULL DEFAULT NULL,
  `board_id` char(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `workspace_id` (`workspace_id`),
  KEY `invited_by` (`invited_by`),
  KEY `invited_user_id` (`invited_user_id`),
  KEY `board_id` (`board_id`),
  CONSTRAINT `invites_ibfk_1` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE,
  CONSTRAINT `invites_ibfk_2` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `invites_ibfk_3` FOREIGN KEY (`invited_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `invites_ibfk_4` FOREIGN KEY (`board_id`) REFERENCES `boards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invites`
--

LOCK TABLES `invites` WRITE;
/*!40000 ALTER TABLE `invites` DISABLE KEYS */;
INSERT INTO `invites` VALUES ('12352bc2-76d6-4d37-a49f-4922d7fb53a9','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','accepted','2026-12-12 07:22:33',NULL,'d9f80616-813d-4051-ac5c-bc02771f85c3'),('25e067a8-6141-4dff-9c61-784a13118786','b1842725-b69b-11f1-b60e-bce92fbf939a','b1818d22-b69b-11f1-b60e-bce92fbf939a','b1818d22-b69b-11f1-b60e-bce92fbf939a','accepted','2026-09-22 15:47:07',NULL,NULL),('28b61451-778d-4946-b17f-cbae88ee8e2b','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','accepted','2026-12-12 07:21:52',NULL,'d9f80616-813d-4051-ac5c-bc02771f85c3'),('439d3bf1-d34e-4a17-8e8e-afcce14b01f1','737ee25b-f5fb-11f1-aab9-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','7e724425-af38-11f1-87a4-bce92fbf939a','accepted','2026-12-12 07:24:16',NULL,'f3e6b174-be32-4efa-bbe6-df9525260f1e'),('62a14d92-fea0-47c8-b551-de3c8a54bc3b','737ee25b-f5fb-11f1-aab9-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','accepted','2026-12-12 07:24:06',NULL,'f3e6b174-be32-4efa-bbe6-df9525260f1e'),('64f871bb-b434-4141-ae6d-ed575dde8175','be440359-bc34-11f1-b226-bce92fbf939a','bd968448-bc34-11f1-b226-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','accepted','2026-10-01 06:21:59',NULL,NULL),('b4640677-450a-437b-9df3-dff6c0e2df45','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','b6750aa8-aff2-11f1-87a4-bce92fbf939a','pending','2026-12-11 17:27:44',NULL,'d9f80616-813d-4051-ac5c-bc02771f85c3'),('b6ce4d53-dee4-4ec8-bc45-c84627feaefb','737ee25b-f5fb-11f1-aab9-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','7e724425-af38-11f1-87a4-bce92fbf939a','accepted','2026-12-12 07:24:39',NULL,'f3e6b174-be32-4efa-bbe6-df9525260f1e'),('d26c163e-a7e9-43a1-8713-22a34f111459','6024580e-b04c-11f1-a635-bce92fbf939a','7e724425-af38-11f1-87a4-bce92fbf939a','7e724425-af38-11f1-87a4-bce92fbf939a','pending','2026-09-22 05:04:15',NULL,NULL);
/*!40000 ALTER TABLE `invites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lists`
--

DROP TABLE IF EXISTS `lists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lists` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `board_id` char(36) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `position` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `board_id` (`board_id`),
  CONSTRAINT `lists_ibfk_1` FOREIGN KEY (`board_id`) REFERENCES `boards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lists`
--

LOCK TABLES `lists` WRITE;
/*!40000 ALTER TABLE `lists` DISABLE KEYS */;
INSERT INTO `lists` VALUES ('047634d9-69b9-4f8f-916a-3688ad03e64a','d9f80616-813d-4051-ac5c-bc02771f85c3','Backlog',0),('095b9e0f-c3fc-4b5b-ba3d-daf1f37fed08','8d322fa7-139e-4326-b869-244809c767fc','In Progress',1),('137e9a89-8fe9-49c2-bf92-a96fb35af6df','5d53479c-3061-4c75-8094-3a323b7f2657','Wireframes',1),('14c7bd50-243b-414c-a0ff-01944776e0a3','3f62d75b-b644-408c-9a85-d066063069e5','Development',2),('17080448-39d0-4f0b-9976-7a408ac81168','a05bfe1a-8d95-4e13-9759-340ef6420e8e','Ready',2),('1af024f6-0bc5-48ef-9cc3-b733dc442758','a05bfe1a-8d95-4e13-9759-340ef6420e8e','To Prepare',0),('22a22ba9-582a-4bb5-81f7-b367f93e9227','6bb2b557-e0c5-4cee-9586-be8eab7348cd','In Progress',1),('2374eb6b-2c45-4112-a7d4-04573ac59355','7e4753dd-5a3d-456f-af6a-d3d0e8123ccb','In Progress',1),('246bd805-c4b5-4d9a-873a-c11d035475d7','1d66579d-9893-4888-bdcb-d22a66111243','In Progress',1),('248ba0b6-c485-4ff0-bd9f-d6dcbf8e59ed','40944b78-4127-4194-a81a-916b2cb16b92','Backlog',0),('2ca15c2f-c41f-46ac-a123-f8ab686162b5','13852100-ec62-4dab-ba18-fa54085e4fff','In Progress',1),('382df8de-b324-4e9c-8e17-85d8b257c88c','0ffc4f6b-4d60-4850-b6cf-262f0d11836d','Testing',2),('3cad350e-4dc0-47a4-92a7-9e4c27c5f078','a05bfe1a-8d95-4e13-9759-340ef6420e8e','Completed',3),('3f6a8ec6-7d1a-4c70-a192-d221c617f56c','13341770-0098-40b5-a5b0-b704b0ce9952','In Progress',1),('41c9a33d-b797-4fa3-9874-6aa7cda53dd1','1d66579d-9893-4888-bdcb-d22a66111243','To Do',0),('445d5256-8de5-41d0-ad62-edbfab5bfaa2','13a5de6f-a006-4649-a2b9-473600e37a80','Development',2),('44ec7d73-c458-44dc-b07a-c8e4d4c65c86','a8664d87-8dfa-4856-8f07-925f9a4cc867','Qa',4),('47b3e780-2bf0-447f-a0a6-27c65dd74941','d9f80616-813d-4051-ac5c-bc02771f85c3','In Progress',1),('4b474a61-6459-4a81-8fda-06084ff91aef','13a5de6f-a006-4649-a2b9-473600e37a80','Backlog',0),('4da649f5-c1e9-4bd9-98d4-76bd488f3765','13341770-0098-40b5-a5b0-b704b0ce9952','To Do',0),('4e68fba4-1e0d-498e-87a2-8f27f78cc0b6','7de0f94f-6cf6-442e-854c-5d253fcc2fda','Design & Concept',0),('4f69cba2-827a-469d-a071-4acca0f71cad','7de0f94f-6cf6-442e-854c-5d253fcc2fda','Prototyping',1),('502463b8-5f1d-4c2f-8372-ab68fc5f8692','7e4753dd-5a3d-456f-af6a-d3d0e8123ccb','Done',2),('51185c8c-d5c5-4d20-b9e8-972898eb42f5','7de0f94f-6cf6-442e-854c-5d253fcc2fda','Done',4),('520f52b8-e66b-419a-9366-daf8d4e4474d','6bb2b557-e0c5-4cee-9586-be8eab7348cd','Backlog',0),('544a6e0d-f35c-4f55-aa98-c18d4adb176d','8d9d6dc1-a5d5-4b49-ad3a-d38ada7610d4','To Do',0),('5b820954-c085-49c5-b39d-c7592ab34380','2fafbbb3-5e52-4da3-b14c-bdf0b00af2bb','Testing',2),('6038224c-93c2-49bd-af7b-aeee00e27c0b','40944b78-4127-4194-a81a-916b2cb16b92','In Progress',1),('619b74dc-c32d-479f-b9af-ca5caccf8e46','3f62d75b-b644-408c-9a85-d066063069e5','Testing & Qa',3),('62d13f61-aca2-4cab-8be4-ad97fe652e0a','a05bfe1a-8d95-4e13-9759-340ef6420e8e','In Progress',1),('63914e7d-d283-4bcc-86b0-c46a59e455a8','d9f80616-813d-4051-ac5c-bc02771f85c3','Review',2),('639f6829-e99f-4b7e-bde3-038adac216c9','a8664d87-8dfa-4856-8f07-925f9a4cc867','In Progress',1),('6c5e1979-968f-4781-84b2-b0a0802af118','a8664d87-8dfa-4856-8f07-925f9a4cc867','Review',2),('6d1e7487-0e8c-43fe-af12-24247cfeba53','1d66579d-9893-4888-bdcb-d22a66111243','Done',2),('6e267d79-d23f-46ce-8096-27c22140053e','13a5de6f-a006-4649-a2b9-473600e37a80','Design',1),('702e840b-e975-4c9e-86cc-a55467fdd100','f15f2e3f-ce65-4b0a-9c39-34268754ae0a','To Do',0),('70eca6d2-39c8-49a8-a59d-6976104e3f45','6bb2b557-e0c5-4cee-9586-be8eab7348cd','Done',3),('72179e06-3c44-4e28-a6d1-7694f39d8565','a8664d87-8dfa-4856-8f07-925f9a4cc867','Backlog',0),('728d2beb-bb1e-40cc-b877-053c6f4f2bbd','f15f2e3f-ce65-4b0a-9c39-34268754ae0a','In Progress',1),('78249f47-e80b-4884-8661-08ece5076193','5d53479c-3061-4c75-8094-3a323b7f2657','Handoff',3),('7b8a3153-5e60-4b36-88c6-4b766795075c','2fafbbb3-5e52-4da3-b14c-bdf0b00af2bb','Backlog',0),('7df0d227-91b1-4322-b54c-5d134d6227f2','a8664d87-8dfa-4856-8f07-925f9a4cc867','Code Review',5),('830f4a34-b805-482d-853b-0dc8a742ed5e','f15f2e3f-ce65-4b0a-9c39-34268754ae0a','Done',2),('847295ea-5c2f-40e9-a79e-f62816e4857e','3f62d75b-b644-408c-9a85-d066063069e5','Done',5),('88229e69-14fc-4a5a-8b1c-c7dbfb38c3c7','6bb2b557-e0c5-4cee-9586-be8eab7348cd','Code Review',2),('8aa72e74-6311-4b3c-a539-36c2bba732ac','a8664d87-8dfa-4856-8f07-925f9a4cc867','Done',3),('8dfe1fff-e912-44dd-ad6a-197ed4b85a04','13852100-ec62-4dab-ba18-fa54085e4fff','To Do',0),('906eb4ea-9187-49b0-a6cb-e83665b526ad','f3e6b174-be32-4efa-bbe6-df9525260f1e','Code Review',3),('93eb0f47-97a8-477e-a678-f32343de7888','40944b78-4127-4194-a81a-916b2cb16b92','Done',3),('9815e645-b2a9-4ae5-9443-24907a0bddaa','8d9d6dc1-a5d5-4b49-ad3a-d38ada7610d4','Done',2),('a666f636-e3f5-40c8-bd46-9cced938c8b8','13a5de6f-a006-4649-a2b9-473600e37a80','Testing',3),('acd75ba5-9ccc-48f2-b6ec-e5f651ddaf89','3f62d75b-b644-408c-9a85-d066063069e5','Launch & Deployment',4),('ad2c140e-a62a-454b-85df-417f34d8aa76','13a5de6f-a006-4649-a2b9-473600e37a80','Launched',4),('b08f43d6-7543-49ff-b52f-1cb0439816a4','2fafbbb3-5e52-4da3-b14c-bdf0b00af2bb','In Progress',1),('b2e1e228-2ce8-45f6-9e67-e204d2cffc2d','8d322fa7-139e-4326-b869-244809c767fc','To Do',0),('b6256f50-7fab-4218-bdc8-8766e86bfc0c','3f62d75b-b644-408c-9a85-d066063069e5','Planning & Strategy',0),('b75972b3-4e23-4d21-a005-f1a4143832eb','f3e6b174-be32-4efa-bbe6-df9525260f1e','To Do',0),('bcc7a95d-ef5d-4ce0-b555-e52dbf818211','bb5ecfb1-b69c-11f1-b60e-bce92fbf939a','ux dezgin',0),('c0bbf002-6cd9-493e-aeb7-275763844da3','8d9d6dc1-a5d5-4b49-ad3a-d38ada7610d4','In Progress',1),('c679890b-31e2-4a42-a5f6-bee6714c29a4','3f62d75b-b644-408c-9a85-d066063069e5','Design & Ui/ux',1),('c98828b2-3b88-417c-9513-85f06004c16f','0ffc4f6b-4d60-4850-b6cf-262f0d11836d','Backlog',0),('c9e53cc8-b2c2-4580-814b-d86a565e7d78','0ffc4f6b-4d60-4850-b6cf-262f0d11836d','Done',3),('cfbda08c-725b-4c41-bbf7-9cb2fe8472df','8d322fa7-139e-4326-b869-244809c767fc','Done',2),('d6a86314-28ef-423f-9788-28cd0e09d9b5','7de0f94f-6cf6-442e-854c-5d253fcc2fda','Production',2),('d8259572-5812-4936-8216-f52e47fa8a6e','5d53479c-3061-4c75-8094-3a323b7f2657','Concept & Mood',0),('d8918ac4-477b-4ff4-bc98-6db8b6e323f1','5d53479c-3061-4c75-8094-3a323b7f2657','Ui Design',2),('d9135024-216e-4139-9af4-0cbe9cd925b9','0ffc4f6b-4d60-4850-b6cf-262f0d11836d','In Progress',1),('e09476ca-f03f-4c77-a3b4-a6fa1d20cd50','7e4753dd-5a3d-456f-af6a-d3d0e8123ccb','To Do',0),('e2977703-c5fb-4fed-9128-b3bf70a691c9','d9f80616-813d-4051-ac5c-bc02771f85c3','Done',3),('e32b60df-a07e-42b0-9c22-cd6b4cd61478','40944b78-4127-4194-a81a-916b2cb16b92','Review',2),('e895ec08-1a17-4d6f-875b-4386ed7954a1','13852100-ec62-4dab-ba18-fa54085e4fff','Done',2),('e8d030b8-21b6-413d-9c00-66657b287db5','7de0f94f-6cf6-442e-854c-5d253fcc2fda','Quality Check & Inventory',3),('ebcf1d23-8a6a-43dd-b269-d6ab68692f57','2fafbbb3-5e52-4da3-b14c-bdf0b00af2bb','Done',3),('ed6421dd-cba8-48a2-8a28-075df8a5cf9f','13341770-0098-40b5-a5b0-b704b0ce9952','Done',2);
/*!40000 ALTER TABLE `lists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `type` enum('invite','invite_accepted','invite_rejected') NOT NULL,
  `invite_id` char(36) DEFAULT NULL,
  `message` varchar(255) NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `invite_id` (`invite_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`invite_id`) REFERENCES `invites` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES ('083096b5-8ca6-4cad-8045-129333760251','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-13 05:17:44'),('0d6702d1-7cd1-4764-af0f-42ecd717c4e9','b1818d22-b69b-11f1-b60e-bce92fbf939a','invite','25e067a8-6141-4dff-9c61-784a13118786','umesh invited you to umesh\'s Workspace (umeshkumarlahol@gmail.com)',0,'2026-09-22 15:47:07'),('0f4782a7-f0ac-4563-9f0b-99173a8b6816','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-11-13 07:33:49'),('12234d2e-bab1-493c-8a01-cc769c82de8b','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-01 07:05:02'),('2347aec1-59eb-4d34-9e5e-bf74c6b678c4','6c404293-282d-4abd-b4f3-58887d80c38c','invite','12352bc2-76d6-4d37-a49f-4922d7fb53a9','ayush  invited you to Ui Design Task Board (ayushbahuguna89@gmail.com)',1,'2026-12-12 07:22:33'),('3e8c4e1f-c87e-489d-90bf-6c97ec4ba66c','6c404293-282d-4abd-b4f3-58887d80c38c','invite_accepted','439d3bf1-d34e-4a17-8e8e-afcce14b01f1','ayush bahuguna  accepted your invite (ayushbahuguna76@gmail.com)',0,'2026-12-26 02:49:30'),('3ef2c77b-fa67-4d99-b36b-af1763ec3ddb','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','invite_accepted','12352bc2-76d6-4d37-a49f-4922d7fb53a9','arun accepted your invite (arun123@gmail.com)',0,'2026-12-12 07:22:37'),('41042795-59e0-4d88-b82c-1c0245a02c2e','b1818d22-b69b-11f1-b60e-bce92fbf939a','invite_accepted','25e067a8-6141-4dff-9c61-784a13118786','umesh accepted your invite (umeshkumarlahol@gmail.com)',0,'2026-09-22 15:47:15'),('56b74fc7-5e94-45fe-a78c-22686712b1f9','7e724425-af38-11f1-87a4-bce92fbf939a','invite','b6ce4d53-dee4-4ec8-bc45-c84627feaefb','arun invited you to Hr Recruitment & Team Onboarding Pipeline Q3 Board (arun123@gmail.com)',1,'2026-12-12 07:24:39'),('597fff47-4c6c-4ef6-bac4-bfa1859a725f','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-13 04:46:42'),('6b7dfc36-dc00-4ba8-b80d-571597a67e56','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-13 05:14:24'),('7085ee74-dcc2-4247-ad73-21791112e05f','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-01 06:22:40'),('9e79f3af-dddd-45ee-9481-7448fb533522','b6750aa8-aff2-11f1-87a4-bce92fbf939a','invite','b4640677-450a-437b-9df3-dff6c0e2df45','ayush  invited you to Ui Design Task Board (ayushbahuguna89@gmail.com)',0,'2026-12-11 17:27:44'),('a76e1302-6f3d-4438-8b8d-50835d554b83','6c404293-282d-4abd-b4f3-58887d80c38c','invite_accepted','b6ce4d53-dee4-4ec8-bc45-c84627feaefb','ayush bahuguna  accepted your invite (ayushbahuguna76@gmail.com)',0,'2026-12-26 02:49:25'),('b6364d88-ec34-456d-ad98-2fdc60d5283d','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','invite','64f871bb-b434-4141-ae6d-ed575dde8175','ayushbahuguna invited you to ayushbahuguna\'s Workspace (ayushbahuguna99@gmail.com)',1,'2026-10-01 06:21:59'),('bef47a85-3210-4de4-a1e7-ec1c1babd673','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','invite_accepted','28b61451-778d-4946-b17f-cbae88ee8e2b','arun accepted your invite (arun123@gmail.com)',0,'2026-12-12 07:21:57'),('cf3c7d13-adfc-4ee9-8ad0-5d77903aa705','7e724425-af38-11f1-87a4-bce92fbf939a','invite','439d3bf1-d34e-4a17-8e8e-afcce14b01f1','arun invited you to Hr Recruitment & Team Onboarding Pipeline Q3 Board (arun123@gmail.com)',1,'2026-12-12 07:24:16'),('d4e23473-e914-45ca-90e0-324893ccc956','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','invite','62a14d92-fea0-47c8-b551-de3c8a54bc3b','arun invited you to Hr Recruitment & Team Onboarding Pipeline Q3 Board (arun123@gmail.com)',1,'2026-12-12 07:24:06'),('d7024150-eea5-4b84-b251-7898c1416dad','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-01 06:29:59'),('d983e263-315a-4822-ad47-34bb781f62be','6c404293-282d-4abd-b4f3-58887d80c38c','invite','28b61451-778d-4946-b17f-cbae88ee8e2b','ayush  invited you to Ui Design Task Board (ayushbahuguna89@gmail.com)',1,'2026-12-12 07:21:53'),('f0bd611e-2b75-41c3-a04d-a95c43f137b1','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-10-16 18:37:47'),('f5df2a0a-7f1e-421c-a4e6-67160f7f0152','bd968448-bc34-11f1-b226-bce92fbf939a','invite_accepted','64f871bb-b434-4141-ae6d-ed575dde8175','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-11-11 17:22:40'),('f67a7341-e7b8-4237-a20f-83fab9ef7f77','b1818d22-b69b-11f1-b60e-bce92fbf939a','invite_accepted','25e067a8-6141-4dff-9c61-784a13118786','umesh accepted your invite (umeshkumarlahol@gmail.com)',0,'2026-09-23 15:45:16'),('faa6aaee-acf4-42c4-a7d2-4f72f58292f8','6c404293-282d-4abd-b4f3-58887d80c38c','invite_accepted','62a14d92-fea0-47c8-b551-de3c8a54bc3b','ayush  accepted your invite (ayushbahuguna89@gmail.com)',0,'2026-12-12 07:24:59');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_blocked_users`
--

DROP TABLE IF EXISTS `slack_blocked_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_blocked_users` (
  `id` varchar(36) NOT NULL,
  `blocker_id` varchar(36) NOT NULL,
  `blocked_id` varchar(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_block` (`blocker_id`,`blocked_id`),
  KEY `idx_blocker` (`blocker_id`),
  KEY `idx_blocked` (`blocked_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_blocked_users`
--

LOCK TABLES `slack_blocked_users` WRITE;
/*!40000 ALTER TABLE `slack_blocked_users` DISABLE KEYS */;
/*!40000 ALTER TABLE `slack_blocked_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_channel_invites`
--

DROP TABLE IF EXISTS `slack_channel_invites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_channel_invites` (
  `id` varchar(36) NOT NULL,
  `channel_id` varchar(36) NOT NULL,
  `workspace_id` varchar(36) NOT NULL,
  `invited_by` varchar(36) NOT NULL,
  `invited_user_id` varchar(36) NOT NULL,
  `status` enum('pending','accepted','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_channel_invite` (`channel_id`,`invited_user_id`),
  KEY `idx_invitee_status` (`invited_user_id`,`status`),
  KEY `idx_channel_status` (`channel_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_channel_invites`
--

LOCK TABLES `slack_channel_invites` WRITE;
/*!40000 ALTER TABLE `slack_channel_invites` DISABLE KEYS */;
INSERT INTO `slack_channel_invites` VALUES ('43aaa45e-4912-408e-9e5f-2e0976b12e5a','f9d505ae-8668-4267-a054-e166d06f3abd','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','82b1b363-ba09-49ae-bdd5-02a0f2415bed','pending','2026-12-07 13:36:27'),('4e0ea466-53ec-4738-b536-5acf38e7c5b2','f9d505ae-8668-4267-a054-e166d06f3abd','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','48696f7b-c6c4-11f1-8ae7-bce92fbf939a','pending','2026-12-01 16:39:17'),('61cc461d-9c95-4f3e-9557-b8773af52e4c','f9d505ae-8668-4267-a054-e166d06f3abd','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','9ea498de-e643-11f1-9182-bce92fbf939a','pending','2026-12-01 16:39:13'),('a2b0e318-633c-4277-8c53-0ddbe55250bc','f9d505ae-8668-4267-a054-e166d06f3abd','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','b6750aa8-aff2-11f1-87a4-bce92fbf939a','pending','2026-12-01 16:39:18');
/*!40000 ALTER TABLE `slack_channel_invites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_channel_members`
--

DROP TABLE IF EXISTS `slack_channel_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_channel_members` (
  `id` varchar(36) NOT NULL,
  `channel_id` varchar(36) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `last_read_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_channel_user` (`channel_id`,`user_id`),
  KEY `idx_channel` (`channel_id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_channel_members`
--

LOCK TABLES `slack_channel_members` WRITE;
/*!40000 ALTER TABLE `slack_channel_members` DISABLE KEYS */;
INSERT INTO `slack_channel_members` VALUES ('0a7e9f6b-8fda-4805-9d9f-c81e1e532eb3','0c70ed1f-cce1-4ff2-b747-99bdccee2fba','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:17:49','2026-12-12 07:14:32'),('16efc8d1-95cf-4900-9953-069dc12877af','4c635b38-f7bd-4d27-86be-dad493173931','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-26 01:38:52','2026-12-11 17:25:32'),('2055f6e0-8efb-4fa7-8c38-f886b080ad70','c677adc4-fc72-415b-bdd4-e611e5b19e84','48696f7b-c6c4-11f1-8ae7-bce92fbf939a','2026-12-01 18:45:30','2026-12-01 18:45:30'),('254f446c-fa38-4076-ac96-40720b0d2f51','4c635b38-f7bd-4d27-86be-dad493173931','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-11 17:25:32','2026-12-11 17:25:32'),('5a9422fd-d704-4ea9-aa8c-fc56dcdfab63','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb27a635-eda5-11f1-a036-bce92fbf939a','2026-12-01 18:41:05','2026-12-01 16:42:13'),('5f25910f-ed9b-11f1-a036-bce92fbf939a','a26ef962-b37d-4395-b2c2-ff69be056c61','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:24:59','2026-12-01 15:24:59'),('5f28d5a5-ed9b-11f1-a036-bce92fbf939a','a26ef962-b37d-4395-b2c2-ff69be056c61','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-01 15:24:59','2026-12-01 15:24:59'),('5ff6d05f-ed9b-11f1-a036-bce92fbf939a','5f38e2e6-4717-451e-a90d-5e989670dcd9','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-07 13:35:00','2026-12-01 15:25:01'),('5ff7998b-ed9b-11f1-a036-bce92fbf939a','5f38e2e6-4717-451e-a90d-5e989670dcd9','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-01 15:25:01','2026-12-01 15:25:01'),('600adc2a-ec76-11f1-a036-bce92fbf939a','3a1d904b-9ecf-450e-9d98-26cc23bbcc65','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-21 09:26:32','2026-11-30 04:27:38'),('600aedcc-ec76-11f1-a036-bce92fbf939a','3a1d904b-9ecf-450e-9d98-26cc23bbcc65','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-30 04:27:38','2026-11-30 04:27:38'),('60117df3-ed9b-11f1-a036-bce92fbf939a','fedfa09d-e52e-435f-bd84-ace075d25bb5','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:25:01','2026-12-01 15:25:01'),('60120334-ed9b-11f1-a036-bce92fbf939a','fedfa09d-e52e-435f-bd84-ace075d25bb5','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-01 15:25:01','2026-12-01 15:25:01'),('63821e98-ed9b-11f1-a036-bce92fbf939a','0e5ba31c-44d4-4b4c-87ec-5137c345b2c1','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-07 13:42:31','2026-12-01 15:25:07'),('6b362965-ec76-11f1-a036-bce92fbf939a','ff46595c-eafa-4d9a-a8e5-bf08eaf9d715','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-30 04:27:57','2026-11-30 04:27:57'),('6b36ce1a-ec76-11f1-a036-bce92fbf939a','ff46595c-eafa-4d9a-a8e5-bf08eaf9d715','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-30 04:27:57','2026-11-30 04:27:57'),('6bfd760a-ec76-11f1-a036-bce92fbf939a','656c9835-0535-486f-997e-cfe8dfb40e5f','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-30 04:27:58','2026-11-30 04:27:58'),('6bfde39f-ec76-11f1-a036-bce92fbf939a','656c9835-0535-486f-997e-cfe8dfb40e5f','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-30 04:27:58','2026-11-30 04:27:58'),('6c50fdff-ec76-11f1-a036-bce92fbf939a','b5499443-ee9a-4817-b125-5c0af4e72dca','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-30 04:27:59','2026-11-30 04:27:59'),('7e6b4ff2-e1a5-455b-ae30-26726f31994d','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-21 09:26:31','2026-12-01 16:42:13'),('c423cfd6-8b70-47c8-b9f3-75c90dc34932','e6bc82e8-f2bd-4b7a-96c2-f01f7e3773c9','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-21 09:26:16','2026-12-21 09:26:06'),('c82602c0-6161-46ec-acc6-07e6b6db95ef','f9d505ae-8668-4267-a054-e166d06f3abd','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-01 16:38:37','2026-12-01 16:38:37'),('cbee5b36-744e-48ce-a5ee-e4919b6ac7d0','4c635b38-f7bd-4d27-86be-dad493173931','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:21:57','2026-12-12 07:21:57'),('dfea0a6f-b3ab-4a03-9874-6d6022396e4b','e6bc82e8-f2bd-4b7a-96c2-f01f7e3773c9','004b8651-57b0-47d5-b366-a893ba904bb7','2026-12-21 09:26:06','2026-12-21 09:26:06'),('fc05215f-45ce-49bb-b177-180f849b040e','c677adc4-fc72-415b-bdd4-e611e5b19e84','82b1b363-ba09-49ae-bdd5-02a0f2415bed','2026-12-07 13:32:47','2026-12-01 18:45:30');
/*!40000 ALTER TABLE `slack_channel_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_channels`
--

DROP TABLE IF EXISTS `slack_channels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_channels` (
  `id` varchar(36) NOT NULL,
  `workspace_id` varchar(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `topic` varchar(255) DEFAULT '',
  `description` text,
  `type` enum('public','private','direct','group') DEFAULT 'public',
  `created_by` varchar(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `board_id` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_board` (`board_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_channels`
--

LOCK TABLES `slack_channels` WRITE;
/*!40000 ALTER TABLE `slack_channels` DISABLE KEYS */;
INSERT INTO `slack_channels` VALUES ('0c70ed1f-cce1-4ff2-b747-99bdccee2fba','737ee25b-f5fb-11f1-aab9-bce92fbf939a','hr-recruitment---team-onboarding-pipeline-q3-board','Sipper channel for Hr Recruitment & Team Onboarding Pipeline Q3 Board','Channel for board \"Hr Recruitment & Team Onboarding Pipeline Q3 Board\"','private','6c404293-282d-4abd-b4f3-58887d80c38c','2026-12-12 07:14:32','f3e6b174-be32-4efa-bbe6-df9525260f1e'),('0e5ba31c-44d4-4b4c-87ec-5137c345b2c1','6024580e-b04c-11f1-a635-bce92fbf939a','asd','asd','','private','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:25:07',NULL),('1a0e7a76-cdd4-4004-86a2-81fbc5db65aa','431533ee-edb7-11f1-a036-bce92fbf939a','ui-design','Sipper channel for Ui Design','Channel for board \"Ui Design\"','private','82b1b363-ba09-49ae-bdd5-02a0f2415bed','2026-12-07 13:31:26','58f3ea8b-5067-4aa3-aa46-7fa067743d56'),('37663eb8-5179-4613-9fc2-0ada2f15a801','6024580e-b04c-11f1-a635-bce92fbf939a','general','Company-wide announcements and team discussions',NULL,'public','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-27 16:40:26',NULL),('3a1d904b-9ecf-450e-9d98-26cc23bbcc65','6024580e-b04c-11f1-a635-bce92fbf939a','dm-5ff8d9d1-7e724425','',NULL,'direct','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-30 04:27:38',NULL),('3b666b33-655f-4473-925a-f2e5f9da21b2','6024580e-b04c-11f1-a635-bce92fbf939a','design','UI/UX prototypes, design feedback, and assets',NULL,'public','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-27 16:40:26',NULL),('4c635b38-f7bd-4d27-86be-dad493173931','6024580e-b04c-11f1-a635-bce92fbf939a','ui-design-task-board','Sipper channel for Ui Design Task Board','Channel for board \"Ui Design Task Board\"','private','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-11 17:25:32','d9f80616-813d-4051-ac5c-bc02771f85c3'),('5f38e2e6-4717-451e-a90d-5e989670dcd9','6024580e-b04c-11f1-a635-bce92fbf939a','asd','','','public','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:25:01',NULL),('656c9835-0535-486f-997e-cfe8dfb40e5f','6024580e-b04c-11f1-a635-bce92fbf939a','create','design','','public','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-30 04:27:58',NULL),('77e99eeb-1abf-4613-9add-864ebe628257','6024580e-b04c-11f1-a635-bce92fbf939a','marketing','Campaigns, growth, content, and metrics',NULL,'public','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-27 16:40:26',NULL),('7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb291856-eda5-11f1-a036-bce92fbf939a','dm-eb27a635-5ff8d9d1','',NULL,'direct','eb27a635-eda5-11f1-a036-bce92fbf939a','2026-12-01 16:42:13',NULL),('a26ef962-b37d-4395-b2c2-ff69be056c61','6024580e-b04c-11f1-a635-bce92fbf939a','asd','','','public','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:24:59',NULL),('b5499443-ee9a-4817-b125-5c0af4e72dca','6024580e-b04c-11f1-a635-bce92fbf939a','create','design','','public','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-30 04:27:59',NULL),('c677adc4-fc72-415b-bdd4-e611e5b19e84','431533ee-edb7-11f1-a036-bce92fbf939a','dm-82b1b363-48696f7b','',NULL,'direct','82b1b363-ba09-49ae-bdd5-02a0f2415bed','2026-12-01 18:45:29',NULL),('da4e86d4-9450-42fe-88e2-5f4f926c85da','431533ee-edb7-11f1-a036-bce92fbf939a','asd','','','group','82b1b363-ba09-49ae-bdd5-02a0f2415bed','2026-12-01 18:45:40',NULL),('e6bc82e8-f2bd-4b7a-96c2-f01f7e3773c9','6024580e-b04c-11f1-a635-bce92fbf939a','dm-5ff8d9d1-004b8651','',NULL,'direct','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-21 09:26:06',NULL),('ef7df24f-5e02-487e-a7ed-a738330cd5fe','6024580e-b04c-11f1-a635-bce92fbf939a','development','Code, pull requests, engineering questions & updates',NULL,'public','7e724425-af38-11f1-87a4-bce92fbf939a','2026-11-27 16:40:26',NULL),('f9d505ae-8668-4267-a054-e166d06f3abd','6024580e-b04c-11f1-a635-bce92fbf939a','clothing-brand','Board channel for Clothing Brand','Automatically synced channel for board \"Clothing Brand\"','private','7e724425-af38-11f1-87a4-bce92fbf939a','2026-12-01 16:38:37','f15f2e3f-ce65-4b0a-9c39-34268754ae0a'),('fedfa09d-e52e-435f-bd84-ace075d25bb5','6024580e-b04c-11f1-a635-bce92fbf939a','asd','','','public','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-12-01 15:25:01',NULL),('ff46595c-eafa-4d9a-a8e5-bf08eaf9d715','6024580e-b04c-11f1-a635-bce92fbf939a','create','design','','public','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','2026-11-30 04:27:57',NULL);
/*!40000 ALTER TABLE `slack_channels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_messages`
--

DROP TABLE IF EXISTS `slack_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_messages` (
  `id` varchar(36) NOT NULL,
  `channel_id` varchar(36) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `parent_id` varchar(36) DEFAULT NULL,
  `content` text,
  `file_url` varchar(500) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_type` varchar(100) DEFAULT NULL,
  `file_size` int DEFAULT NULL,
  `is_pinned` tinyint(1) DEFAULT '0',
  `task_card_id` varchar(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_channel` (`channel_id`),
  KEY `idx_parent` (`parent_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_pinned` (`channel_id`,`is_pinned`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_messages`
--

LOCK TABLES `slack_messages` WRITE;
/*!40000 ALTER TABLE `slack_messages` DISABLE KEYS */;
INSERT INTO `slack_messages` VALUES ('0409b6fb-931e-42e9-a5cd-781b4e03cacd','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'o bsdk',NULL,NULL,NULL,NULL,0,NULL,'2026-12-21 09:25:31',NULL,'2026-12-21 09:25:37'),('24d323e3-ab62-4841-8eb8-e28ed2153322','4c635b38-f7bd-4d27-86be-dad493173931','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'micro notes','/uploads/slack-1797845046949-539701002.xlsx','Microprocessor__Question_paper_061026.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',49516,0,NULL,'2026-12-21 09:24:07',NULL,NULL),('395b088f-c195-4bea-9b22-656569adbd6b','f9d505ae-8668-4267-a054-e166d06f3abd','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'hey every one',NULL,NULL,NULL,NULL,0,NULL,'2026-12-01 16:38:57',NULL,NULL),('453bc268-34f2-466f-986f-c02dec1b7f10','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb27a635-eda5-11f1-a036-bce92fbf939a',NULL,'Shared list: Done',NULL,NULL,NULL,NULL,0,'cfbda08c-725b-4c41-bbf7-9cb2fe8472df','2026-12-01 17:04:41',NULL,NULL),('4d0f2d6c-dfca-408b-a979-cc76ea537a8c','0e5ba31c-44d4-4b4c-87ec-5137c345b2c1','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'Shared list: Production',NULL,NULL,NULL,NULL,0,'d6a86314-28ef-423f-9788-28cd0e09d9b5','2026-12-01 16:37:04',NULL,NULL),('7b72f54c-9d70-44c2-beea-ba6693ff0310','4c635b38-f7bd-4d27-86be-dad493173931','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'Shared list: Backlog',NULL,NULL,NULL,NULL,0,'520f52b8-e66b-419a-9366-daf8d4e4474d','2026-12-21 09:24:36',NULL,NULL),('7e742412-dceb-4b73-9ce3-7614b612411e','3a1d904b-9ecf-450e-9d98-26cc23bbcc65','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'hey brother',NULL,NULL,NULL,NULL,0,NULL,'2026-12-01 16:37:25',NULL,'2026-12-01 16:37:37'),('87b4e35f-54b8-4c3b-a2d0-58eb8b67d67e','3a1d904b-9ecf-450e-9d98-26cc23bbcc65','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'bkj',NULL,NULL,NULL,NULL,0,NULL,'2026-12-01 16:37:28',NULL,'2026-12-01 16:37:42'),('982de947-b31d-4e40-9246-abb420638641','null','7e724425-af38-11f1-87a4-bce92fbf939a',NULL,'bhkjhkjh',NULL,NULL,NULL,NULL,0,NULL,'2026-11-27 16:40:33',NULL,NULL),('9b597bff-6e94-42b5-8668-43eebfee7a25','0e5ba31c-44d4-4b4c-87ec-5137c345b2c1','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'Shared list: To Do',NULL,NULL,NULL,NULL,1,'d0116950-b35f-4403-81a6-8c44b5241cbf','2026-12-07 13:41:40',NULL,NULL),('ab74e54c-6b23-40bc-9e94-90ea8d0e6cd2','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb27a635-eda5-11f1-a036-bce92fbf939a',NULL,'','/uploads/slack-1796150440255-80754542.png','1.png','image/png',399956,0,NULL,'2026-12-01 18:40:40',NULL,NULL),('aef590f7-658e-4425-b485-21b90da9ec01','4c635b38-f7bd-4d27-86be-dad493173931','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'yeah you that cool',NULL,NULL,NULL,NULL,0,NULL,'2026-12-21 09:25:21',NULL,NULL),('b51c3fbf-7fa6-4e7b-974a-75b0c27958f3','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb27a635-eda5-11f1-a036-bce92fbf939a',NULL,'Shared list: To Do',NULL,NULL,NULL,NULL,0,'b2e1e228-2ce8-45f6-9e67-e204d2cffc2d','2026-12-01 17:03:08',NULL,NULL),('bc2b27b9-f3ae-47bd-85cb-01c5c76ddbce','null','7e724425-af38-11f1-87a4-bce92fbf939a',NULL,'hjgj',NULL,NULL,NULL,NULL,0,NULL,'2026-11-27 16:53:04',NULL,NULL),('ec2848bd-9073-416c-a67b-a2b3a0b1c031','7a6bcdb3-53f9-4797-a92d-922d2ba97bfa','eb27a635-eda5-11f1-a036-bce92fbf939a',NULL,'Shared list: To Do',NULL,NULL,NULL,NULL,0,'b2e1e228-2ce8-45f6-9e67-e204d2cffc2d','2026-12-01 17:04:28',NULL,NULL),('ee9611f7-82e1-45e6-ac80-4ed8f82f45e6','4c635b38-f7bd-4d27-86be-dad493173931','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','7b72f54c-9d70-44c2-beea-ba6693ff0310','what is this',NULL,NULL,NULL,NULL,0,NULL,'2026-12-21 09:24:51',NULL,NULL),('f63dc26a-e725-4d1b-a2ca-2f173df7c91a','null','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'dsda',NULL,NULL,NULL,NULL,0,NULL,'2026-12-01 15:24:52',NULL,NULL),('f814c9a8-7e22-49ac-b287-ff8dce91e67b','e6bc82e8-f2bd-4b7a-96c2-f01f7e3773c9','5ff8d9d1-b04c-11f1-a635-bce92fbf939a',NULL,'hey brother',NULL,NULL,NULL,NULL,0,NULL,'2026-12-21 09:26:16',NULL,NULL);
/*!40000 ALTER TABLE `slack_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slack_reactions`
--

DROP TABLE IF EXISTS `slack_reactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slack_reactions` (
  `id` varchar(36) NOT NULL,
  `message_id` varchar(36) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `emoji` varchar(50) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_message_user_emoji` (`message_id`,`user_id`,`emoji`),
  KEY `idx_message` (`message_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slack_reactions`
--

LOCK TABLES `slack_reactions` WRITE;
/*!40000 ALTER TABLE `slack_reactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `slack_reactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `avatar_url` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `profession` varchar(100) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `slack_id` varchar(100) DEFAULT NULL,
  `referral_source` varchar(100) DEFAULT NULL,
  `onboarding_completed` tinyint(1) DEFAULT '0',
  `tours_seen` varchar(100) NOT NULL DEFAULT '',
  `auth_provider` varchar(30) DEFAULT 'local',
  `google_id` varchar(255) DEFAULT NULL,
  `preferences` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('004b8651-57b0-47d5-b366-a893ba904bb7','asd','asd76@gmail.com','$2b$10$/1sZmJCXr/jXINH97ll3supdOPbnqHbjOpf6KGi07eR09Z0fP/oWS',NULL,'2026-12-21 09:22:38',NULL,NULL,NULL,NULL,0,'','local',NULL,NULL),('18a7bcf9-c7a0-11f1-8ae7-bce92fbf939a','umesh ','umeshkumar12@gmail.com','$2b$10$DwPm64dSgjeJlTc/pSdXH.Mo7qL2PL4tx.RiGgCjd.DkrcnEgqAl.','https://i.pravatar.cc/80?img=12','2026-10-14 07:23:04','student','2026-10-14',NULL,'linkedin',1,'home,board','local',NULL,NULL),('2a7b6171-2bb1-4e12-ae98-af309e1a1dcb','ayush','ayushbahuguna00@gmail.com','$2b$10$cj7U6t7cMF9ee48leeWF8.BiMQIg2wsyPGoIzIANe5K/dUK2GNkCW',NULL,'2026-12-01 18:43:14',NULL,'2004-01-03',NULL,NULL,0,'','local',NULL,NULL),('48696f7b-c6c4-11f1-8ae7-bce92fbf939a','arun singh negi','negiarun9410@gmail.com','$2b$10$jjSqR6PVr6MbeDhyYd0SlubscvERgDLeioz0LDbRyFhbFZOiB9..6','https://i.pravatar.cc/80?img=47','2026-10-13 05:09:35','student','2005-10-01',NULL,'other',1,'home,board','local',NULL,NULL),('5ff8d9d1-b04c-11f1-a635-bce92fbf939a','ayush ','ayushbahuguna89@gmail.com','$2b$10$YV3IjlRFAUAlrjDym5qJBe6fN55Roe7aFJ4HrjlyBw.948bhHE8iK','https://i.pravatar.cc/80?img=32','2026-09-14 14:55:49','student','2015-02-08',NULL,'other',1,'home,board','local','106556950989965431367','{\"theme\":\"light\",\"notifications\":{\"email\":true,\"desktop\":true,\"sipper_mentions\":true,\"weekly_digest\":true}}'),('6aeea7e1-e8e8-4361-8183-3c1a989b53e7','anuj','anuj76@gmail.com','$2b$10$yYT0Tb64FJ062wNsAGqe7OeDEuGTnYR6hynSi7JlubOzLLDv6s5p.','https://i.pravatar.cc/80?img=12','2026-12-11 17:34:12','business_owner','2012-02-11',NULL,'other',1,'home,board','local',NULL,NULL),('6c404293-282d-4abd-b4f3-58887d80c38c','arun','arun123@gmail.com','$2b$10$vTPqp5I94s5FDgw7uZBel.midhWkpR2a/.RSQzPA1L3FJVpUWD6RW','data:image/jpeg;base64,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','2026-12-12 07:12:54','student','2012-02-10',NULL,'other',1,'home,board','local',NULL,NULL),('7e724425-af38-11f1-87a4-bce92fbf939a','ayush bahuguna ','ayushbahuguna76@gmail.com','$2b$10$Xi4Sp28ew32YLS3LkW1OqunIvu1WYEVln0culcc0Fq1oWxK238wMu','https://i.pravatar.cc/80?img=12','2026-09-13 06:00:59','student','2026-10-07',NULL,'twitter',1,'home,board','local','103043721849986915099',NULL),('82b1b363-ba09-49ae-bdd5-02a0f2415bed','alex','ayushbahuguna77@gmail.com','$2b$10$Uxho9QhglFzHO7FAO8MKkue/kJ6qOfOz/xmR50WcL5tDHZzDaF.wG','https://i.pravatar.cc/80?img=12','2026-12-01 18:44:38','student','2007-05-10',NULL,'other',1,'home,board','local',NULL,NULL),('93a78371-a9b4-11f1-87a4-bce92fbf939a','Ayush Bahuguna','ayush@test.com','dummy_hash',NULL,'2026-09-06 05:34:06',NULL,NULL,NULL,NULL,0,'home,board','local',NULL,NULL),('9ea498de-e643-11f1-9182-bce92fbf939a','arun','arunnegi76@gmail.com','$2b$10$C8ZACOq/oMaaehlG9D2XpOWL9Uv0jTq09rvfKcoyjp7moVEQc4EyC','https://i.pravatar.cc/80?img=49','2026-11-22 07:09:12','student','2015-01-22',NULL,'other',1,'home,board','local',NULL,NULL),('a3d92815-ec76-11f1-a036-bce92fbf939a','yash','yash@gmail.com','$2b$10$nIWWkuVkJCybPJ.mj/j0POgBLhC7f6hN2D5WiUtWoVyw5dbPZNBZu','https://i.pravatar.cc/80?img=12','2026-11-30 04:29:32','student','2026-11-06',NULL,'other',1,'home,board','local',NULL,NULL),('b1818d22-b69b-11f1-b60e-bce92fbf939a','umesh','umeshkumarlahol@gmail.com','$2b$10$rQ1oKm9zqntNEbjix3y4G.lj/lIgcnlWw22jyZrz55tDXOGIm2ny2',NULL,'2026-09-22 15:38:43',NULL,NULL,NULL,NULL,0,'home,board','local',NULL,NULL),('b6750aa8-aff2-11f1-87a4-bce92fbf939a','arun singh negi','arun76@gmail.com','$2b$10$BjZm8p67PDRQ7BpoBZUvlutaCkJspWcM5w8Ek9zotIuQrCv5Bu9fC',NULL,'2026-09-14 04:14:00',NULL,NULL,NULL,NULL,0,'home,board','local',NULL,NULL),('bd968448-bc34-11f1-b226-bce92fbf939a','ayushbahuguna','ayushbahuguna99@gmail.com','$2b$10$8rkMqfQ9qBSAykeZ.OgLQeM/Dutc6pWYrqeJLi7s5DrFHsTAFoh4K','data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAEAAQADASIAAhEBAxEB/8QAHQAAAQUBAQEBAAAAAAAAAAAABAIDBQYHAQAICf/EAEAQAAEDAwMDAwIEAwYDCAMAAAEAAgMEESEFEjEGQVETImEHcRQygZEjQqEIFTNSscEWJGIlJkNTcoLR4TSS8P/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAaEQEBAQEBAQEAAAAAAAAAAAAAARECEiEx/9oADAMBAAIRAxEAPwDTxGLWxhDzEsub2Rlu5QOoG0bj8IGhWMHt3iyfhkEjd179lWm33E3JvxdTulN/5fJN7oGdfeItPkcTtyMlVOOraJMO55yrN1Wf+yJAc5CpcAPIGflBP09aQACpGCsuLWI8qv04OLqSp2kmw/qiJqGqLhwU+Jyfuo+nabDajY2k8fqint7z3wlbnBJYOyday+EHGvdbJSvVPAXiyxSXMPKBxs23l2UQyUE+flR8rC5lhhCMqJYZMm4OLFBYAQQunHZAU1UDyUY2S6BxcK9fF143AUHtoPKbLG+EsE8JX6YQMmMbe1knYLcJ4gduEm2OVAwWDJtbymnM/X5RJCQ5qACRrQTdBVzLsJ7KRmYMoSoaQwjBBQQgOflOR2JG02um5mlsht5S2X4wEU60ZT4O3nI/0TcZaPKWLg4z90VZ7AKP1EH03WCLDklwa7nhaZV1lO4uvtvbhTdDERANwT7Y2DIaP2SzgcKaILqtoFAbHlVSNnvscf7q29Tt/wCWAJvdVxjADgY8lULhYBiyPhtiwsomurI6OF0sjgABfKqM/Wep1M7otMYyKEHMkzMfug1KnIDgO/lHNv8AzfusA1/6kV1GPSgmifJw4tyP0UNpn1H6ndWbyCYb92oPqCJuERGzHlfPQ+serMi/Dwy0rHj/AMxoTmjfVXqAVgdqM9I+An/wm5QfQgaL5XXR3yQq70j1Pp2sUzXfjYN9st3C6sjZIT+WVhH3QMSR/FlG18Wwl1sKc2F2QLgpmogDmlrhb7qaIGGQtsR+ilKOU8OOVH7GtmezOCi6XHtKkurZiTa64S+UzHeycGMrSOkX+y6OLHhe+SuKDtvhJIF0ppvddxyEDdhn5TZzhPFJPhQBzjKEkbfgZR8wFig5OLhUQVdHaY2TLQf0R2pNzcIJuPKYH2E+E8w354QzBkC6eYc2KGjTqgDbgYQlZrj4rFsTXfquS04Df9lG1kR+6qaL/wCIqgj/AAWj7Fe/vurcLAY+6iWwntlPxxnwhoqpq5apo9Q5HZMhosS7ACW2OyiOrtUZpunSP3DdtyEVRfqT1DHBL+HdJax4+FnWsdVF9KKSlmMcNrO2/wAyhettWl1DUnyBx23Kqxle4kB2AgmxUMmls2178pWp19VRQ7YdRlEh/wDDFrD4VcdI8Xs4hMlzt1y4n7lBNUEkReZ6x/qP59ydrNeY1pZTRNaBi4UAZHEWJKQgmdM6n1ugmMtDWzQn/pKt+m/U3q11g7WKpth/mH/ws7hl9NwICdfVu/lFkGrwfWPqyjO12qVEgb5cp3RP7RGq087WV9GyoZ3e95usIfUPkN3Lgtypg+wOl/qr09r87XCoEUrzllsArRYKlkrWPiLTu7gr4BpamSnmbNTyuje04sVvf0U+qcbQ3S9dqA0mzWSONgs3n61uvpaFxsAcJ4coXTqiGspI56aRsjHAWcOEWG3WmXR91wheAzdddxhBwYNyu7gAucJqRxBycKBwubhIc4X4TLnixSS82VCnkG4KFkABObJ1x8FNPNxcBABXsBjNxnsVFbTe18BTVTlpB5sohwO/m1lQpoAtfJTjcHhJF8YunLXycpolKiEbb2URWwjddWWpjG3IUPVxXfcZKJUQIrOH+iIZD8IpkP8ANb9U82K2e6IAla2MFzsALIfrDqR9BsUZI3ktJ/Ran1JWwU8OyV4HtJK+e/qfr0dfJtp3DaxxyO6laULWjEbNjybe4/KgZHbTYKTleH7tzuVFVDSx5JCsDZdlJXSb9lwAk2AuUHFxFQ0FXMLxwuI8p12kVwAPoOTQAvZRElHUMw5humHNLcEIOLtyuLyDoS2PcyQPa4tcOCEgFeug2H6V/WfU+m3RUOoH16W4F3EkgL6n6R6p0zqXTY62gmDg8XLTgj9F+e97Fah9DOuZ+neoIaWolP4WV1jc4CD7SEjC61xdL55UZSFlTTQ10OWSNBuPtdSDHXG7lZCimakgROcOwunXnCRILtsRcHCCuSa1CHlvuuPhcGsNcMA3+yhteaKbVZmNyC7hDwvJALTcXWhYf7zJ4GEl9dITwL+Ao2HcTz+ifYAQLD7oCH1L3jKYFze2SlhhvxZdDbjAQLjjc4gcfZENpnWv2TVN7Xg85ypJlj7hn4UEnUAKMnju64UpNzhByNBdhUDMj4Snt2xudYWAun2sFs/ohtUe5lDKGjJaUTGG/WOuqvxNo5C2Mg5BWH6xMZXk7iQD5X0H1lpLtS0+Vrm+5fP/AFRp8un1z48+n2RUJJcm98pFPS1NdOIYI3PeTbAvZF6ZRVOo1zKWmjLnuP7Bbj0L0NT6VEySRgfUcucRlRZGY6V9PdRnY18zbE9lY9P+nFTE4OfECPstuoNNY0gFgKlnUsbKcjaLFRcY1B00KZv+AwWH+VD1ekMsWmMZ7gcLTtTp2AHHGVXK+FpBa0WvlFZtqOiRM3jYD8qs6npMdiCwD7BabqEIaCOSq3rFM0sLtgAQZfqNH+HkuOEGrB1A0C4GQFAHlWM1xeXl5VHbpyJ7mPDmuLXA4ITYXUG2/Sr6t12nxQ6NqcpfAXWa/wAX+V9O9PVBqtOgqopmTwytDg5hvb4K+BNBnpYq9ja1oMDyA5x/kHlfXv0bgrND0aGakr5NR0apaH++wEfYAAKDVL4uFx7u6HiqY5DdhwU6XAjlQVLreK00EzRa9y4qDiPG24H+6tnVsPqacXjloVUYLAAHHhWA2nc4DkI6M4HlR1Pfxz3RkROLnKoLbnylWPHbskRuFrDJTzfy8KUeaLFHxH+GL2v8IPbewuiIbbdowgmpfuhnDKIfyUxgn7KjoF7E9kmrgbPCW27J1n2TjRcYQZ31Bp0sD3lsZsbrD/qbor5AZooiQCSbBfV1RSxVDS2RoP6KqdS9M6WIi+VgLT/LZS0YR9IenGU4dWzRXkJ9tx2K12ip2tYSBY/KEo6SkpJNkQaxg4A8I6oqoWMuyyjcHQNa0AOIul1ksUcF3SNt48qsV2rGIEh+Puq1qvVLIWF0k17cglBatRma/wDKL+beFB1rSQSBt+6qf/HNI9xDZjccpwdVxStsDe+coDayG/glQGoU1w4FhPypSn1mkrCWiQNcEqo9N49pBv4UGe63oTqhpfcEnsFSdT0upo5DvYS3zZbTLTAE2AIUZqOlw1UZjLATyLqxLGMrytXUnTjqcmWIWtyAqsQQbEWK0y4u3wuLyDpX1b/Zi6opNV6Yl0OR22ohIDA48gDNgvlFaP8A2etXl03r+maw4e1wI/ZSj659R1PIWHFlJ0M3qMybqI17cHskGLgH+ib0iqcH7ScKKltYjEmnytsb2VLc3a5wPIV4mvJCR5CqFRFte5ts7jdWIbga+2DhFwn22PPlMMG0Y7IiPIVBLCccBERnFwRZCxnaLchPMfY2twpQ+L3GU9E6zvjymGkHgrm/acG6gsMhdwOUy1vvuRYojYCe91302q6G2XvlOtHjASmsaDhKsqOGwAIOVnf1a6ih0uJjXSBrr/vhX+rmip4HySyMYACclfKv1i1Wp1nqWUMc4xsPttwoJuDq2CrkIZKAb/lvypRmrsfFdz7Adr8LHqeCopx6gdY3V36ZEVZRAPqWeo4cblGob6n18U4cPVtfhULUqqor5LOlLlatZ0uN9Q5z3FwGBlQFbTxwtIDbeShQGn6fB6odJlwzzyrKYKOWJjWx7Xi1zdVWKWc1LWRjvypzbWCEO23aOSAtQGVlJQRM9SOobBL/AJSclN6ZrIbJ6X4tpsbbfKjaqdzgbtOO5SWUzKtttuw+W4KgvEFSHgEjaT38JwNbJm1s4KpFPRaxQe+lmEkXNpHXKltP6gGI6qCWM8XLbBRUnqlBHJC4OAN+6ynqmhFJWO29zkeFq1TWUssILahhx/mWZ9azNkq/aQc9lUquLy8lxRyS/wCHG5/2F1WSFd/ojTCp+oNHGZAw2Jv9iFUm6fXO/LSTH/2FX/8As+6ZUT/UilDo3MLI3kgi3FkH1v1Cz/lIiRw0f6KEppNkoIFgpDqDUBtEQ/lFs91BwSlzr/Kyq60kgdTtdfkKv6owsqXY5Uto8l6Vo8BA640ip3fAViI5nexTzBtAumhjhON8n9FQ+0gfmz4CcBP+X7plrh911rh5OED5f+iU02P/APZTLXX4/qu7sqC2CQWSg4HlQbq8NOSkO1T4JVFha4f/AAofqXW/7tYyOMB80p2gX4v3Qh1ba25Bust1qv1uLq38TUXqom2LWRtyBdBpk9FUVlE6SrldMXN/K7ssJ65ipaDU5IpGCMk9hyte0nrqimb6FXTS0r+P4hCpn1F0Fmu1cNVRTRyNLvftziygzqDRJtWAhpHOBd4HZE6h0JP07SMrm6rL6rc7NoWl9P6ezR6Vu5jbgW4yoXrSoFTA8HOOPKjag09Q6siIuXOByU1Npcs4s5qL0OkLKh/YXJVw0qjY4g7UFGpOmXNk9UNv8WUlLRyww+m1hF+y0qDSoy0EMuEY3R6Ixfxo0GH1WlzTOIEPPbwnKTRqiIjcCCtXqtKoY3nY0H7IKejiYLtaCPsgpVNRuBBdcEJdVpsFTGWTRCRtu6sVTAwXcAAUI8BhNrZQUPW+lf4ZfQ1LoAB+RoWb6tFUQVboqglz29yt1rmB0bm7gFlXXNGRUmRovlWJYhuntLl1SubE1p23ytm6Y6O0+mjafwzHP74UH9NNIjho2zObdzs3Wq6RTMDAbG/cqUkMQaDRMi//ABmNKO6Y0/TNE1puqQ0cbJ7FrnjnPKkgzAuuiK1zz4UXBWv1LZ5DNG72kY+EDp1R6jw1rjf7JNQWMaNxt8KW6WdRVQMUgAkBuCMJEqx6KHNpwDggJGuNDmgo2njbGzaOUPqeac2GVplBhwGPC8HkYJ57pDiAbEcpIFwSqCGOJ/LyO6Wx44Q7OyeY4XvwFA857SBblcLjex/ZIvkcELt+cIH6hrjwLpg7ifARz2EizR/9IdzHbrEKoYtusDwomsp76oJA3sBdTrYxtQtXEWvDwfufhCBjpdFO4manY5x7kISp/DaW60bRt8WwpSOuo2GzqlgIHCqPVVaJQ8xOvbiylahrU9bbK8g2bbsFCVkzappvtse91WNYrpiCIn2cDlRcWr1tPIXy3ljHNsWUaWIxGmqd17X7BWPQqkFzeLeFSZNSZUQhzTk/Kmem5xbJs0dkGmUtQTEAAAkVE5bgm91GU1UBEGh1vlNT1gzndZAuqeAcmzh4UdNPfum6ipDgQHfogZ5rXJduPhB6ql/iHKBlkJ9oH3KTNM0tJLTcoeacWPuHCBuseA02Nz5Kz7rB7fWDXOIF+yt+oVB2ku/KqX1C315mObmx4QaN0WA3TIgBbAV+0txEDcC/+qoHSPtoIrc2AV30+UNAaX228KCdhIJs7lPVFo4b2HCj6eb3A3uL4T2ozkwfm7coIPUaseo4E3KVoNbJBXxvvy4DnsoGtqD65sbG+U7RVF54toN9wyqjbqSRssYffnhJrxeFw4NuyD0OQmhiJ8Iyc2aQTe4VZVmV1nEc2SmOwBhR9fV+nVysIsA7A8rkVYL54VRKhw7/ANEs9iEHBUMccYuiWOHF7op0OAFgutJFwe6aLgTkL1/B3IJ8MNrFNSxcnKJAylEYsBcIAAw44v3slGJjxYhPOjANxg911rQO10AhpaZjXH0GE27tVD6pLN0gEbQf+kLRKgWicTzb9lmPVNSGTkNyQcqVYoGq0z3vf6TDfk4VUr3VDXlnpvH3GFoFbq9LEwgQND7+eVB12p0VRcSwNbblRpXqCGSd4N3NPHgK89NQiEDcfvdQELqU/wASMgN7D5UhDWhjLNdkdkF49WMssw2sEBVOcbkH9lF0Nc+Rwa51z5RU0ts345+UDU0xdbsUHJIQcOuk1M4Ic4nnj4UbPUbDcmwOLoCKmcE+CFHzVLQLkmx4Tc0wcMO3EcfCjZ5nFhzwg5qdZZuxp58qqV1WRICDwc3UhqEr3A3Crle4neLZVStg6SqRJp8TuMDIVvo5nW7Hwst+nmomWh9J7sNPC0KhnO1uzF/6KVU1+IMfLsfCW+sEkZuTayiJpXEFrhbHKYhqclm69sblAHXF34hxPHZO6WTLWRRtv+cH+qVVRF7y5hv5Uv0hpbpq5srm2aFWWp6OAyiiab8IyQ3blCwDZG1nhPON2/7IildSRlta7w43CjGykGysPVbG+rHLt4Fvuq64e4bRZaQVBUEG91JU9UdliRdQrRb3Hi/Hyno3EOs7BRE82a5AHKFdq9J+KNK2VrpW4c1pyFHzzTfhpBC4iTb7SOxVJ6eqINC1etrNfZaeWTdG9wvuFslF19AC9yV1ufukA9ibJTTbj90V17ASmyACnm283XnNBF0AVUQYXjPCyPqyNzq9w/lJyteqmbmOA5KzDrGJ0VW4254UqxVhpOmSA+uX7+R70BqOk6UYto3B/b3IDWa2pikcBdp7WUVS6lUSOPqC5b5PKjRvUtLmgduoZLDw43QlLLqUMlpbFpOTZTTKnc4g5JH7Lvobx+a/lARpVQWvBccqVnqQ5uL38qAaPTOOAlmpxl547ICampy5twQo2pc03s79LpipqN1xGfugpJyLbnWN0BTXkXFw0eDyg6+Uk7eAE1NUEm4OAmZ5g+KwN/koBK15te4soKudk4UlUyknZYXUTVEl57qxEz0fWGkmBv7Sc/C0/Tq5sjRtkDgf8qyGgaYyNv8AN2UtR1OqN1KmoqAue9xsG3Sw1rTajdEbXv2uoXXquWkpHVMJG9nPhXHTuj6+Skhe9xG5gLs97IjX+k6ak6cqZZve7YSQR3sVDVX+l9dUdTh/qNDXM72wcrY9F0yOjjFm++yy7+z3p7odMkqSzD3EC/wVtMI9tiBfyqyRwBfJSt1x8JMlxkLl8X7+EET1IzdTF23jgqruZZ1xgq4as31KR4yMqrvtfjJwFUpmMbnW4+6daHflwvBt8d056ZFgSb+UQnbi/dAa9pUOq0LqaaMXcQd1sj9VK7QM+F61wR5z9kVfx8BeD7ZtYJLT7jleNjwinA6wuUrdhMXN7Hsu7xb5QKkN8E2KoPXkTDUsIcL3yrxI4bcqhfUCpETmkgWvhCKbU6LBVSHfYNPdNO6OpAzdFM0O/XK7NqzI/c5wtbsmm65E5uJDnlZbB1Wgspxta4E3uSgalkcEbiDchO1+vRgOO4m3lVXVtWEgL2vIDsgIParqRimO047oA6r/AJXgXVf1GtL7kOJUdHUuDtxJVxNWqXUyzNkg1kcg5tdVySqe5lsXSW1L7ZwmGp6Wqa3jJHCYkrBtJ7nlRImcXXuuPlO3hMBE9RuG4YIQ8RdJJfklMF5T9Dd0oA8qon9Npi4tPPwtk+jHRlNVag/WZ2guiIMd+11leksG4A4wvoX6MuEehOa7uBwoVdYqNoFgRYKK6uo2TaTJT32l+ASp8PAbccKC6jnG1rfJCIA6B0aPR9JbS2F7k383KtbNoFrfoo+hDWxMB7eEXvAFyg5LcOvfCaLgOcrz5M5/RNF9sEi6QJqrGMi+SFXKhtnusLFWB7rghQtc0CRwHdVKFY0jk/8A2nhgn2m6bFhm90tmRg8+UHWtvgiy6LZ7hcJtc37LheNtwMILrcfslh2LA5TAdgW/qnA7OSEUoknNrrhIvyvXuvOFzcoESH2mwx3VC+p9I+XSzNCCHMuRZXx/e+R8IOvpYqiF0cjQ5rhayD5dmrJHyviMpa8XBCjJdTdTj0jJY91q3X/0rk1B76vSJPSlvcgk2P7LF+pem+oNKqHQ1dJM7Z/O1psmDtZqTj7i/couqrDJ/Nz2QJkcLtcTcYsU3Z10CpHEuyUgAuSmgk2PCda1o4/qga2kctXS0nlOF2PlI39iivEBvdcc6+bJDySfheFyg9fPCO0sNbKHO/RCRxkusVKadSncHvBI8BBYtJO9wLhY/wCy336PPD9HkYB+W1gsB06zCL8XwtG6I6sfoUcsbbWlIyRgLK38bpu7cKv6xIH6jHEbYVC1/wCoNY2iLqR7ASMXHdQ3SPVlZqPWtE2smZ6f4d5f2zhaxjW1xyMjju4huPKZl1GmYLyVDRZZZ1t1RJU1RpqSVzYY+SDa6q7tQnfzPMR/6yrjN7bfPr2lxjc6raB5UcOrNEkqG08Va173usAB3WF6qaqdxcyWY+AHFWf6UU1JE+XVK+du7LGse7IIPKWE61snqnZclV/qHVI6N297fb5Tcmv0HuBqGf8A7KMr9e0uWF0crmuacEXF1MW0LJ1XTt9wYHeMoeTrDaTaAEHnKp+tyUzKwtppBtd7gL3sgmTXvY5+VrGPVXabrCYna2PbjBugZ+rdQ7Pc0DtdVkzutyM4QOpVYp4HSXwDY37q4bX1RuGLcpwOba45QpIvcnd9krdYLnrqKD8g90oPFroYOwLm/hLDiMlNDznCwIJ+ybfk24K5uPhdvjye5TQja4cHKBrtPoqxrmVtHFODzvCPvg+4JDrAZVGadV/Sbp7WA51HGKGQ/wDlMGT+q+fOtOn5um9bqKB/vbE8tDjyV9ikkSf7r5x+usBZ1LLNtw9xJKgyneB2yvF9/hPzQAm44TXoXODhNU2b5XA1xKIbTux8ouGmbjcU1QMUD3mwblGwUBBBd2UhBCyIXblPi44YR8oYFjo2tcH7QfhFxZ4bt+yS43wRZOQl7xYNwooymtcAAfJUm/aafcCbNUbTBoHF/IR8TgWbWuFuwQputlDqIljjjm6jdHqJWSGuieWujcGXHgpeqVlPHTPgfUMMmTZB6PL/AN3qtwHu/EssVtyrQaF1LUlpcBuPIsjDDTx+/wBBnp34+VW6KpMIa4n3EC6mWVInp7bT97qsTDutVNJTaY6dkLGvA9tu6z7S9YnhrHMkkPpvee/FyjOptTL6j+72yA7MOKrNUS512i1u6jWL+ZzI1u124HvdcmnawAuyeyqui6t6Nqad92Hg+FKahU+nCLSBwfwQrrOG6idzqguvb7J+mqfUds3Z/wBVDeu12b+7yuCo9N2XYVMWUEudznx2Va6s1AulZTMtge4X7qShrY3UMjnHa5jSRcqmVUr6ipfKQSXG6lXmPuDdYYsuh9xz+6HLmg3BtdcMgtnjysOgsSC/wlepfugXzbW7r3TLKsOd5CCXa/tdLDxa97KN9cbbk8C9/Crtb1/01SVYppdRj3g2I8ILmX/ZMyvN/Krp6z6ZEPrO1SMMKqXWv1U02i0+VmkSNqJyLMe02LSqJL6kfULT+lITFE9s9YRho9wH3sss6jr5eqNBGqTxtE8rdxDRgLO66oqta1sGolc988mSe1ytRotObRaXHQB+WN2k25UWMslie1xaAcFN2cDYt/orB1FRvpawki7XcKLNrZyo1geI2dbJRUWfulNjZtJA+6JhjjBB25QIj3cWynGtcQBdOloH6JQDS67hb4QIbHc27p6JtiQMNXmlnjhKvk2N2jsgfYG8E2PayeiNsnBQkZvnuiRbB/xHIIvqnTo5ab8XFiQfmHwq5RV8tPEYb/w3ODnD5CuepN30cvt/lVEkaGyEdrqxmxe9Pqqepp2ysmaDbhzrIt9YaKF8wnjcS0gAOuFnbXhuQnBUlzdjrgdlvXPwdq6qafUJKh/53m5DURF7h78FRrZHsffuFYtKrtKqGCOpp2sk43EqNAoacSScgZROrUlSKNj43uLWZIvlS0ehxSu9Wlqg9hNw0DhSjdLqi0iSElts/KqVnAllB/O5dfNI7lxU7rfTmoQ1BkhpXGN2cIFmg6s/8tI5QO9OwvqZn+o92zb3OCi6uijiLtrAM8qT0TRqylpRHLARJe6Lq9OqSzaYC4FVK+i31gDzf9E2/UY25e9oC+d6b6ha414EzpHNvm5KmaX6jsLNtVG1xv3us41rXtQ1L1bBjto/mQw1MQG7nXx2We0XX+kTyBkr9v8A7eVYNN1nSK9u5k7LDm+FcE/Va6+ejljF2RbSCeDx5Xz91RSS0dZJIHPfE952vJJzfyrZ1zW65SVb6mm3N00OsNrvzDzZVrUZZtYgLKDdNT07fUdcWsTyggm1M22zppCPG4pc1UPRvyflCRB0lT6LY3F5NgAFb9O6A1KqpDNVfwWkXFiLoIj6eUv43qIbgDs94/da9UsLpXXZm/NlVuiulhouqunMpku22bK9PYX4DRd2fss1uKR1Vp34qmuG2IWfyRmKVzCDdpstrrKQSNcwtFiOVnPVOkGlqHSBvsJUVXonG2U8xxBFhgJLW+61s+EVGwbcoPMPqPvwflee05dwflONjyABfynWsDsOFwO6AZu6w3EcJ+Nv8MEA3TghZfJS2MAADTcIExNt+YYTpuDuFvleABdtuUoN/MSdo7Ad0A9YA+leGbr24uqdWUtRGXSujcI7824W5dEdEjWKF9ZUFzGkEMxyQgZOlDJp2q0joGyBlQGtJ5GFYzaxFeUv1JoVbotY6KqhcG39rrYUQVUOPs5jdv5u69StL52sBsSbJtji14ITswdHIHgbDyEE9Syzae/L3lv3UrRdcy0zvRdHvaP+m5VXm1SWSlELoxe35r5Un0DQ09Xq4fVtDo2EEgjBVRa4utKKRmKOV0h/lLQVGaz1Drj4j+G010UPl0Of3Wi6ZpWgSyCSHTIA5vBDSjNbp2Oo3MFOwNI/L2VGIU/VGpQyHe5p84ypOLryuiaGtjiNuNzAVM1HR9HUPfNu9MEnDQl6d0rp0Z98Yl/9TUwf/9k=','2026-09-29 18:36:52','student','2005-08-07',NULL,'other',1,'home,board','local',NULL,NULL),('be3c2146-b04e-11f1-a635-bce92fbf939a','ayush','ayushbahuguna98@gmail.com','$2b$10$0vTYtlI8ro6PTUs1MJWrse5VbUFBUREC2ngxB5jjthpoTgZN5tMX2',NULL,'2026-09-14 15:12:47',NULL,NULL,NULL,NULL,0,'home,board','local',NULL,NULL),('eb27a635-eda5-11f1-a036-bce92fbf939a','umesh','umesh@gmail.com','$2b$10$AB9ypvTTZsu9iMXgEjTbbuZs7CLIC6sfxtmCCv365Tk3RTMHLVnV2','https://i.pravatar.cc/80?img=47','2026-12-01 16:40:29','student','2026-11-30',NULL,'other',1,'home,board','local',NULL,'{\"theme\":\"slate\",\"notifications\":{\"email\":true,\"desktop\":true,\"sipper_mentions\":true,\"weekly_digest\":true}}');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `workspace_members`
--

DROP TABLE IF EXISTS `workspace_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `workspace_members` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `workspace_id` char(36) DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `role` enum('owner','admin','member') DEFAULT 'member',
  `joined_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `workspace_id` (`workspace_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `workspace_members_ibfk_1` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE,
  CONSTRAINT `workspace_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `workspace_members`
--

LOCK TABLES `workspace_members` WRITE;
/*!40000 ALTER TABLE `workspace_members` DISABLE KEYS */;
INSERT INTO `workspace_members` VALUES ('01a1dae0-a871-49f3-8a8a-4da6e2219e58','10e46c9e-edb7-11f1-a036-bce92fbf939a','2a7b6171-2bb1-4e12-ae98-af309e1a1dcb','owner','2026-12-01 18:43:14'),('0b6463fd-99b0-42f9-a489-cba68413fefc','be440359-bc34-11f1-b226-bce92fbf939a','bd968448-bc34-11f1-b226-bce92fbf939a','owner','2026-09-29 18:36:54'),('0cefd0ef-7171-40ea-a5e6-cd81e0e194d3','14544653-f589-11f1-8dd3-bce92fbf939a','6aeea7e1-e8e8-4361-8183-3c1a989b53e7','owner','2026-12-11 17:34:12'),('1d82bcaa-2622-44c4-a9e0-7eaed269255c','9eb3bf2c-e643-11f1-9182-bce92fbf939a','9ea498de-e643-11f1-9182-bce92fbf939a','owner','2026-11-22 07:09:12'),('3a74ca3b-061e-4004-a93f-3a9737a8078d','4876adbf-c6c4-11f1-8ae7-bce92fbf939a','48696f7b-c6c4-11f1-8ae7-bce92fbf939a','owner','2026-10-13 05:09:35'),('41c4780c-780c-4935-acab-6e92250c5e73','737ee25b-f5fb-11f1-aab9-bce92fbf939a','6c404293-282d-4abd-b4f3-58887d80c38c','owner','2026-12-12 07:12:54'),('56c9d829-3557-4435-a83e-40cd01399e2e','eb291856-eda5-11f1-a036-bce92fbf939a','eb27a635-eda5-11f1-a036-bce92fbf939a','owner','2026-12-01 16:40:29'),('583c367d-e644-11f1-9182-bce92fbf939a','6024580e-b04c-11f1-a635-bce92fbf939a','7e724425-af38-11f1-87a4-bce92fbf939a','owner','2026-11-22 07:14:23'),('60379ede-b04c-11f1-a635-bce92fbf939a','6024580e-b04c-11f1-a635-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','owner','2026-09-14 14:55:50'),('b18a6878-b69b-11f1-b60e-bce92fbf939a','b1842725-b69b-11f1-b60e-bce92fbf939a','b1818d22-b69b-11f1-b60e-bce92fbf939a','owner','2026-09-22 15:38:44'),('be553e63-b04e-11f1-a635-bce92fbf939a','be46cc07-b04e-11f1-a635-bce92fbf939a','be3c2146-b04e-11f1-a635-bce92fbf939a','owner','2026-09-14 15:12:47'),('c049d664-e8a2-4803-a8ae-585b7f2a341f','431533ee-edb7-11f1-a036-bce92fbf939a','82b1b363-ba09-49ae-bdd5-02a0f2415bed','owner','2026-12-01 18:44:38'),('d3e17be2-6aa4-44b3-91e5-2b518917ae84','a3dcd4d7-ec76-11f1-a036-bce92fbf939a','a3d92815-ec76-11f1-a036-bce92fbf939a','owner','2026-11-30 04:29:32'),('d9249b0c-e924-44bc-a6aa-ea223ca62da6','be440359-bc34-11f1-b226-bce92fbf939a','5ff8d9d1-b04c-11f1-a635-bce92fbf939a','member','2026-10-01 06:22:40'),('e92b7bc2-2fd3-4b77-9b5a-7d5ba0bd1459','10f93651-fd20-11f1-a766-bce92fbf939a','004b8651-57b0-47d5-b366-a893ba904bb7','owner','2026-12-21 09:22:39'),('eaf5c208-e35a-460a-be06-fb013f9bbf76','18d0e66e-c7a0-11f1-8ae7-bce92fbf939a','18a7bcf9-c7a0-11f1-8ae7-bce92fbf939a','owner','2026-10-14 07:23:05');
/*!40000 ALTER TABLE `workspace_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `workspaces`
--

DROP TABLE IF EXISTS `workspaces`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `workspaces` (
  `id` char(36) NOT NULL DEFAULT (uuid()),
  `name` varchar(100) NOT NULL,
  `owner_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `plan` varchar(20) NOT NULL DEFAULT 'free',
  `plan_expires_at` timestamp NULL DEFAULT NULL,
  `auto_sync_sipper` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  CONSTRAINT `workspaces_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `workspaces`
--

LOCK TABLES `workspaces` WRITE;
/*!40000 ALTER TABLE `workspaces` DISABLE KEYS */;
INSERT INTO `workspaces` VALUES ('10e46c9e-edb7-11f1-a036-bce92fbf939a','ayush\'s Workspace',NULL,'2026-12-01 18:43:14','free',NULL,0),('10f93651-fd20-11f1-a766-bce92fbf939a','asd\'s Workspace',NULL,'2026-12-21 09:22:38','free',NULL,0),('14544653-f589-11f1-8dd3-bce92fbf939a','anuj\'s Workspace',NULL,'2026-12-11 17:34:12','free',NULL,0),('18d0e66e-c7a0-11f1-8ae7-bce92fbf939a','umesh \'s Workspace',NULL,'2026-10-14 07:23:05','free',NULL,0),('431533ee-edb7-11f1-a036-bce92fbf939a','alex\'s Workspace',NULL,'2026-12-01 18:44:38','free',NULL,0),('4876adbf-c6c4-11f1-8ae7-bce92fbf939a','arun singh negi\'s Workspace',NULL,'2026-10-13 05:09:35','free',NULL,0),('5552b8af-af83-11f1-87a4-bce92fbf939a','Pulse Workspace',NULL,'2026-09-13 14:56:43','free',NULL,0),('6024580e-b04c-11f1-a635-bce92fbf939a','ayush \'s Workspace',NULL,'2026-09-14 14:55:50','yearly','2027-12-12 07:10:43',1),('737ee25b-f5fb-11f1-aab9-bce92fbf939a','arun\'s Workspace',NULL,'2026-12-12 07:12:54','free',NULL,0),('9eb3bf2c-e643-11f1-9182-bce92fbf939a','arun\'s Workspace',NULL,'2026-11-22 07:09:12','free',NULL,0),('9fe594fd-af83-11f1-87a4-bce92fbf939a','Pulse Workspace',NULL,'2026-09-13 14:58:48','free',NULL,0),('a3dcd4d7-ec76-11f1-a036-bce92fbf939a','yash\'s Workspace',NULL,'2026-11-30 04:29:32','free',NULL,0),('aeb34117-af86-11f1-87a4-bce92fbf939a','Pulse Workspace',NULL,'2026-09-13 15:20:41','free',NULL,0),('b1842725-b69b-11f1-b60e-bce92fbf939a','umesh\'s Workspace',NULL,'2026-09-22 15:38:43','free',NULL,0),('be440359-bc34-11f1-b226-bce92fbf939a','ayushbahuguna\'s Workspace',NULL,'2026-09-29 18:36:53','free',NULL,0),('be46cc07-b04e-11f1-a635-bce92fbf939a','ayush\'s Workspace',NULL,'2026-09-14 15:12:47','free',NULL,0),('eb291856-eda5-11f1-a036-bce92fbf939a','umesh\'s Workspace',NULL,'2026-12-01 16:40:29','free',NULL,0);
/*!40000 ALTER TABLE `workspaces` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'pulse_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-28  4:53:06
