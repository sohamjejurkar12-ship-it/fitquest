CREATE TABLE `daily_quests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`questDate` varchar(10) NOT NULL,
	`completed` int NOT NULL DEFAULT 0,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `daily_quests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `fitness_profiles` MODIFY COLUMN `xpTotal` int NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `fitness_profiles` MODIFY COLUMN `questProgress` int NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `fitness_profiles` MODIFY COLUMN `streak` int NOT NULL DEFAULT 0;