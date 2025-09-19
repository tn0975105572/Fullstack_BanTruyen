-- CreateTable
CREATE TABLE `ChiTietHuyDonHang` (
    `id` VARCHAR(191) NOT NULL,
    `isAccept` INTEGER NOT NULL,
    `reasonBack` VARCHAR(191) NULL,
    `replyContent` VARCHAR(191) NULL,
    `replyAt` DATETIME(3) NULL,
    `maDonHang` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ChiTietHuyDonHang` ADD CONSTRAINT `ChiTietHuyDonHang_maDonHang_fkey` FOREIGN KEY (`maDonHang`) REFERENCES `DonHang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChiTietHuyDonHang` ADD CONSTRAINT `ChiTietHuyDonHang_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `NguoiDung`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
