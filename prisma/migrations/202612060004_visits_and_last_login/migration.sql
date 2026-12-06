ALTER TABLE `users` ADD COLUMN `lastLoginAt` DATETIME(3) NULL;

CREATE TABLE `site_visits` (
    `id` VARCHAR(191) NOT NULL,
    `visitorId` VARCHAR(64) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `path` VARCHAR(200) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `site_visits_createdAt_idx`(`createdAt`),
    INDEX `site_visits_visitorId_createdAt_idx`(`visitorId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
