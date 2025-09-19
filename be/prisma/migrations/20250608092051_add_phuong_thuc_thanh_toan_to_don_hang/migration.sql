/*
  Warnings:

  - Added the required column `phuongThucThanhToan` to the `DonHang` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `donhang` ADD COLUMN `phuongThucThanhToan` VARCHAR(191) NOT NULL;
