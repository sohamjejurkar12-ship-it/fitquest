CREATE TABLE `activities` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`externalId` varchar(180) NOT NULL,
	`provider` varchar(32) NOT NULL,
	`activityType` enum('STEPS','RUN','HEART_RATE_SPIKE') NOT NULL,
	`steps` int,
	`durationMin` int,
	`heartRate` int,
	`timestamp` timestamp NOT NULL,
	`status` enum('VERIFIED','SUSPICIOUS') NOT NULL,
	`xpAwarded` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activities_id` PRIMARY KEY(`id`),
	CONSTRAINT `activities_externalId_unique` UNIQUE(`externalId`)
);
--> statement-breakpoint
CREATE TABLE `fitness_profiles` (
	`userId` int NOT NULL,
	`xpTotal` int NOT NULL DEFAULT 2480,
	`questProgress` int NOT NULL DEFAULT 70,
	`streak` int NOT NULL DEFAULT 14,
	`mode` enum('campus','adult') NOT NULL DEFAULT 'campus',
	`status` varchar(140),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fitness_profiles_userId` PRIMARY KEY(`userId`)
);
