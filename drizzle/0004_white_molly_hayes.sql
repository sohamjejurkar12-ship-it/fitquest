ALTER TABLE `fitness_profiles` ADD `totalQuestsCompleted` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `fitness_profiles` ADD `lastQuestDate` varchar(10);--> statement-breakpoint
ALTER TABLE `fitness_profiles` ADD `badges` text;