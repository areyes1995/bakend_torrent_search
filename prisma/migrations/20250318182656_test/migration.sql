-- AlterTable
ALTER TABLE `SearchInfo` ADD COLUMN `magnetCheckedAt` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `MagnetsLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `searchInfo_id` INTEGER NULL,
    `name` VARCHAR(255) NOT NULL,
    `magnetLink` VARCHAR(255) NOT NULL,
    `lastChecked` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MagnetsLog` ADD CONSTRAINT `MagnetsLog_searchInfo_id_fkey` FOREIGN KEY (`searchInfo_id`) REFERENCES `SearchInfo`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
