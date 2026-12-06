ALTER TABLE `users` ADD COLUMN `username` VARCHAR(30) NULL, ADD COLUMN `passwordHash` VARCHAR(255) NULL;
CREATE UNIQUE INDEX `users_username_key` ON `users`(`username`);
