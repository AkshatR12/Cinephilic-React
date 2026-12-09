-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: cinephilic_db
-- ------------------------------------------------------
-- Server version	8.0.46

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
-- Current Database: `cinephilic_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `cinephilic_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `cinephilic_db`;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `booking_ref` varchar(32) NOT NULL,
  `user_id` bigint NOT NULL,
  `show_id` bigint NOT NULL,
  `seats_csv` varchar(255) NOT NULL,
  `ticket_count` int NOT NULL,
  `subtotal` int NOT NULL,
  `convenience_fee` int NOT NULL DEFAULT '30',
  `discount_amount` int NOT NULL DEFAULT '0',
  `promo_code` varchar(40) DEFAULT NULL,
  `final_amount` int NOT NULL,
  `payment_method` varchar(60) NOT NULL,
  `booking_status` varchar(30) NOT NULL DEFAULT 'Confirmed',
  `qr_payload` varchar(500) NOT NULL,
  `booked_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_ref` (`booking_ref`),
  KEY `fk_bookings_show` (`show_id`),
  KEY `idx_bookings_user` (`user_id`),
  CONSTRAINT `fk_bookings_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`id`),
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,'CNV-702598',3,3,'A1,A2',2,960,30,0,NULL,990,'upi','Confirmed','CINEPHILIC-REF:CNV-702598|MOVIE:Mirzapur: The Movie|SEATS:A1,A2|TIME:06:45 PM','2026-11-27 22:56:40'),(2,'CNV-135364',4,3,'A3,A4',2,960,30,0,NULL,990,'upi','Cancelled (Refunded)','CINEPHILIC-REF:CNV-135364|MOVIE:Mirzapur: The Movie|SEATS:A3,A4|TIME:06:45 PM','2026-11-27 22:58:35'),(3,'CNV-850326',5,3,'A3,A4',2,960,30,0,NULL,990,'upi','Cancelled (Refunded)','CINEPHILIC-REF:CNV-850326|MOVIE:Ramayana: Part One|SEATS:A3,A4|TIME:06:45 PM','2026-11-30 04:02:13');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','init schema','SQL','V1__init_schema.sql',1925845368,'root','2026-11-28 03:47:57',230,1),(2,'2','seed movies','SQL','V2__seed_movies.sql',608271118,'root','2026-11-28 03:47:57',14,1),(3,'3','seed theatres shows admin','SQL','V3__seed_theatres_shows_admin.sql',-392885342,'root','2026-11-28 03:47:57',9,1),(4,'4','add user profile details','SQL','V4__add_user_profile_details.sql',693370546,'root','2026-11-28 04:26:32',97,1),(5,'5','sync chandigarh movies catalog','SQL','V5__sync_chandigarh_movies_catalog.sql',-1510512208,'root','2026-11-30 09:13:56',648,1),(6,'6','add chandigarh theatres','SQL','V6__add_chandigarh_theatres.sql',1502903765,'root','2026-11-30 09:39:22',585,1),(7,'7','clean theatre names','SQL','V7__clean_theatre_names.sql',-1109401712,'root','2026-11-30 10:03:47',20,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movie_cast`
--

DROP TABLE IF EXISTS `movie_cast`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movie_cast` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `movie_id` bigint NOT NULL,
  `name` varchar(150) NOT NULL,
  `character_name` varchar(180) NOT NULL,
  `photo_url` text,
  `display_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_movie_cast_movie` (`movie_id`),
  CONSTRAINT `fk_movie_cast_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=125 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movie_cast`
--

LOCK TABLES `movie_cast` WRITE;
/*!40000 ALTER TABLE `movie_cast` DISABLE KEYS */;
INSERT INTO `movie_cast` VALUES (62,101,'Ranbir Kapoor','Lord Ram','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Ranbir_Kapoor_at_Ramayana_special_event_in_Sep_26_%28cropped%29.jpg/330px-Ranbir_Kapoor_at_Ramayana_special_event_in_Sep_26_%28cropped%29.jpg',1),(63,101,'Sai Pallavi','Sita','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Sai_Pallavi_attending_the_world_premiere_of_Ramayana_Part_1_in_Los_Angeles.jpg/330px-Sai_Pallavi_attending_the_world_premiere_of_Ramayana_Part_1_in_Los_Angeles.jpg',2),(64,101,'Yash','Ravana','https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Yash_at_the_%E2%80%98KGF%E2%80%99_Press_Meet_In_Chennai_%28cropped%29.jpg/330px-Yash_at_the_%E2%80%98KGF%E2%80%99_Press_Meet_In_Chennai_%28cropped%29.jpg',3),(65,101,'Sunny Deol','Lord Hanuman','https://upload.wikimedia.org/wikipedia/commons/d/d9/Sunny_Paaji_2024.jpg',4),(66,102,'Ajay Devgn','Vijay Salgaonkar','https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Ajay_Devgn_at_the_trailer_launch_of_Raid_2.jpg/330px-Ajay_Devgn_at_the_trailer_launch_of_Raid_2.jpg',1),(67,102,'Tabu','Meera Deshmukh','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tabu_in_2024.jpg/330px-Tabu_in_2024.jpg',2),(68,102,'Jaideep Ahlawat','Rajveer Singh Tomar','https://commons.wikimedia.org/wiki/Special:Redirect/file/Jaideep_Ahlawat.jpg',3),(69,102,'Shriya Saran','Nandini Salgaonkar','https://upload.wikimedia.org/wikipedia/commons/7/7d/Shriya_Saran_at_walk_the_ramp_for_Lakshmi_Manchu%E2%80%99s_Teach_for_Change_9th_Annual_Fundraiser_Fashion_Show_2_%28cropped%29.jpg',4),(70,103,'Joseph Zada','Haymitch Abernathy','',1),(71,103,'Ralph Fiennes','President Coriolanus Snow','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/ConclaveBFILFF101024_%2816_of_44%29_%2854062064271%29_%28cropped%29.jpg/330px-ConclaveBFILFF101024_%2816_of_44%29_%2854062064271%29_%28cropped%29.jpg',2),(72,103,'Mckenna Grace','Maysilee Donner','https://commons.wikimedia.org/wiki/Special:Redirect/file/McKenna_Grace_at_WWD_Style_Awards_2026.jpg',3),(73,103,'Whitney Peak','Lenore Dove Baird','',4),(74,104,'Ayushmann Khurrana','Prem','https://commons.wikimedia.org/wiki/Special:Redirect/file/Ayushmann_Khurrana_promoting_Andhadhun.jpg',1),(75,104,'Sharvari Wagh','Purva','https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Sharvari_Wagh_IMDb.png/330px-Sharvari_Wagh_IMDb.png',2),(76,104,'Anupam Kher','Raghuveer','',3),(77,104,'Saumya Tandon','Jia','',4),(78,105,'Gippy Grewal','Jass Dhillon','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Gippy_Grewal_grace_the_premiere_of_Jatt_Nuu_Chudail_Takri_%28Cropped%29.jpg/330px-Gippy_Grewal_grace_the_premiere_of_Jatt_Nuu_Chudail_Takri_%28Cropped%29.jpg',1),(79,105,'Sargun Mehta','Meet','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Sargun_Mehta_at_Ravi_Dubey%27s_birthday%2C_2017_%28cropped%29.jpg/330px-Sargun_Mehta_at_Ravi_Dubey%27s_birthday%2C_2017_%28cropped%29.jpg',2),(80,105,'Binnu Dhillon','Goldie Dhillon','',3),(81,105,'Gurpreet Ghuggi','Advocate Dhillon','',4),(82,106,'Ryunosuke Kamiki','Koichi Shikishima','https://commons.wikimedia.org/wiki/Special:Redirect/file/Ryunosuke_Kamiki_at_Tokyo_FilmEx_2020_(cropped).jpg',1),(83,106,'Minami Hamabe','Noriko Shikishima','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Minami_Hamabe_at_NYFF_2026_04_%28cropped%29.jpg/330px-Minami_Hamabe_at_NYFF_2026_04_%28cropped%29.jpg',2),(84,106,'Hidetaka Yoshioka','Kenji Noda','',3),(85,106,'Sakura Ando','Sumiko Ota','',4),(86,107,'Bill Hader','The Cat in the Hat (Voice)','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Bill_Hader_%2829419489470%29_%28cropped%29.jpg/330px-Bill_Hader_%2829419489470%29_%28cropped%29.jpg',1),(87,107,'Xochitl Gomez','Gabby (Voice)','https://commons.wikimedia.org/wiki/Special:Redirect/file/Xochitl_Gomez_(2022).jpg',2),(88,107,'Quinta Brunson','Sherrie (Voice)','',3),(89,107,'Giancarlo Esposito','Mr. Hoogeboom (Voice)','',4),(90,108,'Hailee Steinfeld','Billie Doe (Voice)','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Hailee_Steinfeld_by_Gage_Skidmore.jpg/330px-Hailee_Steinfeld_by_Gage_Skidmore.jpg',1),(91,108,'Rashida Jones','Alice Doe (Voice)','https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Rashida_Jones_2017_%28cropped%29.jpg/330px-Rashida_Jones_2017_%28cropped%29.jpg',2),(92,108,'Jodie Foster','Queen Celeste (Voice)','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Jodie_Foster_Taxi_Driver_Tribeca_Festival_2026-20_%28cropped%29.jpg/330px-Jodie_Foster_Taxi_Driver_Tribeca_Festival_2026-20_%28cropped%29.jpg',3),(93,108,'Walton Goggins','Beef Roger Crummchuk (Voice)','',4),(94,109,'Johnny Depp','Ebenezer Scrooge','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Johnny_Depp_2020.jpg/330px-Johnny_Depp_2020.jpg',1),(95,109,'Rupert Grint','Bob Cratchit','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg/330px-Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg',2),(96,109,'Ian McKellen','Jacob Marley','https://commons.wikimedia.org/wiki/Special:Redirect/file/Sir_Ian_McKellen_by_Gage_Skidmore.jpg',3),(97,109,'Sam Claflin','Fred','',4),(98,110,'Emraan Hashmi','Agent Eshwar (G9)','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Emraan_Filmfare_Magazine_Launch.jpg/330px-Emraan_Filmfare_Magazine_Launch.jpg',1),(99,110,'Genelia Deshmukh','Aarti','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Genelia_at_HDIL_India_Couture_Week.jpg/330px-Genelia_at_HDIL_India_Couture_Week.jpg',2),(100,110,'Aparshakti Khurana','Desu Rathi','https://upload.wikimedia.org/wikipedia/commons/7/7f/Aparshakti_Khurana_at_Zee_Cine_Awards_2024.jpg',3),(101,110,'Abhishek Singh','IPS Satyajeet Rana','',4),(102,111,'Jassie Gill','Harman','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Jassie_Gill.jpg/330px-Jassie_Gill.jpg',1),(103,111,'Neha Sharma','Seerat','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Neha_Sharma_snapped_in_Bandra_%28cropped%29.jpg/330px-Neha_Sharma_snapped_in_Bandra_%28cropped%29.jpg',2),(104,111,'Karamjit Anmol','Chacha Ji','',3),(105,111,'Nirmal Rishi','Bebe','',4),(106,112,'Viraj Ghelani','Mann Patel','',1),(107,112,'Arjun Tanwar','Armaan','',2),(108,112,'Pragati Nagpal','Rhea','',3),(109,112,'Jaanyaa Joshi','Tara','',4),(110,113,'Robert Downey Jr.','Tony Stark / Iron Man','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg/500px-RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg',1),(111,113,'Chris Evans','Steve Rogers / Captain America','https://commons.wikimedia.org/wiki/Special:Redirect/file/Chris_evans.jpg',2),(112,113,'Chris Hemsworth','Thor','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Chris_Hemsworth_-_Crime_101.jpg/500px-Chris_Hemsworth_-_Crime_101.jpg',3),(113,113,'Mark Ruffalo','Bruce Banner / Hulk','https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg/500px-Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg',4),(114,114,'Pankaj Tripathi','Akhandanand Tripathi (Kaleen Bhaiya)','https://commons.wikimedia.org/wiki/Special:Redirect/file/Pankaj_Tripathi.jpg',1),(115,114,'Ali Fazal','Govind \'Guddu\' Pandit','https://commons.wikimedia.org/wiki/Special:Redirect/file/Ali_Fazal.jpg',2),(116,114,'Divyenndu','Phoolchand \'Munna\' Tripathi','https://commons.wikimedia.org/wiki/Special:Redirect/file/Divyendu_Sharma_at_the_premiere_of_Kill_cropped.jpg',3),(117,114,'Rasika Dugal','Beena Tripathi','https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Rasika_Dugal_at_Grazia_Young_Fashion_Awards_2024.jpg/500px-Rasika_Dugal_at_Grazia_Young_Fashion_Awards_2024.jpg',4),(118,115,'Tom Holland','Peter Parker / Spider-Man','https://commons.wikimedia.org/wiki/Special:Redirect/file/TomHolland-byPhilipRomano.jpg',1),(119,115,'Zendaya','MJ','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Zendaya-byPhilipRomano.jpg/500px-Zendaya-byPhilipRomano.jpg',2),(120,115,'Sadie Sink','Felicia Hardy / Black Cat','https://commons.wikimedia.org/wiki/Special:Redirect/file/Sadie_Sink_(35409065363).jpg',3),(121,115,'Jon Bernthal','Frank Castle / Punisher','https://commons.wikimedia.org/wiki/Special:Redirect/file/Jon_Bernthal.jpg',4),(122,116,'Karthi','Chandra Bose (Sardar) / Inspector Vijay','https://commons.wikimedia.org/wiki/Special:Redirect/file/Karthi.jpg',1),(123,116,'SJ Suryah','Agent Devaraj','',2),(124,116,'Malavika Mohanan','Anitha','https://commons.wikimedia.org/wiki/Special:Redirect/file/Malavika_Mohanan.jpg',3);
/*!40000 ALTER TABLE `movie_cast` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movie_genres`
--

