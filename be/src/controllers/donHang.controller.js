const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Trạng thái đơn hàng
const ORDER_STATUS = {
    PENDING: 'PENDING',
    SHIPPING: 'SHIPPING',
    SUCCESS: 'SUCCESS',
    BACK_PENDING: 'BACK_PENDING',
    BACK: 'BACK',
};

/**
 * Tạo đơn hàng mới
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 * @returns {Object} - Phản hồi với đơn hàng đã tạo
 */
const createOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { maChiTietTruyen, soLuong, maGiamGiaId, maDiaChi, phuongThucThanhToan } = req.body;

        if (!maChiTietTruyen || !soLuong) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng cung cấp đầy đủ thông tin: mã chi tiết truyện và số lượng',
            });
        }

        const chiTietTruyen = await prisma.chiTietTruyen.findFirst({
            where: { id: maChiTietTruyen },
        });

        if (!chiTietTruyen || chiTietTruyen.soLuongTon < soLuong) {
            return res.status(400).json({
                success: false,
                message: 'Số lượng không đủ',
                available: chiTietTruyen?.soLuongTon || 0,
            });
        }

        const tongTien = chiTietTruyen.giaBan * soLuong;

        const order = await prisma.$transaction(async (prisma) => {
            const newOrder = await prisma.donHang.create({
                data: {
                    userId,
                    maChiTietTruyen,
                    tongTien,
                    soLuong,
                    maDiaChi,
                    phuongThucThanhToan,
                    trangThai: ORDER_STATUS.PENDING, // Thiết lập trạng thái mặc định
                },
            });

            if (maGiamGiaId) {
                await prisma.maGiamGia.update({
                    where: { id: maGiamGiaId },
                    data: {
                        soLuongDung: {
                            increment: 1,
                        },
                    },
                });
            }

            await prisma.chiTietTruyen.update({
                where: { id: maChiTietTruyen },
                data: {
                    soLuongTon: {
                        decrement: soLuong,
                    },
                    soLuongDaBan: {
                        increment: soLuong,
                    },
                },
            });

            // Xóa sản phẩm khỏi giỏ hàng nếu có
            const cartItem = await prisma.gioHang.findFirst({
                where: {
                    userId,
                    maChiTietTruyen,
                },
            });

            if (cartItem) {
                await prisma.gioHang.delete({
                    where: { id: cartItem.id },
                });
            }

            return newOrder;
        });

        return res.status(201).json({
            success: true,
            message: 'Đặt hàng thành công',
            data: order,
        });
    } catch (error) {
        console.error('Lỗi khi tạo đơn hàng:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo đơn hàng',
            error: error.message,
        });
    }
};

/**
 * Cập nhật trạng thái đơn hàng
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 * @returns {Object} - Phản hồi với đơn hàng đã cập nhật
 */
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { trangThai } = req.body;
        const isAdmin = req.user.vaiTro === 'ADMIN';

        // Kiểm tra trạng thái
        if (!trangThai || !Object.values(ORDER_STATUS).includes(trangThai)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ. Trạng thái phải là một trong: ' + Object.values(ORDER_STATUS).join(', '),
            });
        }

        const existingOrder = await prisma.donHang.findUnique({
            where: { id },
        });

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: 'Đơn hàng không tồn tại',
            });
        }

        // Kiểm tra quyền cập nhật
        if (!isAdmin && existingOrder.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền cập nhật đơn hàng này',
            });
        }

        let shouldUpdateStock = false;
        if ((existingOrder.trangThai === ORDER_STATUS.SUCCESS || existingOrder.trangThai === ORDER_STATUS.SHIPPING) && trangThai === ORDER_STATUS.BACK) {
            shouldUpdateStock = true;
        }

        const updatedOrder = await prisma.$transaction(async (prisma) => {
            const order = await prisma.donHang.update({
                where: { id },
                data: { trangThai },
            });

            if (shouldUpdateStock) {
                await prisma.chiTietTruyen.update({
                    where: { id: existingOrder.maChiTietTruyen },
                    data: {
                        soLuongTon: {
                            increment: existingOrder.soLuong,
                        },
                        soLuongDaBan: {
                            decrement: existingOrder.soLuong,
                        },
                    },
                });
            }

            return order;
        });

        return res.status(200).json({
            success: true,
            message: 'Cập nhật trạng thái đơn hàng thành công',
            data: updatedOrder,
        });
    } catch (error) {
        console.error('Lỗi khi cập nhật trạng thái đơn hàng:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật trạng thái đơn hàng',
            error: error.message,
        });
    }
};

/**
 * Lấy danh sách đơn hàng theo người dùng và trạng thái
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 * @returns {Object} - Phản hồi với danh sách đơn hàng
 */
const getOrdersByUserAndStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const { trangThai } = req.query;
        const isAdmin = req.user.vaiTro === 'ADMIN';

        if (trangThai && !Object.values(ORDER_STATUS).includes(trangThai)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ. Trạng thái phải là một trong: ' + Object.values(ORDER_STATUS).join(', '),
            });
        }

        const whereCondition = {};
        if (!isAdmin) {
            whereCondition.userId = userId;
        }

        if (trangThai) {
            whereCondition.trangThai = trangThai;
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalCount = await prisma.donHang.count({
            where: whereCondition,
        });

        const orders = await prisma.donHang.findMany({
            where: whereCondition,
            include: {
                nguoiDung: {
                    select: {
                        id: true,
                        tenDangNhap: true,
                        nickname: true,
                        fullName: true,
                    },
                },
                chiTietTruyen: {
                    include: {
                        truyen: true,
                    },
                },
                maGiamGia: true,
            },
            orderBy: {
                ngayTao: 'desc',
            },
            skip,
            take: limit,
        });

        const totalPages = Math.ceil(totalCount / limit);
        const hasNext = page < totalPages;
        const hasPrev = page > 1;

        return res.status(200).json({
            success: true,
            count: orders.length,
            totalCount,
            currentPage: page,
            totalPages,
            hasNext,
            hasPrev,
            data: orders,
        });
    } catch (error) {
        console.error('Lỗi khi lấy danh sách đơn hàng:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách đơn hàng',
            error: error.message,
        });
    }
};

/**
 * Lấy đơn hàng đang chờ
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 */
const getPendingOrders = async (req, res) => {
    req.query.trangThai = ORDER_STATUS.PENDING;
    return getOrdersByUserAndStatus(req, res);
};

/**
 * Lấy đơn hàng thành công
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 */
const getSuccessfulOrders = async (req, res) => {
    req.query.trangThai = ORDER_STATUS.SUCCESS;
    return getOrdersByUserAndStatus(req, res);
};

/**
 * Lấy đơn hàng đã trả
 * @param {Object} req - Đối tượng yêu cầu của Express
 * @param {Object} res - Đối tượng phản hồi của Express
 */
const getReturnedOrders = async (req, res) => {
    req.query.trangThai = ORDER_STATUS.BACK;
    return getOrdersByUserAndStatus(req, res);
};

module.exports = {
    createOrder,
    updateOrderStatus,
    getOrdersByUserAndStatus,
    getPendingOrders,
    getSuccessfulOrders,
    getReturnedOrders,
};
