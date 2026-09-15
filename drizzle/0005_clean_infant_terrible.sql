CREATE TABLE `campus_challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(180) NOT NULL,
	`description` varchar(500) NOT NULL,
	`target` int NOT NULL,
	`unit` varchar(40) NOT NULL,
	`xpReward` int NOT NULL DEFAULT 100,
	CONSTRAINT `campus_challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campus_clubs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` varchar(500) NOT NULL,
	CONSTRAINT `campus_clubs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campus_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(180) NOT NULL,
	`description` varchar(500) NOT NULL,
	`location` varchar(180) NOT NULL,
	`startsAt` timestamp NOT NULL,
	`xpReward` int NOT NULL DEFAULT 80,
	CONSTRAINT `campus_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `challenge_progress` (
	`challengeId` int NOT NULL,
	`userId` int NOT NULL,
	`progress` int NOT NULL DEFAULT 0,
	`completed` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `challenge_progress_challengeId_userId_pk` PRIMARY KEY(`challengeId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `club_members` (
	`clubId` int NOT NULL,
	`userId` int NOT NULL,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `club_members_clubId_userId_pk` PRIMARY KEY(`clubId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `event_participants` (
	`eventId` int NOT NULL,
	`userId` int NOT NULL,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`completed` int NOT NULL DEFAULT 0,
	CONSTRAINT `event_participants_eventId_userId_pk` PRIMARY KEY(`eventId`,`userId`)
);
--> statement-breakpoint
ALTER TABLE `fitness_profiles` ADD `planJson` text;