-- AlterTable
ALTER TABLE `SearchInfo` ADD COLUMN `imdb` VARCHAR(191) NULL,
    MODIFY `info` JSON NULL;
