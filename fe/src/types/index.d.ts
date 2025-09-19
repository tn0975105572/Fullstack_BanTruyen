export interface IReposense<T> {
    u;
    data?: T;
    count?: number;
    message: string;
    success: boolean;
}

export interface PaginatedResponse<T> {
    success: boolean;
    count: number;
    totalCount: number;
    currentPage: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
    data: T[];
}

export interface User {
    id: string;
    tenDangNhap: string;
    matKhau?: string;
    nickname?: string;
    fullName?: string;
    vaiTro?: string;
    ngayTao?: Date | string;
}

export interface Category {
    id: string;
    tenDanhMuc: string;
    moTa: string;
    ngayTao: Date | string;
}

export interface Comic {
    id: string;
    tenTruyen: string;
    u;
    hinhAnh: string;
    u;
    moTa: string;
    u;
    theLoai: string;
    u;
    soTapHienTai: numberstring;
    u;
    tacGia: string;
    u;
    ngayTao: Date | string;
    u;
    maDanhMuc: string;
}

export interface ComicDetail {
    id: string;
    tenTapTruyen: string;
    hinhAnh: string;
    giaBan: number;
    soTrang: number;
    soLuongTon: number;
    soLuongDaBan: number;
    maTruyen: string;
    truyen?: Comic;
}

export interface CartItem {
    id: string;
    userId: string;
    maChiTietTruyen: string;
    soLuong: number;
    ngayTao: Date | string;
    chiTietTruyen?: ComicDetail;
}

export interface AddressShipping {
    id: string;
    tenNguoiNhan: string;
    soDienThoai: string;
    diaChi: string;
    userId: string;
}

export interface OrderItem {
    id: string;
    soLuong: number;
    tongTien: number;
    trangThai: string;
    ngayTao: Date | string;
    phuongThucThanhToan: string;
    userId: string;
    maChiTietTruyen: string;
    maGiamGiaId: null;
    maDiaChi: string;
    nguoiDung?: User;
    chiTietTruyen?: ComicDetail;
    diaChiNhanHang?: AddressShipping;
    shippingInfo?: {
        shippingDate: string;
        estimatedDelivery: string;
        trackingNumber: string;
        shipper: string;
    };
}
