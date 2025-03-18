-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Genre` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NULL,
    `deletedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Genre_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SearchesLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `addedToInfoAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SearchTitles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `genreId` INTEGER NULL,
    `searchInfo_id` INTEGER NULL,
    `title` VARCHAR(150) NOT NULL,
    `scrapper_from` VARCHAR(30) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MagnetTest` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `searchTitle_id` INTEGER NULL,
    `fileCounts` INTEGER NULL,
    `hasSRT` BOOLEAN NULL,
    `magnetLink` VARCHAR(255) NOT NULL,
    `activePeers` INTEGER NULL,
    `seeders` INTEGER NULL,
    `leechers` INTEGER NULL,
    `lastChecked` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Videos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `magnetTest_id` INTEGER NULL,
    `searchTitle_id` INTEGER NULL,
    `metadata_id` INTEGER NULL,
    `name` VARCHAR(191) NOT NULL,
    `format` VARCHAR(7) NOT NULL,
    `season` INTEGER NULL,
    `episode` INTEGER NULL,
    `viewsCount` INTEGER NULL,
    `likesCount` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SearchInfo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `info` JSON NOT NULL,
    `description` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SearchMetadata` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `seasonCount` INTEGER NULL,
    `episodesCount` INTEGER NULL,
    `favoriteCount` INTEGER NULL,
    `wishListCount` INTEGER NULL,
    `ViewsCount` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SearchTitles` ADD CONSTRAINT `SearchTitles_searchInfo_id_fkey` FOREIGN KEY (`searchInfo_id`) REFERENCES `SearchInfo`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SearchTitles` ADD CONSTRAINT `SearchTitles_genreId_fkey` FOREIGN KEY (`genreId`) REFERENCES `Genre`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MagnetTest` ADD CONSTRAINT `MagnetTest_searchTitle_id_fkey` FOREIGN KEY (`searchTitle_id`) REFERENCES `SearchTitles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Videos` ADD CONSTRAINT `Videos_metadata_id_fkey` FOREIGN KEY (`metadata_id`) REFERENCES `SearchMetadata`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Videos` ADD CONSTRAINT `Videos_magnetTest_id_fkey` FOREIGN KEY (`magnetTest_id`) REFERENCES `MagnetTest`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Videos` ADD CONSTRAINT `Videos_searchTitle_id_fkey` FOREIGN KEY (`searchTitle_id`) REFERENCES `SearchTitles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
