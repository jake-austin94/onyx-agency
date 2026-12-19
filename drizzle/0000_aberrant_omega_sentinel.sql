CREATE TABLE `engagement_totals` (
	`event` text PRIMARY KEY NOT NULL,
	`total` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `consultation_requests` (
	`request_id` text PRIMARY KEY NOT NULL,
	`received_at` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`company` text NOT NULL,
	`brief` text NOT NULL,
	`preferred_date` text NOT NULL,
	`uk_time_window` text NOT NULL,
	`status` text DEFAULT 'New' NOT NULL
);
