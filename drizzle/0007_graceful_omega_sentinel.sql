CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(60) NOT NULL,
	`title` varchar(120) NOT NULL,
	`description` varchar(300) NOT NULL,
	`icon` varchar(30) NOT NULL,
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`),
	CONSTRAINT `achievements_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` varchar(40) NOT NULL,
	`title` varchar(140) NOT NULL,
	`body` varchar(300) NOT NULL,
	`read` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_achievements` (
	`userId` int NOT NULL,
	`achievementId` int NOT NULL,
	`unlockedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_achievements_userId_achievementId_pk` PRIMARY KEY(`userId`,`achievementId`)
);
--> statement-breakpoint
ALTER TABLE `challenge_progress` ADD `proofUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `challenge_progress` ADD `proofStatus` enum('none','submitted','verified') DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE `fitness_profiles` ADD `visibility` enum('public','friends','private') DEFAULT 'public' NOT NULL;