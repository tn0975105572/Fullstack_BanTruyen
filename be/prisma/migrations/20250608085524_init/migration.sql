-- CreateTable
CREATE TABLE `NguoiDung` (
    `id` VARCHAR(191) NOT NULL,
    `tenDangNhap` VARCHAR(191) NOT NULL,
    `matKhau` VARCHAR(191) NOT NULL,
    `vaiTro` VARCHAR(191) NOT NULL DEFAULT 'USER',
    `nickname` VARCHAR(191) NULL,
    `fullName` VARCHAR(191) NULL,
    `ngayTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `NguoiDung_tenDangNhap_key`(`tenDangNhap`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DanhMuc` (
    `id` VARCHAR(191) NOT NULL,
    `tenDanhMuc` VARCHAR(191) NOT NULL,
    `moTa` VARCHAR(191) NULL,
    `ngayTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `DanhMuc_tenDanhMuc_key`(`tenDanhMuc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Truyen` (
    `id` VARCHAR(191) NOT NULL,
    `tenTruyen` VARCHAR(191) NOT NULL,
    `hinhAnh` VARCHAR(191) NOT NULL,
    `moTa` VARCHAR(191) NULL,
    `theLoai` VARCHAR(191) NOT NULL,
    `soTapHienTai` INTEGER NOT NULL DEFAULT 0,
    `tacGia` VARCHAR(191) NOT NULL,
    `ngayTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `maDanhMuc` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChiTietTruyen` (
    `id` VARCHAR(191) NOT NULL,
    `tenTapTruyen` VARCHAR(191) NOT NULL,
    `hinhAnh` VARCHAR(191) NOT NULL,
    `giaBan` DOUBLE NOT NULL,
    `soTrang` INTEGER NOT NULL,
    `soLuongTon` INTEGER NOT NULL DEFAULT 0,
    `soLuongDaBan` INTEGER NOT NULL DEFAULT 0,
    `maTruyen` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GioHang` (
    `id` VARCHAR(191) NOT NULL,
    `soLuong` INTEGER NOT NULL DEFAULT 1,
    `userId` VARCHAR(191) NOT NULL,
    `maChiTietTruyen` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MaGiamGia` (
    `id` VARCHAR(191) NOT NULL,
    `moTa` VARCHAR(191) NULL,
    `loaiGiamGia` VARCHAR(191) NOT NULL,
    `soTienGiam` DOUBLE NOT NULL,
    `soLuongDung` INTEGER NOT NULL DEFAULT 0,
    `soLuotDung` INTEGER NOT NULL DEFAULT 0,
    `ngayTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ngayKetThuc` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DonHang` (
    `id` VARCHAR(191) NOT NULL,
    `soLuong` INTEGER NOT NULL,
    `tongTien` DOUBLE NOT NULL,
    `trangThai` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `ngayTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userId` VARCHAR(191) NOT NULL,
    `maChiTietTruyen` VARCHAR(191) NOT NULL,
    `maGiamGiaId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DiaChiNhanHang` (
    `id` VARCHAR(191) NOT NULL,
    `diaChi` VARCHAR(191) NOT NULL,
    `tenNguoiNhan` VARCHAR(191) NOT NULL,
    `soDienThoai` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Truyen` ADD CONSTRAINT `Truyen_maDanhMuc_fkey` FOREIGN KEY (`maDanhMuc`) REFERENCES `DanhMuc`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChiTietTruyen` ADD CONSTRAINT `ChiTietTruyen_maTruyen_fkey` FOREIGN KEY (`maTruyen`) REFERENCES `Truyen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GioHang` ADD CONSTRAINT `GioHang_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `NguoiDung`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GioHang` ADD CONSTRAINT `GioHang_maChiTietTruyen_fkey` FOREIGN KEY (`maChiTietTruyen`) REFERENCES `ChiTietTruyen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DonHang` ADD CONSTRAINT `DonHang_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `NguoiDung`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DonHang` ADD CONSTRAINT `DonHang_maChiTietTruyen_fkey` FOREIGN KEY (`maChiTietTruyen`) REFERENCES `ChiTietTruyen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DonHang` ADD CONSTRAINT `DonHang_maGiamGiaId_fkey` FOREIGN KEY (`maGiamGiaId`) REFERENCES `MaGiamGia`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DiaChiNhanHang` ADD CONSTRAINT `DiaChiNhanHang_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `NguoiDung`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