DROP TABLE IF EXISTS `movie_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movie_genres` (
  `movie_id` bigint NOT NULL,
  `genre` varchar(60) NOT NULL,
  PRIMARY KEY (`movie_id`,`genre`),
  CONSTRAINT `fk_movie_genres_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movie_genres`
--

LOCK TABLES `movie_genres` WRITE;
/*!40000 ALTER TABLE `movie_genres` DISABLE KEYS */;
INSERT INTO `movie_genres` VALUES (101,'Action'),(101,'Adventure'),(101,'Fantasy'),(101,'Mythology'),(102,'Crime'),(102,'Drama'),(102,'Thriller'),(103,'Action'),(103,'Adventure'),(103,'Sci-Fi'),(103,'Thriller'),(104,'Drama'),(104,'Family'),(104,'Musical'),(104,'Romantic'),(105,'Comedy'),(105,'Family'),(106,'Action'),(106,'Sci-Fi'),(106,'Thriller'),(107,'Animation'),(107,'Comedy'),(107,'Family'),(107,'Fantasy'),(108,'Adventure'),(108,'Animation'),(108,'Comedy'),(108,'Family'),(108,'Fantasy'),(109,'Drama'),(109,'Fantasy'),(109,'Horror'),(110,'Action'),(110,'Crime'),(110,'Thriller'),(111,'Comedy'),(111,'Family'),(111,'Romantic'),(112,'Comedy'),(112,'Drama'),(113,'Action'),(113,'Adventure'),(113,'Sci-Fi'),(114,'Action'),(114,'Crime'),(114,'Drama'),(115,'Action'),(115,'Adventure'),(115,'Sci-Fi'),(116,'Action'),(116,'Spy'),(116,'Thriller');
/*!40000 ALTER TABLE `movie_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movies`
--

DROP TABLE IF EXISTS `movies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `tagline` varchar(350) DEFAULT NULL,
  `category` varchar(50) NOT NULL,
  `language` varchar(150) NOT NULL,
  `rating` decimal(3,1) DEFAULT '8.0',
  `runtime` varchar(40) DEFAULT NULL,
  `release_year` int DEFAULT NULL,
  `release_date` varchar(60) DEFAULT NULL,
  `price` int NOT NULL DEFAULT '280',
  `status` varchar(30) NOT NULL DEFAULT 'now_showing',
  `format` varchar(150) DEFAULT NULL,
  `overview` text,
  `poster_path` varchar(500) DEFAULT NULL,
  `banner_path` varchar(500) DEFAULT NULL,
  `backdrop_path` varchar(500) DEFAULT NULL,
  `director` varchar(150) DEFAULT NULL,
  `trailer_key` varchar(80) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_movies_category` (`category`),
  KEY `idx_movies_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=118 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
INSERT INTO `movies` VALUES (101,'Ramayana: Part One','Witness the greatest epic ever told.','bollywood','Hindi • Tamil • Telugu',9.4,'3h 15m',2026,'5 Nov, 2026',340,'now_showing','IMAX 3D • 4DX 3D • 3D • 2D','Directed by Nitesh Tiwari, this monumental mythological epic follows Prince Rama\'s exile, unwavering devotion, and legendary battle against the demon king Ravana.','attributes/posters/ramayana.jpg','attributes/banner/hanuman_ansh_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Nitesh Tiwari','YZ2FbpJDVf0','2026-11-28 03:47:57','2026-11-30 09:13:55'),(102,'Drishyam: The Conclusion','The final chapter of truth and deception.','bollywood','Hindi',9.1,'2h 35m',2026,'2 Oct, 2026',300,'now_showing','IMAX 2D • 2D','Seven years after hiding every trace, Vijay Salgaonkar faces his sharpest adversary yet as a special investigator reopens the case.','attributes/posters/drishyam_3.jpg','attributes/banner/daayra_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Abhishek Pathak','khru4exyahg','2026-11-28 03:47:57','2026-11-30 09:13:55'),(103,'The Hunger Games: Sunrise on the Reaping','Fifty years of the Capitol\'s deadliest game.','hollywood','English • Hindi',9.0,'2h 40m',2026,'20 Nov, 2026',320,'now_showing','IMAX 2D • 2D','A young Haymitch Abernathy from District 12 is reaped for the brutal 50th Hunger Games where twice as many tributes enter the arena.','attributes/posters/sunrise_reaping.jpg','attributes/banner/fall_2_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','Francis Lawrence','j7jPnwE3GjA','2026-11-28 03:47:57','2026-11-30 09:13:55'),(104,'Yeh Prem Mol Liya','Some bonds are written in music and family.','bollywood','Hindi',9.2,'2h 28m',2026,'27 Nov, 2026',280,'now_showing','2D • Dolby Atmos','A heartwarming musical family romance following Prem and Purva as tradition and heartfelt sacrifices bring two households together.','attributes/posters/yeh_prem_mol_liya.jpg','attributes/banner/jeevan_bheema_yojana_banner.jpg','assets/images/hero_cinema_girl_1789711763078.jpg','Sooraj R. Barjatya','kQDd1AhGIHk','2026-11-28 03:47:57','2026-11-30 09:13:55'),(105,'Carry On Jatta 4','Double confusion, four times the laughter.','regional','Punjabi',8.9,'2h 25m',2026,'16 Oct, 2026',260,'now_showing','2D','The Dhillon household returns in full comedic mayhem when Jass and Goldie spin a web of lies in Chandigarh.','attributes/posters/carry_on_jatta_4.jpg','attributes/banner/singh_vs_kaur_2_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','Smeep Kang','kQDd1AhGIHk','2026-11-28 03:47:57','2026-11-30 09:13:55'),(106,'Godzilla Minus Zero','When survival itself is tested.','hollywood','Japanese • English • Hindi',9.0,'2h 18m',2026,'20 Nov, 2026',310,'now_showing','IMAX 2D • 4DX • 2D','Set in 1949 postwar Japan, Koichi Shikishima and biologist Kanji Murakami confront an unprecedented oceanic threat as Godzilla resurfaces.','attributes/posters/godzilla_minus_zero.jpg','attributes/banner/resident_evil_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Takashi Yamazaki','mNd1gb19A-c','2026-11-28 03:47:57','2026-11-30 09:13:55'),(107,'The Cat in the Hat','Mischief has never worn a taller hat.','hollywood','English • Hindi',8.4,'1h 36m',2026,'6 Nov, 2026',250,'now_showing','3D • 2D','The chaotic Cat goes wildly off-script in dazzling animated colour to cheer up two kids struggling with a move.','attributes/posters/cat_in_the_hat.png','attributes/banner/paw_patrol_banner.jpg','assets/images/hero_cinema_girl_1789711763078.jpg','Alessandro Carloni & Erica Rivinoja','j7jPnwE3GjA','2026-11-28 03:47:57','2026-11-30 09:13:55'),(108,'Hexed','Magic runs in the family.','hollywood','English • Hindi',8.8,'1h 43m',2026,'25 Nov, 2026',280,'now_showing','3D • 4DX 3D • 2D','Billie Doe and her mother Alice uncover hidden magical abilities that propel them into an unseen supernatural realm.','attributes/posters/hexed.jpg','attributes/banner/practical_magic_2_banner.jpg','assets/images/hero_cinema_girl_1789711763078.jpg','Jason Hand & Fawn Veerasunthorn','VobMTUWe-0s','2026-11-28 03:47:57','2026-11-30 09:13:55'),(109,'Ebenezer: A Christmas Carol','Three spirits. One night to save a soul.','hollywood','English • Hindi',8.5,'2h 04m',2026,'20 Nov, 2026',290,'now_showing','IMAX 2D • 2D','Ti West delivers a gothic reimagining of Charles Dickens\' classic as Ebenezer Scrooge confronts haunting visions of past, present, and future.','attributes/posters/ebenezer.jpg','attributes/banner/last_man_in_tower_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Ti West','q_rQBuliB9E','2026-11-28 03:47:57','2026-11-30 09:13:55'),(110,'Gunmaaster G9','One rogue agent against a ruthless cartel.','bollywood','Hindi',8.3,'2h 22m',2026,'27 Nov, 2026',270,'now_showing','4DX • 2D','Undercover operative Agent Eshwar goes off the grid to rescue his family from gangster Desu Rathi.','attributes/posters/gunmaaster_g9.jpg','attributes/banner/haiwaan_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','Aditya Datt','Bm5S7ZKk6K8','2026-11-28 03:47:57','2026-11-30 09:13:55'),(111,'Sanjog','One secret wedding. Total family chaos.','regional','Punjabi',8.6,'2h 06m',2026,'20 Nov, 2026',240,'now_showing','2D','Carefree Harman fakes a secret marriage in Chandigarh, triggering a hilarious collision of relatives and unexpected romance.','attributes/posters/sanjog.jpg','attributes/banner/mitti_de_putt_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','Harish Gargi','f2R_8gB40nU','2026-11-28 03:47:57','2026-11-30 09:13:55'),(112,'Party Animals','One night in Mumbai. Everything goes off-plan.','bollywood','Hindi',8.2,'2h 13m',2026,'20 Nov, 2026',250,'now_showing','2D','Childhood friends reunite on New Year\'s Eve in Mumbai for one unforgettable night of chaos and comedy.','attributes/posters/party_animals.jpg','attributes/banner/vibe_banner.jpg','assets/images/hero_cinema_girl_1789711763078.jpg','Ravi Chhabriya','meknZizkusk','2026-11-28 03:47:57','2026-11-30 09:13:55'),(113,'Avengers Endgame: Encore','Part of the journey is the end. Relive the epic.','hollywood','English • Hindi • Tamil • Telugu',9.3,'3h 05m',2026,'Special Screening',350,'now_showing','IMAX 3D • 4DX 3D','Special Laser IMAX and 4DX re-release featuring remastered visuals and expanded IMAX aspect ratio.','attributes/posters/avengers_endgame_encore.jpg','attributes/banner/avengers_endgame_encore_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Anthony & Joe Russo','Way9Dexny3w','2026-11-28 03:47:57','2026-11-30 09:13:55'),(114,'Mirzapur: The Movie','The battle for the throne reaches the big screen.','bollywood','Hindi',8.9,'3h 17m',2026,'Dec 2026',320,'coming_soon','IMAX 2D • 2D','Akhandanand Tripathi \'Kaleen Bhaiya\' collides with Guddu Pandit and Munna Bhaiya in a theatrical battle for supremacy.','attributes/posters/mirzapur.jpg','attributes/banner/mirzapur_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Gurmmeet Singh','5vMWZhHPlaw','2026-11-28 03:47:57','2026-11-30 09:13:55'),(115,'Spider-Man: Brand New Day','A new era begins for the web-slinger.','hollywood','English • Hindi • Tamil • Telugu',8.9,'2h 30m',2026,'Dec 2026',320,'coming_soon','IMAX 3D • 4DX 3D','Peter Parker builds a brand new life in New York while confronting dangerous street cartels and a mysterious vigilante force.','attributes/posters/spiderman.jpg','attributes/banner/spiderman_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','Destin Daniel Cretton','Way9Dexny3w','2026-11-28 03:47:57','2026-11-30 09:13:55'),(116,'Sardar 2','The master spy returns.','regional','Tamil • Hindi • Telugu',8.7,'2h 32m',2026,'Jan 2027',290,'coming_soon','IMAX 2D • 2D','Veteran intelligence legend Chandra Bose (Sardar) emerges from deep cover to dismantle an international bio-threat network.','attributes/posters/sardar_2.jpg','attributes/banner/sardar_2_banner.jpg','assets/images/cinema_friends_group_1789711657649.jpg','P. S. Mithran','kv138wN1h4A','2026-11-28 03:47:57','2026-11-30 09:13:55'),(117,'Singh Vs Kaur 2','The blockbuster Punjabi romance returns.','regional','Punjabi • Hindi',8.5,'2h 35m',2026,NULL,260,'now_showing','2D • Dolby 7.1','Hilarious Punjabi romantic comedy following Nihal Singh and Jasneet Kaur as they navigate family rivalries, mistaken identities, and grand royal weddings across Punjab and Canada.','attributes/posters/singh_vs_kaur_2.jpg','attributes/banner/singh_vs_kaur_2_banner.jpg','assets/images/luxury_red_cinema_seats_1789711598902.jpg','Navaniat Singh','kQDd1AhGIHk','2026-11-28 03:47:57','2026-11-28 03:47:57');
/*!40000 ALTER TABLE `movies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `otp_verifications`
--

DROP TABLE IF EXISTS `otp_verifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `otp_verifications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `target_email` varchar(180) NOT NULL,
  `otp_hash` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `verified` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_otp_user` (`user_id`),
  CONSTRAINT `fk_otp_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_verifications`
--

LOCK TABLES `otp_verifications` WRITE;
/*!40000 ALTER TABLE `otp_verifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `otp_verifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `promo_codes`
--

DROP TABLE IF EXISTS `promo_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `promo_codes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(40) NOT NULL,
  `discount_amount` int NOT NULL,
  `min_order_amount` int NOT NULL DEFAULT '0',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `expires_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promo_codes`
--

LOCK TABLES `promo_codes` WRITE;
/*!40000 ALTER TABLE `promo_codes` DISABLE KEYS */;
INSERT INTO `promo_codes` VALUES (1,'CINE50',50,200,1,NULL),(2,'VIP25',50,300,1,NULL);
/*!40000 ALTER TABLE `promo_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `show_seats`
--

DROP TABLE IF EXISTS `show_seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `show_seats` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `show_id` bigint NOT NULL,
  `seat_code` varchar(10) NOT NULL,
  `tier` varchar(30) NOT NULL,
  `price` int NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'AVAILABLE',
  `locked_by_user_id` bigint DEFAULT NULL,
  `locked_until` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_show_seat` (`show_id`,`seat_code`),
  KEY `fk_show_seats_user` (`locked_by_user_id`),
  CONSTRAINT `fk_show_seats_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_show_seats_user` FOREIGN KEY (`locked_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=793 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `show_seats`
--

LOCK TABLES `show_seats` WRITE;
/*!40000 ALTER TABLE `show_seats` DISABLE KEYS */;
INSERT INTO `show_seats` VALUES (1,3,'A1','RECLINER',480,'BOOKED',NULL,NULL),(2,3,'A2','RECLINER',480,'BOOKED',NULL,NULL),(3,3,'A3','RECLINER',480,'AVAILABLE',NULL,NULL),(4,3,'A4','RECLINER',480,'AVAILABLE',NULL,NULL),(5,3,'A5','RECLINER',480,'AVAILABLE',NULL,NULL),(6,3,'A6','RECLINER',480,'AVAILABLE',NULL,NULL),(7,3,'A7','RECLINER',480,'AVAILABLE',NULL,NULL),(8,3,'A8','RECLINER',480,'AVAILABLE',NULL,NULL),(9,3,'A9','RECLINER',480,'AVAILABLE',NULL,NULL),(10,3,'A10','RECLINER',480,'AVAILABLE',NULL,NULL),(11,3,'A11','RECLINER',480,'AVAILABLE',NULL,NULL),(12,3,'A12','RECLINER',480,'AVAILABLE',NULL,NULL),(13,3,'A13','RECLINER',480,'AVAILABLE',NULL,NULL),(14,3,'A14','RECLINER',480,'AVAILABLE',NULL,NULL),(15,3,'A15','RECLINER',480,'AVAILABLE',NULL,NULL),(16,3,'A16','RECLINER',480,'AVAILABLE',NULL,NULL),(17,3,'A17','RECLINER',480,'AVAILABLE',NULL,NULL),(18,3,'A18','RECLINER',480,'AVAILABLE',NULL,NULL),(19,3,'A19','RECLINER',480,'AVAILABLE',NULL,NULL),(20,3,'A20','RECLINER',480,'AVAILABLE',NULL,NULL),(21,3,'A21','RECLINER',480,'AVAILABLE',NULL,NULL),(22,3,'A22','RECLINER',480,'AVAILABLE',NULL,NULL),(23,3,'B1','RECLINER',480,'AVAILABLE',NULL,NULL),(24,3,'B2','RECLINER',480,'AVAILABLE',NULL,NULL),(25,3,'B3','RECLINER',480,'AVAILABLE',NULL,NULL),(26,3,'B4','RECLINER',480,'AVAILABLE',NULL,NULL),(27,3,'B5','RECLINER',480,'AVAILABLE',NULL,NULL),(28,3,'B6','RECLINER',480,'AVAILABLE',NULL,NULL),(29,3,'B7','RECLINER',480,'AVAILABLE',NULL,NULL),(30,3,'B8','RECLINER',480,'AVAILABLE',NULL,NULL),(31,3,'B9','RECLINER',480,'AVAILABLE',NULL,NULL),(32,3,'B10','RECLINER',480,'AVAILABLE',NULL,NULL),(33,3,'B11','RECLINER',480,'AVAILABLE',NULL,NULL),(34,3,'B12','RECLINER',480,'AVAILABLE',NULL,NULL),(35,3,'B13','RECLINER',480,'AVAILABLE',NULL,NULL),(36,3,'B14','RECLINER',480,'AVAILABLE',NULL,NULL),(37,3,'B15','RECLINER',480,'AVAILABLE',NULL,NULL),(38,3,'B16','RECLINER',480,'AVAILABLE',NULL,NULL),(39,3,'B17','RECLINER',480,'AVAILABLE',NULL,NULL),(40,3,'B18','RECLINER',480,'AVAILABLE',NULL,NULL),(41,3,'B19','RECLINER',480,'AVAILABLE',NULL,NULL),(42,3,'B20','RECLINER',480,'AVAILABLE',NULL,NULL),(43,3,'B21','RECLINER',480,'AVAILABLE',NULL,NULL),(44,3,'B22','RECLINER',480,'AVAILABLE',NULL,NULL),(45,3,'C1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(46,3,'C2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(47,3,'C3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(48,3,'C4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(49,3,'C5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(50,3,'C6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(51,3,'C7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(52,3,'C8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(53,3,'C9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(54,3,'C10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(55,3,'C11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(56,3,'C12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(57,3,'C13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(58,3,'C14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(59,3,'C15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(60,3,'C16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(61,3,'C17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(62,3,'C18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(63,3,'C19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(64,3,'C20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(65,3,'C21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(66,3,'C22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(67,3,'D1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(68,3,'D2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(69,3,'D3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(70,3,'D4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(71,3,'D5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(72,3,'D6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(73,3,'D7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(74,3,'D8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(75,3,'D9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(76,3,'D10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(77,3,'D11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(78,3,'D12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(79,3,'D13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(80,3,'D14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(81,3,'D15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(82,3,'D16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(83,3,'D17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(84,3,'D18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(85,3,'D19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(86,3,'D20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(87,3,'D21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(88,3,'D22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(89,3,'E1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(90,3,'E2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(91,3,'E3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(92,3,'E4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(93,3,'E5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(94,3,'E6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(95,3,'E7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(96,3,'E8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(97,3,'E9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(98,3,'E10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(99,3,'E11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(100,3,'E12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(101,3,'E13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(102,3,'E14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(103,3,'E15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(104,3,'E16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(105,3,'E17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(106,3,'E18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(107,3,'E19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(108,3,'E20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(109,3,'E21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(110,3,'E22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(111,3,'F1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(112,3,'F2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(113,3,'F3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(114,3,'F4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(115,3,'F5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(116,3,'F6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(117,3,'F7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(118,3,'F8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(119,3,'F9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(120,3,'F10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(121,3,'F11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(122,3,'F12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(123,3,'F13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(124,3,'F14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(125,3,'F15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(126,3,'F16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(127,3,'F17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(128,3,'F18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(129,3,'F19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(130,3,'F20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(131,3,'F21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(132,3,'F22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(133,3,'G1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(134,3,'G2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(135,3,'G3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(136,3,'G4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(137,3,'G5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(138,3,'G6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(139,3,'G7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(140,3,'G8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(141,3,'G9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(142,3,'G10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(143,3,'G11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(144,3,'G12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(145,3,'G13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(146,3,'G14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(147,3,'G15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(148,3,'G16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(149,3,'G17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(150,3,'G18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(151,3,'G19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(152,3,'G20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(153,3,'G21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(154,3,'G22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(155,3,'H1','CLUB',240,'AVAILABLE',NULL,NULL),(156,3,'H2','CLUB',240,'AVAILABLE',NULL,NULL),(157,3,'H3','CLUB',240,'AVAILABLE',NULL,NULL),(158,3,'H4','CLUB',240,'AVAILABLE',NULL,NULL),(159,3,'H5','CLUB',240,'AVAILABLE',NULL,NULL),(160,3,'H6','CLUB',240,'AVAILABLE',NULL,NULL),(161,3,'H7','CLUB',240,'AVAILABLE',NULL,NULL),(162,3,'H8','CLUB',240,'AVAILABLE',NULL,NULL),(163,3,'H9','CLUB',240,'AVAILABLE',NULL,NULL),(164,3,'H10','CLUB',240,'AVAILABLE',NULL,NULL),(165,3,'H11','CLUB',240,'AVAILABLE',NULL,NULL),(166,3,'H12','CLUB',240,'AVAILABLE',NULL,NULL),(167,3,'H13','CLUB',240,'AVAILABLE',NULL,NULL),(168,3,'H14','CLUB',240,'AVAILABLE',NULL,NULL),(169,3,'H15','CLUB',240,'AVAILABLE',NULL,NULL),(170,3,'H16','CLUB',240,'AVAILABLE',NULL,NULL),(171,3,'H17','CLUB',240,'AVAILABLE',NULL,NULL),(172,3,'H18','CLUB',240,'AVAILABLE',NULL,NULL),(173,3,'H19','CLUB',240,'AVAILABLE',NULL,NULL),(174,3,'H20','CLUB',240,'AVAILABLE',NULL,NULL),(175,3,'H21','CLUB',240,'AVAILABLE',NULL,NULL),(176,3,'H22','CLUB',240,'AVAILABLE',NULL,NULL),(177,3,'I1','CLUB',240,'AVAILABLE',NULL,NULL),(178,3,'I2','CLUB',240,'AVAILABLE',NULL,NULL),(179,3,'I3','CLUB',240,'AVAILABLE',NULL,NULL),(180,3,'I4','CLUB',240,'AVAILABLE',NULL,NULL),(181,3,'I5','CLUB',240,'AVAILABLE',NULL,NULL),(182,3,'I6','CLUB',240,'AVAILABLE',NULL,NULL),(183,3,'I7','CLUB',240,'AVAILABLE',NULL,NULL),(184,3,'I8','CLUB',240,'AVAILABLE',NULL,NULL),(185,3,'I9','CLUB',240,'AVAILABLE',NULL,NULL),(186,3,'I10','CLUB',240,'AVAILABLE',NULL,NULL),(187,3,'I11','CLUB',240,'AVAILABLE',NULL,NULL),(188,3,'I12','CLUB',240,'AVAILABLE',NULL,NULL),(189,3,'I13','CLUB',240,'AVAILABLE',NULL,NULL),(190,3,'I14','CLUB',240,'AVAILABLE',NULL,NULL),(191,3,'I15','CLUB',240,'AVAILABLE',NULL,NULL),(192,3,'I16','CLUB',240,'AVAILABLE',NULL,NULL),(193,3,'I17','CLUB',240,'AVAILABLE',NULL,NULL),(194,3,'I18','CLUB',240,'AVAILABLE',NULL,NULL),(195,3,'I19','CLUB',240,'AVAILABLE',NULL,NULL),(196,3,'I20','CLUB',240,'AVAILABLE',NULL,NULL),(197,3,'I21','CLUB',240,'AVAILABLE',NULL,NULL),(198,3,'I22','CLUB',240,'AVAILABLE',NULL,NULL),(199,3,'J1','CLUB',240,'AVAILABLE',NULL,NULL),(200,3,'J2','CLUB',240,'AVAILABLE',NULL,NULL),(201,3,'J3','CLUB',240,'AVAILABLE',NULL,NULL),(202,3,'J4','CLUB',240,'AVAILABLE',NULL,NULL),(203,3,'J5','CLUB',240,'AVAILABLE',NULL,NULL),(204,3,'J6','CLUB',240,'AVAILABLE',NULL,NULL),(205,3,'J7','CLUB',240,'AVAILABLE',NULL,NULL),(206,3,'J8','CLUB',240,'AVAILABLE',NULL,NULL),(207,3,'J9','CLUB',240,'AVAILABLE',NULL,NULL),(208,3,'J10','CLUB',240,'AVAILABLE',NULL,NULL),(209,3,'J11','CLUB',240,'AVAILABLE',NULL,NULL),(210,3,'J12','CLUB',240,'AVAILABLE',NULL,NULL),(211,3,'J13','CLUB',240,'AVAILABLE',NULL,NULL),(212,3,'J14','CLUB',240,'AVAILABLE',NULL,NULL),(213,3,'J15','CLUB',240,'AVAILABLE',NULL,NULL),(214,3,'J16','CLUB',240,'AVAILABLE',NULL,NULL),(215,3,'J17','CLUB',240,'AVAILABLE',NULL,NULL),(216,3,'J18','CLUB',240,'AVAILABLE',NULL,NULL),(217,3,'J19','CLUB',240,'AVAILABLE',NULL,NULL),(218,3,'J20','CLUB',240,'AVAILABLE',NULL,NULL),(219,3,'J21','CLUB',240,'AVAILABLE',NULL,NULL),(220,3,'J22','CLUB',240,'AVAILABLE',NULL,NULL),(221,3,'K1','CLUB',240,'AVAILABLE',NULL,NULL),(222,3,'K2','CLUB',240,'AVAILABLE',NULL,NULL),(223,3,'K3','CLUB',240,'AVAILABLE',NULL,NULL),(224,3,'K4','CLUB',240,'AVAILABLE',NULL,NULL),(225,3,'K5','CLUB',240,'AVAILABLE',NULL,NULL),(226,3,'K6','CLUB',240,'AVAILABLE',NULL,NULL),(227,3,'K7','CLUB',240,'AVAILABLE',NULL,NULL),(228,3,'K8','CLUB',240,'AVAILABLE',NULL,NULL),(229,3,'K9','CLUB',240,'AVAILABLE',NULL,NULL),(230,3,'K10','CLUB',240,'AVAILABLE',NULL,NULL),(231,3,'K11','CLUB',240,'AVAILABLE',NULL,NULL),(232,3,'K12','CLUB',240,'AVAILABLE',NULL,NULL),(233,3,'K13','CLUB',240,'AVAILABLE',NULL,NULL),(234,3,'K14','CLUB',240,'AVAILABLE',NULL,NULL),(235,3,'K15','CLUB',240,'AVAILABLE',NULL,NULL),(236,3,'K16','CLUB',240,'AVAILABLE',NULL,NULL),(237,3,'K17','CLUB',240,'AVAILABLE',NULL,NULL),(238,3,'K18','CLUB',240,'AVAILABLE',NULL,NULL),(239,3,'K19','CLUB',240,'AVAILABLE',NULL,NULL),(240,3,'K20','CLUB',240,'AVAILABLE',NULL,NULL),(241,3,'K21','CLUB',240,'AVAILABLE',NULL,NULL),(242,3,'K22','CLUB',240,'AVAILABLE',NULL,NULL),(243,3,'L1','CLUB',240,'AVAILABLE',NULL,NULL),(244,3,'L2','CLUB',240,'AVAILABLE',NULL,NULL),(245,3,'L3','CLUB',240,'AVAILABLE',NULL,NULL),(246,3,'L4','CLUB',240,'AVAILABLE',NULL,NULL),(247,3,'L5','CLUB',240,'AVAILABLE',NULL,NULL),(248,3,'L6','CLUB',240,'AVAILABLE',NULL,NULL),(249,3,'L7','CLUB',240,'AVAILABLE',NULL,NULL),(250,3,'L8','CLUB',240,'AVAILABLE',NULL,NULL),(251,3,'L9','CLUB',240,'AVAILABLE',NULL,NULL),(252,3,'L10','CLUB',240,'AVAILABLE',NULL,NULL),(253,3,'L11','CLUB',240,'AVAILABLE',NULL,NULL),(254,3,'L12','CLUB',240,'AVAILABLE',NULL,NULL),(255,3,'L13','CLUB',240,'AVAILABLE',NULL,NULL),(256,3,'L14','CLUB',240,'AVAILABLE',NULL,NULL),(257,3,'L15','CLUB',240,'AVAILABLE',NULL,NULL),(258,3,'L16','CLUB',240,'AVAILABLE',NULL,NULL),(259,3,'L17','CLUB',240,'AVAILABLE',NULL,NULL),(260,3,'L18','CLUB',240,'AVAILABLE',NULL,NULL),(261,3,'L19','CLUB',240,'AVAILABLE',NULL,NULL),(262,3,'L20','CLUB',240,'AVAILABLE',NULL,NULL),(263,3,'L21','CLUB',240,'AVAILABLE',NULL,NULL),(264,3,'L22','CLUB',240,'AVAILABLE',NULL,NULL),(265,17,'A1','RECLINER',480,'AVAILABLE',NULL,NULL),(266,17,'A2','RECLINER',480,'AVAILABLE',NULL,NULL),(267,17,'A3','RECLINER',480,'AVAILABLE',NULL,NULL),(268,17,'A4','RECLINER',480,'AVAILABLE',NULL,NULL),(269,17,'A5','RECLINER',480,'AVAILABLE',NULL,NULL),(270,17,'A6','RECLINER',480,'AVAILABLE',NULL,NULL),(271,17,'A7','RECLINER',480,'AVAILABLE',NULL,NULL),(272,17,'A8','RECLINER',480,'AVAILABLE',NULL,NULL),(273,17,'A9','RECLINER',480,'AVAILABLE',NULL,NULL),(274,17,'A10','RECLINER',480,'AVAILABLE',NULL,NULL),(275,17,'A11','RECLINER',480,'AVAILABLE',NULL,NULL),(276,17,'A12','RECLINER',480,'AVAILABLE',NULL,NULL),(277,17,'A13','RECLINER',480,'AVAILABLE',NULL,NULL),(278,17,'A14','RECLINER',480,'AVAILABLE',NULL,NULL),(279,17,'A15','RECLINER',480,'AVAILABLE',NULL,NULL),(280,17,'A16','RECLINER',480,'AVAILABLE',NULL,NULL),(281,17,'A17','RECLINER',480,'AVAILABLE',NULL,NULL),(282,17,'A18','RECLINER',480,'AVAILABLE',NULL,NULL),(283,17,'A19','RECLINER',480,'AVAILABLE',NULL,NULL),(284,17,'A20','RECLINER',480,'AVAILABLE',NULL,NULL),(285,17,'A21','RECLINER',480,'AVAILABLE',NULL,NULL),(286,17,'A22','RECLINER',480,'AVAILABLE',NULL,NULL),(287,17,'B1','RECLINER',480,'AVAILABLE',NULL,NULL),(288,17,'B2','RECLINER',480,'AVAILABLE',NULL,NULL),(289,17,'B3','RECLINER',480,'AVAILABLE',NULL,NULL),(290,17,'B4','RECLINER',480,'AVAILABLE',NULL,NULL),(291,17,'B5','RECLINER',480,'AVAILABLE',NULL,NULL),(292,17,'B6','RECLINER',480,'AVAILABLE',NULL,NULL),(293,17,'B7','RECLINER',480,'AVAILABLE',NULL,NULL),(294,17,'B8','RECLINER',480,'AVAILABLE',NULL,NULL),(295,17,'B9','RECLINER',480,'AVAILABLE',NULL,NULL),(296,17,'B10','RECLINER',480,'AVAILABLE',NULL,NULL),(297,17,'B11','RECLINER',480,'AVAILABLE',NULL,NULL),(298,17,'B12','RECLINER',480,'AVAILABLE',NULL,NULL),(299,17,'B13','RECLINER',480,'AVAILABLE',NULL,NULL),(300,17,'B14','RECLINER',480,'AVAILABLE',NULL,NULL),(301,17,'B15','RECLINER',480,'AVAILABLE',NULL,NULL),(302,17,'B16','RECLINER',480,'AVAILABLE',NULL,NULL),(303,17,'B17','RECLINER',480,'AVAILABLE',NULL,NULL),(304,17,'B18','RECLINER',480,'AVAILABLE',NULL,NULL),(305,17,'B19','RECLINER',480,'AVAILABLE',NULL,NULL),(306,17,'B20','RECLINER',480,'AVAILABLE',NULL,NULL),(307,17,'B21','RECLINER',480,'AVAILABLE',NULL,NULL),(308,17,'B22','RECLINER',480,'AVAILABLE',NULL,NULL),(309,17,'C1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(310,17,'C2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(311,17,'C3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(312,17,'C4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(313,17,'C5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(314,17,'C6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(315,17,'C7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(316,17,'C8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(317,17,'C9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(318,17,'C10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(319,17,'C11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(320,17,'C12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(321,17,'C13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(322,17,'C14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(323,17,'C15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(324,17,'C16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(325,17,'C17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(326,17,'C18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(327,17,'C19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(328,17,'C20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(329,17,'C21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(330,17,'C22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(331,17,'D1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(332,17,'D2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(333,17,'D3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(334,17,'D4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(335,17,'D5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(336,17,'D6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(337,17,'D7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(338,17,'D8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(339,17,'D9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(340,17,'D10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(341,17,'D11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(342,17,'D12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(343,17,'D13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(344,17,'D14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(345,17,'D15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(346,17,'D16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(347,17,'D17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(348,17,'D18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(349,17,'D19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(350,17,'D20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(351,17,'D21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(352,17,'D22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(353,17,'E1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(354,17,'E2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(355,17,'E3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(356,17,'E4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(357,17,'E5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(358,17,'E6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(359,17,'E7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(360,17,'E8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(361,17,'E9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(362,17,'E10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(363,17,'E11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(364,17,'E12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(365,17,'E13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(366,17,'E14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(367,17,'E15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(368,17,'E16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(369,17,'E17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(370,17,'E18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(371,17,'E19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(372,17,'E20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(373,17,'E21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(374,17,'E22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(375,17,'F1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(376,17,'F2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(377,17,'F3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(378,17,'F4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(379,17,'F5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(380,17,'F6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(381,17,'F7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(382,17,'F8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(383,17,'F9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(384,17,'F10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(385,17,'F11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(386,17,'F12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(387,17,'F13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(388,17,'F14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(389,17,'F15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(390,17,'F16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(391,17,'F17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(392,17,'F18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(393,17,'F19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(394,17,'F20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(395,17,'F21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(396,17,'F22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(397,17,'G1','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(398,17,'G2','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(399,17,'G3','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(400,17,'G4','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(401,17,'G5','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(402,17,'G6','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(403,17,'G7','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(404,17,'G8','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(405,17,'G9','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(406,17,'G10','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(407,17,'G11','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(408,17,'G12','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(409,17,'G13','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(410,17,'G14','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(411,17,'G15','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(412,17,'G16','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(413,17,'G17','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(414,17,'G18','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(415,17,'G19','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(416,17,'G20','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(417,17,'G21','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(418,17,'G22','EXECUTIVE',280,'AVAILABLE',NULL,NULL),(419,17,'H1','CLUB',240,'AVAILABLE',NULL,NULL),(420,17,'H2','CLUB',240,'AVAILABLE',NULL,NULL),(421,17,'H3','CLUB',240,'AVAILABLE',NULL,NULL),(422,17,'H4','CLUB',240,'AVAILABLE',NULL,NULL),(423,17,'H5','CLUB',240,'AVAILABLE',NULL,NULL),(424,17,'H6','CLUB',240,'AVAILABLE',NULL,NULL),(425,17,'H7','CLUB',240,'AVAILABLE',NULL,NULL),(426,17,'H8','CLUB',240,'AVAILABLE',NULL,NULL),(427,17,'H9','CLUB',240,'AVAILABLE',NULL,NULL),(428,17,'H10','CLUB',240,'AVAILABLE',NULL,NULL),(429,17,'H11','CLUB',240,'AVAILABLE',NULL,NULL),(430,17,'H12','CLUB',240,'AVAILABLE',NULL,NULL),(431,17,'H13','CLUB',240,'AVAILABLE',NULL,NULL),(432,17,'H14','CLUB',240,'AVAILABLE',NULL,NULL),(433,17,'H15','CLUB',240,'AVAILABLE',NULL,NULL),(434,17,'H16','CLUB',240,'AVAILABLE',NULL,NULL),(435,17,'H17','CLUB',240,'AVAILABLE',NULL,NULL),(436,17,'H18','CLUB',240,'AVAILABLE',NULL,NULL),(437,17,'H19','CLUB',240,'AVAILABLE',NULL,NULL),(438,17,'H20','CLUB',240,'AVAILABLE',NULL,NULL),(439,17,'H21','CLUB',240,'AVAILABLE',NULL,NULL),(440,17,'H22','CLUB',240,'AVAILABLE',NULL,NULL),(441,17,'I1','CLUB',240,'AVAILABLE',NULL,NULL),(442,17,'I2','CLUB',240,'AVAILABLE',NULL,NULL),(443,17,'I3','CLUB',240,'AVAILABLE',NULL,NULL),(444,17,'I4','CLUB',240,'AVAILABLE',NULL,NULL),(445,17,'I5','CLUB',240,'AVAILABLE',NULL,NULL),(446,17,'I6','CLUB',240,'AVAILABLE',NULL,NULL),(447,17,'I7','CLUB',240,'AVAILABLE',NULL,NULL),(448,17,'I8','CLUB',240,'AVAILABLE',NULL,NULL),(449,17,'I9','CLUB',240,'AVAILABLE',NULL,NULL),(450,17,'I10','CLUB',240,'AVAILABLE',NULL,NULL),(451,17,'I11','CLUB',240,'AVAILABLE',NULL,NULL),(452,17,'I12','CLUB',240,'AVAILABLE',NULL,NULL),(453,17,'I13','CLUB',240,'AVAILABLE',NULL,NULL),(454,17,'I14','CLUB',240,'AVAILABLE',NULL,NULL),(455,17,'I15','CLUB',240,'AVAILABLE',NULL,NULL),(456,17,'I16','CLUB',240,'AVAILABLE',NULL,NULL),(457,17,'I17','CLUB',240,'AVAILABLE',NULL,NULL),(458,17,'I18','CLUB',240,'AVAILABLE',NULL,NULL),(459,17,'I19','CLUB',240,'AVAILABLE',NULL,NULL),(460,17,'I20','CLUB',240,'AVAILABLE',NULL,NULL),(461,17,'I21','CLUB',240,'AVAILABLE',NULL,NULL),(462,17,'I22','CLUB',240,'AVAILABLE',NULL,NULL),(463,17,'J1','CLUB',240,'AVAILABLE',NULL,NULL),(464,17,'J2','CLUB',240,'AVAILABLE',NULL,NULL),(465,17,'J3','CLUB',240,'AVAILABLE',NULL,NULL),(466,17,'J4','CLUB',240,'AVAILABLE',NULL,NULL),(467,17,'J5','CLUB',240,'AVAILABLE',NULL,NULL),(468,17,'J6','CLUB',240,'AVAILABLE',NULL,NULL),(469,17,'J7','CLUB',240,'AVAILABLE',NULL,NULL),(470,17,'J8','CLUB',240,'AVAILABLE',NULL,NULL),(471,17,'J9','CLUB',240,'AVAILABLE',NULL,NULL),(472,17,'J10','CLUB',240,'AVAILABLE',NULL,NULL),(473,17,'J11','CLUB',240,'AVAILABLE',NULL,NULL),(474,17,'J12','CLUB',240,'AVAILABLE',NULL,NULL),(475,17,'J13','CLUB',240,'AVAILABLE',NULL,NULL),(476,17,'J14','CLUB',240,'AVAILABLE',NULL,NULL),(477,17,'J15','CLUB',240,'AVAILABLE',NULL,NULL),(478,17,'J16','CLUB',240,'AVAILABLE',NULL,NULL),(479,17,'J17','CLUB',240,'AVAILABLE',NULL,NULL),(480,17,'J18','CLUB',240,'AVAILABLE',NULL,NULL),(481,17,'J19','CLUB',240,'AVAILABLE',NULL,NULL),(482,17,'J20','CLUB',240,'AVAILABLE',NULL,NULL),(483,17,'J21','CLUB',240,'AVAILABLE',NULL,NULL),(484,17,'J22','CLUB',240,'AVAILABLE',NULL,NULL),(485,17,'K1','CLUB',240,'AVAILABLE',NULL,NULL),(486,17,'K2','CLUB',240,'AVAILABLE',NULL,NULL),(487,17,'K3','CLUB',240,'AVAILABLE',NULL,NULL),(488,17,'K4','CLUB',240,'AVAILABLE',NULL,NULL),(489,17,'K5','CLUB',240,'AVAILABLE',NULL,NULL),(490,17,'K6','CLUB',240,'AVAILABLE',NULL,NULL),(491,17,'K7','CLUB',240,'AVAILABLE',NULL,NULL),(492,17,'K8','CLUB',240,'AVAILABLE',NULL,NULL),(493,17,'K9','CLUB',240,'AVAILABLE',NULL,NULL),(494,17,'K10','CLUB',240,'AVAILABLE',NULL,NULL),(495,17,'K11','CLUB',240,'AVAILABLE',NULL,NULL),(496,17,'K12','CLUB',240,'AVAILABLE',NULL,NULL),(497,17,'K13','CLUB',240,'AVAILABLE',NULL,NULL),(498,17,'K14','CLUB',240,'AVAILABLE',NULL,NULL),(499,17,'K15','CLUB',240,'AVAILABLE',NULL,NULL),(500,17,'K16','CLUB',240,'AVAILABLE',NULL,NULL),(501,17,'K17','CLUB',240,'AVAILABLE',NULL,NULL),(502,17,'K18','CLUB',240,'AVAILABLE',NULL,NULL),(503,17,'K19','CLUB',240,'AVAILABLE',NULL,NULL),(504,17,'K20','CLUB',240,'AVAILABLE',NULL,NULL),(505,17,'K21','CLUB',240,'AVAILABLE',NULL,NULL),(506,17,'K22','CLUB',240,'AVAILABLE',NULL,NULL),(507,17,'L1','CLUB',240,'AVAILABLE',NULL,NULL),(508,17,'L2','CLUB',240,'AVAILABLE',NULL,NULL),(509,17,'L3','CLUB',240,'AVAILABLE',NULL,NULL),(510,17,'L4','CLUB',240,'AVAILABLE',NULL,NULL),(511,17,'L5','CLUB',240,'AVAILABLE',NULL,NULL),(512,17,'L6','CLUB',240,'AVAILABLE',NULL,NULL),(513,17,'L7','CLUB',240,'AVAILABLE',NULL,NULL),(514,17,'L8','CLUB',240,'AVAILABLE',NULL,NULL),(515,17,'L9','CLUB',240,'AVAILABLE',NULL,NULL),(516,17,'L10','CLUB',240,'AVAILABLE',NULL,NULL),(517,17,'L11','CLUB',240,'AVAILABLE',NULL,NULL),(518,17,'L12','CLUB',240,'AVAILABLE',NULL,NULL),(519,17,'L13','CLUB',240,'AVAILABLE',NULL,NULL),(520,17,'L14','CLUB',240,'AVAILABLE',NULL,NULL),(521,17,'L15','CLUB',240,'AVAILABLE',NULL,NULL),(522,17,'L16','CLUB',240,'AVAILABLE',NULL,NULL),(523,17,'L17','CLUB',240,'AVAILABLE',NULL,NULL),(524,17,'L18','CLUB',240,'AVAILABLE',NULL,NULL),(525,17,'L19','CLUB',240,'AVAILABLE',NULL,NULL),(526,17,'L20','CLUB',240,'AVAILABLE',NULL,NULL),(527,17,'L21','CLUB',240,'AVAILABLE',NULL,NULL),(528,17,'L22','CLUB',240,'AVAILABLE',NULL,NULL),(529,18,'A1','RECLINER',450,'AVAILABLE',NULL,NULL),(530,18,'A2','RECLINER',450,'AVAILABLE',NULL,NULL),(531,18,'A3','RECLINER',450,'AVAILABLE',NULL,NULL),(532,18,'A4','RECLINER',450,'AVAILABLE',NULL,NULL),(533,18,'A5','RECLINER',450,'AVAILABLE',NULL,NULL),(534,18,'A6','RECLINER',450,'AVAILABLE',NULL,NULL),(535,18,'A7','RECLINER',450,'AVAILABLE',NULL,NULL),(536,18,'A8','RECLINER',450,'AVAILABLE',NULL,NULL),(537,18,'A9','RECLINER',450,'AVAILABLE',NULL,NULL),(538,18,'A10','RECLINER',450,'AVAILABLE',NULL,NULL),(539,18,'A11','RECLINER',450,'AVAILABLE',NULL,NULL),(540,18,'A12','RECLINER',450,'AVAILABLE',NULL,NULL),(541,18,'A13','RECLINER',450,'AVAILABLE',NULL,NULL),(542,18,'A14','RECLINER',450,'AVAILABLE',NULL,NULL),(543,18,'A15','RECLINER',450,'AVAILABLE',NULL,NULL),(544,18,'A16','RECLINER',450,'AVAILABLE',NULL,NULL),(545,18,'A17','RECLINER',450,'AVAILABLE',NULL,NULL),(546,18,'A18','RECLINER',450,'AVAILABLE',NULL,NULL),(547,18,'A19','RECLINER',450,'AVAILABLE',NULL,NULL),(548,18,'A20','RECLINER',450,'AVAILABLE',NULL,NULL),(549,18,'A21','RECLINER',450,'AVAILABLE',NULL,NULL),(550,18,'A22','RECLINER',450,'AVAILABLE',NULL,NULL),(551,18,'B1','RECLINER',450,'AVAILABLE',NULL,NULL),(552,18,'B2','RECLINER',450,'AVAILABLE',NULL,NULL),(553,18,'B3','RECLINER',450,'AVAILABLE',NULL,NULL),(554,18,'B4','RECLINER',450,'AVAILABLE',NULL,NULL),(555,18,'B5','RECLINER',450,'AVAILABLE',NULL,NULL),(556,18,'B6','RECLINER',450,'AVAILABLE',NULL,NULL),(557,18,'B7','RECLINER',450,'AVAILABLE',NULL,NULL),(558,18,'B8','RECLINER',450,'AVAILABLE',NULL,NULL),(559,18,'B9','RECLINER',450,'AVAILABLE',NULL,NULL),(560,18,'B10','RECLINER',450,'AVAILABLE',NULL,NULL),(561,18,'B11','RECLINER',450,'AVAILABLE',NULL,NULL),(562,18,'B12','RECLINER',450,'AVAILABLE',NULL,NULL),(563,18,'B13','RECLINER',450,'AVAILABLE',NULL,NULL),(564,18,'B14','RECLINER',450,'AVAILABLE',NULL,NULL),(565,18,'B15','RECLINER',450,'AVAILABLE',NULL,NULL),(566,18,'B16','RECLINER',450,'AVAILABLE',NULL,NULL),(567,18,'B17','RECLINER',450,'AVAILABLE',NULL,NULL),(568,18,'B18','RECLINER',450,'AVAILABLE',NULL,NULL),(569,18,'B19','RECLINER',450,'AVAILABLE',NULL,NULL),(570,18,'B20','RECLINER',450,'AVAILABLE',NULL,NULL),(571,18,'B21','RECLINER',450,'AVAILABLE',NULL,NULL),(572,18,'B22','RECLINER',450,'AVAILABLE',NULL,NULL),(573,18,'C1','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(574,18,'C2','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(575,18,'C3','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(576,18,'C4','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(577,18,'C5','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(578,18,'C6','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(579,18,'C7','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(580,18,'C8','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(581,18,'C9','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(582,18,'C10','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(583,18,'C11','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(584,18,'C12','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(585,18,'C13','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(586,18,'C14','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(587,18,'C15','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(588,18,'C16','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(589,18,'C17','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(590,18,'C18','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(591,18,'C19','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(592,18,'C20','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(593,18,'C21','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(594,18,'C22','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(595,18,'D1','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(596,18,'D2','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(597,18,'D3','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(598,18,'D4','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(599,18,'D5','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(600,18,'D6','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(601,18,'D7','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(602,18,'D8','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(603,18,'D9','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(604,18,'D10','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(605,18,'D11','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(606,18,'D12','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(607,18,'D13','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(608,18,'D14','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(609,18,'D15','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(610,18,'D16','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(611,18,'D17','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(612,18,'D18','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(613,18,'D19','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(614,18,'D20','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(615,18,'D21','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(616,18,'D22','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(617,18,'E1','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(618,18,'E2','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(619,18,'E3','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(620,18,'E4','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(621,18,'E5','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(622,18,'E6','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(623,18,'E7','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(624,18,'E8','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(625,18,'E9','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(626,18,'E10','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(627,18,'E11','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(628,18,'E12','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(629,18,'E13','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(630,18,'E14','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(631,18,'E15','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(632,18,'E16','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(633,18,'E17','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(634,18,'E18','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(635,18,'E19','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(636,18,'E20','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(637,18,'E21','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(638,18,'E22','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(639,18,'F1','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(640,18,'F2','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(641,18,'F3','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(642,18,'F4','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(643,18,'F5','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(644,18,'F6','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(645,18,'F7','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(646,18,'F8','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(647,18,'F9','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(648,18,'F10','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(649,18,'F11','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(650,18,'F12','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(651,18,'F13','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(652,18,'F14','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(653,18,'F15','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(654,18,'F16','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(655,18,'F17','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(656,18,'F18','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(657,18,'F19','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(658,18,'F20','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(659,18,'F21','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(660,18,'F22','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(661,18,'G1','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(662,18,'G2','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(663,18,'G3','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(664,18,'G4','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(665,18,'G5','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(666,18,'G6','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(667,18,'G7','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(668,18,'G8','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(669,18,'G9','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(670,18,'G10','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(671,18,'G11','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(672,18,'G12','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(673,18,'G13','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(674,18,'G14','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(675,18,'G15','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(676,18,'G16','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(677,18,'G17','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(678,18,'G18','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(679,18,'G19','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(680,18,'G20','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(681,18,'G21','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(682,18,'G22','EXECUTIVE',250,'AVAILABLE',NULL,NULL),(683,18,'H1','CLUB',210,'AVAILABLE',NULL,NULL),(684,18,'H2','CLUB',210,'AVAILABLE',NULL,NULL),(685,18,'H3','CLUB',210,'AVAILABLE',NULL,NULL),(686,18,'H4','CLUB',210,'AVAILABLE',NULL,NULL),(687,18,'H5','CLUB',210,'AVAILABLE',NULL,NULL),(688,18,'H6','CLUB',210,'AVAILABLE',NULL,NULL),(689,18,'H7','CLUB',210,'AVAILABLE',NULL,NULL),(690,18,'H8','CLUB',210,'AVAILABLE',NULL,NULL),(691,18,'H9','CLUB',210,'AVAILABLE',NULL,NULL),(692,18,'H10','CLUB',210,'AVAILABLE',NULL,NULL),(693,18,'H11','CLUB',210,'AVAILABLE',NULL,NULL),(694,18,'H12','CLUB',210,'AVAILABLE',NULL,NULL),(695,18,'H13','CLUB',210,'AVAILABLE',NULL,NULL),(696,18,'H14','CLUB',210,'AVAILABLE',NULL,NULL),(697,18,'H15','CLUB',210,'AVAILABLE',NULL,NULL),(698,18,'H16','CLUB',210,'AVAILABLE',NULL,NULL),(699,18,'H17','CLUB',210,'AVAILABLE',NULL,NULL),(700,18,'H18','CLUB',210,'AVAILABLE',NULL,NULL),(701,18,'H19','CLUB',210,'AVAILABLE',NULL,NULL),(702,18,'H20','CLUB',210,'AVAILABLE',NULL,NULL),(703,18,'H21','CLUB',210,'AVAILABLE',NULL,NULL),(704,18,'H22','CLUB',210,'AVAILABLE',NULL,NULL),(705,18,'I1','CLUB',210,'AVAILABLE',NULL,NULL),(706,18,'I2','CLUB',210,'AVAILABLE',NULL,NULL),(707,18,'I3','CLUB',210,'AVAILABLE',NULL,NULL),(708,18,'I4','CLUB',210,'AVAILABLE',NULL,NULL),(709,18,'I5','CLUB',210,'AVAILABLE',NULL,NULL),(710,18,'I6','CLUB',210,'AVAILABLE',NULL,NULL),(711,18,'I7','CLUB',210,'AVAILABLE',NULL,NULL),(712,18,'I8','CLUB',210,'AVAILABLE',NULL,NULL),(713,18,'I9','CLUB',210,'AVAILABLE',NULL,NULL),(714,18,'I10','CLUB',210,'AVAILABLE',NULL,NULL),(715,18,'I11','CLUB',210,'AVAILABLE',NULL,NULL),(716,18,'I12','CLUB',210,'AVAILABLE',NULL,NULL),(717,18,'I13','CLUB',210,'AVAILABLE',NULL,NULL),(718,18,'I14','CLUB',210,'AVAILABLE',NULL,NULL),(719,18,'I15','CLUB',210,'AVAILABLE',NULL,NULL),(720,18,'I16','CLUB',210,'AVAILABLE',NULL,NULL),(721,18,'I17','CLUB',210,'AVAILABLE',NULL,NULL),(722,18,'I18','CLUB',210,'AVAILABLE',NULL,NULL),(723,18,'I19','CLUB',210,'AVAILABLE',NULL,NULL),(724,18,'I20','CLUB',210,'AVAILABLE',NULL,NULL),(725,18,'I21','CLUB',210,'AVAILABLE',NULL,NULL),(726,18,'I22','CLUB',210,'AVAILABLE',NULL,NULL),(727,18,'J1','CLUB',210,'AVAILABLE',NULL,NULL),(728,18,'J2','CLUB',210,'AVAILABLE',NULL,NULL),(729,18,'J3','CLUB',210,'AVAILABLE',NULL,NULL),(730,18,'J4','CLUB',210,'AVAILABLE',NULL,NULL),(731,18,'J5','CLUB',210,'AVAILABLE',NULL,NULL),(732,18,'J6','CLUB',210,'AVAILABLE',NULL,NULL),(733,18,'J7','CLUB',210,'AVAILABLE',NULL,NULL),(734,18,'J8','CLUB',210,'AVAILABLE',NULL,NULL),(735,18,'J9','CLUB',210,'AVAILABLE',NULL,NULL),(736,18,'J10','CLUB',210,'AVAILABLE',NULL,NULL),(737,18,'J11','CLUB',210,'AVAILABLE',NULL,NULL),(738,18,'J12','CLUB',210,'AVAILABLE',NULL,NULL),(739,18,'J13','CLUB',210,'AVAILABLE',NULL,NULL),(740,18,'J14','CLUB',210,'AVAILABLE',NULL,NULL),(741,18,'J15','CLUB',210,'AVAILABLE',NULL,NULL),(742,18,'J16','CLUB',210,'AVAILABLE',NULL,NULL),(743,18,'J17','CLUB',210,'AVAILABLE',NULL,NULL),(744,18,'J18','CLUB',210,'AVAILABLE',NULL,NULL),(745,18,'J19','CLUB',210,'AVAILABLE',NULL,NULL),(746,18,'J20','CLUB',210,'AVAILABLE',NULL,NULL),(747,18,'J21','CLUB',210,'AVAILABLE',NULL,NULL),(748,18,'J22','CLUB',210,'AVAILABLE',NULL,NULL),(749,18,'K1','CLUB',210,'AVAILABLE',NULL,NULL),(750,18,'K2','CLUB',210,'AVAILABLE',NULL,NULL),(751,18,'K3','CLUB',210,'AVAILABLE',NULL,NULL),(752,18,'K4','CLUB',210,'AVAILABLE',NULL,NULL),(753,18,'K5','CLUB',210,'AVAILABLE',NULL,NULL),(754,18,'K6','CLUB',210,'AVAILABLE',NULL,NULL),(755,18,'K7','CLUB',210,'AVAILABLE',NULL,NULL),(756,18,'K8','CLUB',210,'AVAILABLE',NULL,NULL),(757,18,'K9','CLUB',210,'AVAILABLE',NULL,NULL),(758,18,'K10','CLUB',210,'AVAILABLE',NULL,NULL),(759,18,'K11','CLUB',210,'AVAILABLE',NULL,NULL),(760,18,'K12','CLUB',210,'AVAILABLE',NULL,NULL),(761,18,'K13','CLUB',210,'AVAILABLE',NULL,NULL),(762,18,'K14','CLUB',210,'AVAILABLE',NULL,NULL),(763,18,'K15','CLUB',210,'AVAILABLE',NULL,NULL),(764,18,'K16','CLUB',210,'AVAILABLE',NULL,NULL),(765,18,'K17','CLUB',210,'AVAILABLE',NULL,NULL),(766,18,'K18','CLUB',210,'AVAILABLE',NULL,NULL),(767,18,'K19','CLUB',210,'AVAILABLE',NULL,NULL),(768,18,'K20','CLUB',210,'AVAILABLE',NULL,NULL),(769,18,'K21','CLUB',210,'AVAILABLE',NULL,NULL),(770,18,'K22','CLUB',210,'AVAILABLE',NULL,NULL),(771,18,'L1','CLUB',210,'AVAILABLE',NULL,NULL),(772,18,'L2','CLUB',210,'AVAILABLE',NULL,NULL),(773,18,'L3','CLUB',210,'AVAILABLE',NULL,NULL),(774,18,'L4','CLUB',210,'AVAILABLE',NULL,NULL),(775,18,'L5','CLUB',210,'AVAILABLE',NULL,NULL),(776,18,'L6','CLUB',210,'AVAILABLE',NULL,NULL),(777,18,'L7','CLUB',210,'AVAILABLE',NULL,NULL),(778,18,'L8','CLUB',210,'AVAILABLE',NULL,NULL),(779,18,'L9','CLUB',210,'AVAILABLE',NULL,NULL),(780,18,'L10','CLUB',210,'AVAILABLE',NULL,NULL),(781,18,'L11','CLUB',210,'AVAILABLE',NULL,NULL),(782,18,'L12','CLUB',210,'AVAILABLE',NULL,NULL),(783,18,'L13','CLUB',210,'AVAILABLE',NULL,NULL),(784,18,'L14','CLUB',210,'AVAILABLE',NULL,NULL),(785,18,'L15','CLUB',210,'AVAILABLE',NULL,NULL),(786,18,'L16','CLUB',210,'AVAILABLE',NULL,NULL),(787,18,'L17','CLUB',210,'AVAILABLE',NULL,NULL),(788,18,'L18','CLUB',210,'AVAILABLE',NULL,NULL),(789,18,'L19','CLUB',210,'AVAILABLE',NULL,NULL),(790,18,'L20','CLUB',210,'AVAILABLE',NULL,NULL),(791,18,'L21','CLUB',210,'AVAILABLE',NULL,NULL),(792,18,'L22','CLUB',210,'AVAILABLE',NULL,NULL);
/*!40000 ALTER TABLE `show_seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shows`
--

DROP TABLE IF EXISTS `shows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shows` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `movie_id` bigint NOT NULL,
  `theatre_id` varchar(32) NOT NULL,
  `screen_name` varchar(80) NOT NULL DEFAULT 'Screen 1',
  `show_date` date NOT NULL,
  `show_time` varchar(20) NOT NULL,
  `format` varchar(80) NOT NULL,
  `base_price` int NOT NULL DEFAULT '280',
  `status` varchar(30) NOT NULL DEFAULT 'AVAILABLE',
  PRIMARY KEY (`id`),
  KEY `fk_shows_theatre` (`theatre_id`),
  KEY `idx_shows_lookup` (`movie_id`,`theatre_id`,`show_date`),
  CONSTRAINT `fk_shows_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_shows_theatre` FOREIGN KEY (`theatre_id`) REFERENCES `theatres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shows`
--

LOCK TABLES `shows` WRITE;
/*!40000 ALTER TABLE `shows` DISABLE KEYS */;
INSERT INTO `shows` VALUES (1,101,'th-1','Screen 1 (IMAX)','2026-11-28','10:30 AM','IMAX 2D',280,'AVAILABLE'),(2,101,'th-1','Screen 1 (IMAX)','2026-11-28','02:15 PM','IMAX 2D',300,'FILLING_FAST'),(3,101,'th-1','Screen 1 (IMAX)','2026-11-28','06:45 PM','IMAX 3D',320,'AVAILABLE'),(4,101,'th-1','Screen 1 (IMAX)','2026-11-28','09:30 PM','Dolby Atmos',320,'AVAILABLE'),(5,101,'th-2','Screen 2 (4DX)','2026-11-28','11:00 AM','4DX',320,'AVAILABLE'),(6,101,'th-2','Screen 2 (4DX)','2026-11-28','07:15 PM','4DX',350,'AVAILABLE'),(7,101,'th-1','Screen 1 (IMAX)','2026-11-29','10:30 AM','IMAX 2D',280,'AVAILABLE'),(8,101,'th-1','Screen 1 (IMAX)','2026-11-29','06:45 PM','IMAX 3D',320,'AVAILABLE'),(9,102,'th-1','Screen 2','2026-11-28','01:45 PM','3D',300,'AVAILABLE'),(10,102,'th-2','Screen 1','2026-11-28','03:30 PM','Dolby Atmos',300,'AVAILABLE'),(11,103,'th-1','Screen 3','2026-11-28','05:15 PM','IMAX 2D',290,'AVAILABLE'),(12,110,'th-1','Screen 1 (IMAX)','2026-11-28','08:30 PM','IMAX 3D',320,'AVAILABLE'),(13,110,'th-5','Screen 1 (IMAX)','2026-11-28','06:30 PM','IMAX Laser',350,'AVAILABLE'),(14,110,'th-8','Screen 1 (IMAX)','2026-11-28','06:00 PM','IMAX 3D',300,'AVAILABLE'),(15,113,'th-1','Screen 1 (IMAX)','2026-11-28','11:00 PM','IMAX 3D',350,'AVAILABLE'),(16,113,'th-5','Screen 1 (IMAX)','2026-11-28','09:45 PM','IMAX Laser',380,'AVAILABLE'),(17,113,'th-1','Screen 1 (IMAX 3D)','2026-11-28','10:30 AM','IMAX 3D • Dolby Atmos',280,'AVAILABLE'),(18,101,'th-10','Screen 1 (IMAX 4K)','2026-11-30','06:15 PM','IMAX 4K • Dolby Atmos',250,'AVAILABLE');
/*!40000 ALTER TABLE `shows` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `support_tickets`
--

DROP TABLE IF EXISTS `support_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `support_tickets` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `message` text NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'OPEN',
  `admin_notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_support_user` (`user_id`),
  CONSTRAINT `fk_support_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `support_tickets`
--

LOCK TABLES `support_tickets` WRITE;
/*!40000 ALTER TABLE `support_tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `support_tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `theatres`
--

DROP TABLE IF EXISTS `theatres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `theatres` (
  `id` varchar(32) NOT NULL,
  `name` varchar(180) NOT NULL,
  `city` varchar(80) NOT NULL,
  `location` varchar(255) NOT NULL,
  `format` varchar(150) NOT NULL,
  `distance_label` varchar(40) DEFAULT NULL,
  `exec_price` int NOT NULL DEFAULT '280',
  `vip_price` int NOT NULL DEFAULT '480',
  `club_price` int NOT NULL DEFAULT '240',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_theatres_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `theatres`
--

LOCK TABLES `theatres` WRITE;
/*!40000 ALTER TABLE `theatres` DISABLE KEYS */;
INSERT INTO `theatres` VALUES ('th-1','IMAX 4K - Grand Plaza','Delhi NCR','Downtown Mall, Sector 18, Noida','IMAX 3D • Dolby Atmos','2.4 km',280,480,240,'2026-11-28 03:47:57'),('th-10','PVR: Elante, Chandigarh','Chandigarh','Elante Mall, Industrial Area Phase I, Chandigarh','IMAX 4K • Dolby Atmos','1.5 km',250,450,210,'2026-11-28 03:47:57'),('th-11','PVR: City Centre IT Park, Chandigarh','Chandigarh','DT City Centre Mall, IT Park, Manimajra, Chandigarh','2D • Dolby 7.1','3.0 km',220,380,180,'2026-11-28 03:47:57'),('th-12','Inorbit IMAX','Hyderabad','HITEC City, Madhapur, Hyderabad','IMAX Laser • Dolby Atmos','2.8 km',290,500,240,'2026-11-28 03:47:57'),('th-13','GVK One Luxe','Hyderabad','Road No 1, Banjara Hills, Hyderabad','4DX • Dolby 7.1','5.2 km',310,530,250,'2026-11-28 03:47:57'),('th-14','Phoenix Marketcity','Pune','Viman Nagar, Nagar Road, Pune','IMAX 3D • Dolby Atmos','2.0 km',270,470,230,'2026-11-28 03:47:57'),('th-15','Westend Mall Cinema','Pune','Aundh, Pune','4DX • Dolby 7.1','4.5 km',280,490,240,'2026-11-28 03:47:57'),('th-16','Cinepolis: Bestech Square, Mohali','Chandigarh','Sector 66, Bestech Business Tower, Mohali','4DX • Dolby Atmos','4.6 km',270,480,220,'2026-11-30 09:39:21'),('th-17','Piccadilly Square, Sector 34','Chandigarh','Sub City Centre, Sector 34A, Chandigarh','2D • Standard','2.8 km',210,360,180,'2026-11-30 09:39:21'),('th-2','Luxe Multiplex','Delhi NCR','Select Citywalk, Saket, New Delhi','4DX • Dolby 7.1','4.1 km',320,550,260,'2026-11-28 03:47:57'),('th-3','Royal Cinema','Delhi NCR','Connaught Place, Central Delhi','2D • Standard','5.8 km',240,420,200,'2026-11-28 03:47:57'),('th-4','Cineplex PVR','Delhi NCR','Ambience Mall, NH-8, Gurugram','IMAX 2D • ScreenX','7.2 km',300,500,250,'2026-11-28 03:47:57'),('th-5','Phoenix Palladium IMAX','Mumbai','High Street Phoenix, Lower Parel, Mumbai','IMAX Laser • Dolby Atmos','1.8 km',350,650,290,'2026-11-28 03:47:57'),('th-6','Bandra Luxe','Mumbai','Linking Road, Bandra West, Mumbai','4DX • Dolby Atmos','3.2 km',320,580,270,'2026-11-28 03:47:57'),('th-7','R-City Multiplex','Mumbai','LBS Marg, Ghatkopar West, Mumbai','2D • Dolby 7.1','6.5 km',260,450,220,'2026-11-28 03:47:57'),('th-8','Forum IMAX','Bengaluru','Hosur Road, Koramangala, Bengaluru','IMAX 3D • Dolby Atmos','2.1 km',300,520,250,'2026-11-28 03:47:57'),('th-9','Orion Luxe','Bengaluru','Brigade Gateway, Rajajinagar, Bengaluru','4DX • Dolby 7.1','4.8 km',310,540,260,'2026-11-28 03:47:57');
/*!40000 ALTER TABLE `theatres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `city` varchar(80) DEFAULT 'Delhi NCR',
  `gender` varchar(20) DEFAULT 'Male',
  `dob` date DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT 'assets/images/avatars/avatar_1.png',
  `role` varchar(30) NOT NULL DEFAULT 'ROLE_USER',
  `auth_provider` varchar(30) NOT NULL DEFAULT 'LOCAL',
  `wallet_balance` int NOT NULL DEFAULT '450',
  `reward_points` int NOT NULL DEFAULT '1280',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `marital_status` varchar(30) DEFAULT 'Single',
  `address_line` varchar(255) DEFAULT NULL,
  `landmark` varchar(150) DEFAULT NULL,
  `pincode` varchar(12) DEFAULT NULL,
  `state_name` varchar(80) DEFAULT NULL,
  `preferred_language` varchar(80) DEFAULT 'Hindi',
  `preferred_format` varchar(80) DEFAULT 'IMAX 3D',
  `bio` varchar(300) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Cinephilic Admin','admin@cinephilic.com','$2a$10$QC9z0eyt.lQvWfaQpM9AUOUiN.T3lEZOQ4b1p5PqRer5W1LKNGcoS','+919999999999','Delhi NCR','Other',NULL,'assets/images/avatars/avatar_1.png','ROLE_ADMIN','LOCAL',0,0,'2026-11-27 22:18:03','2026-11-27 22:18:03','Single',NULL,NULL,NULL,NULL,'Hindi','IMAX 3D',NULL),(2,'Deepanshu','deepanshu13442@gmail.com','$2a$10$vMHl8aE5in2koGTU1Q1j9uHteO4X0FL2l25cj8rOYbHk0bwLx7mGK','+917529099420','Delhi NCR','Male',NULL,'https://lh3.googleusercontent.com/a/ACg8ocIxTcouVpiqS-6bg_iL2QgMuynHWghgm1YXn_tSY8d41nnhKNw=s96-c','ROLE_USER','LOCAL',450,1280,'2026-11-27 22:18:03','2026-11-27 22:21:17','Single',NULL,NULL,NULL,NULL,'Hindi','IMAX 3D',NULL),(3,'Ticket Smoke','tickettest58245@cinephilic.local','$2a$10$kj.RrBqDQcnSfTVtlWTrwuKHALD6dI/bFYyw/IGdtFmIVOf9O58DG','','Delhi NCR','Male','2000-01-01','assets/images/avatars/avatar_1.png','ROLE_USER','LOCAL',450,1380,'2026-11-27 22:56:40','2026-11-27 22:56:40','Single',NULL,NULL,NULL,NULL,'Hindi','IMAX 3D',NULL),(4,'Ticket Smoke','tickettest22136@cinephilic.local','$2a$10$Nubt9XyM6el4819mA7YxgOGQ4PTHdhusJChqFi0ipJiTxVhcLyj/6','','Delhi NCR','Male','2000-01-01','assets/images/avatars/avatar_1.png','ROLE_USER','LOCAL',1440,1380,'2026-11-27 22:58:35','2026-11-27 22:58:35','Single',NULL,NULL,NULL,NULL,'Hindi','IMAX 3D',NULL),(5,'Ticket Smoke','tickettest56398@cinephilic.local','$2a$10$nZznQLN669/NHqDTAhMV1uuDNmcT8SboKzJv/SIMnvt8Sg6xnCmNW','','Delhi NCR','Male','2000-01-01','assets/images/avatars/avatar_1.png','ROLE_USER','LOCAL',1440,1380,'2026-11-30 04:02:13','2026-11-30 04:02:13','Single',NULL,NULL,NULL,NULL,'Hindi','IMAX 3D',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'cinephilic_db'
--

--
-- Dumping routines for database 'cinephilic_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 10:22:20
