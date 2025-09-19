import { OrderItem, PaginatedResponse } from '@/types';
import axiosJWT from '@/utils/axios-intercepter';

// Kiểu dữ liệu cho mã giảm giá
export interface DiscountCode {
    id: string;
    maGiamGia: string;
    soTienGiam: number;
    ngayBatDau: string;
    ngayKetThuc: string;
    soLuotDung: number;
    soLuongDung: number;
}

export interface OrderPayLoad {
    maChiTietTruyen: string;
    soLuong: number;
    maDiaChi: string;
    phuongThucThanhToan: string;
}

// API URL
const ORDER_API_URL = '/don-hang';

// Service quản lý đơn hàng
const orderService = {
    getAllOrders: async (page = 1, limit = 10, status?: 'PENDING' | 'SHIPPING' | 'SUCCESS' | 'BACK' | 'BACK_PENDING'): Promise<PaginatedResponse<OrderItem>> => {
        try {
            let url = `${ORDER_API_URL}?page=${page}&limit=${limit}`;
            if (status) {
                url += `&trangThai=${status}`;
            }
            const response = await axiosJWT.get(url);

            if (status === 'SHIPPING') {
                const orders = response.data.data.map((order: OrderItem) => {
                    if (!order.shippingInfo) {
                        // Tạo thông tin shipping nếu không có từ API
                        const orderDate = new Date(order.ngayTao);
                        const shippingDate = new Date(orderDate.getTime() + 24 * 60 * 60 * 1000); // 1 ngày sau khi đặt hàng
                        const estimatedDelivery = new Date(shippingDate.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 ngày sau khi gửi hàng

                        return {
                            ...order,
                            shippingInfo: {
                                shippingDate: shippingDate.toISOString(),
                                estimatedDelivery: estimatedDelivery.toISOString(),
                                trackingNumber: `TRK${order.id.substring(0, 8)}`,
                                shipper: 'Giao hàng nhanh',
                            },
                        };
                    }
                    return order;
                });
                response.data.data = orders;
            }

            return response.data;
        } catch (error) {
            console.error('Lỗi khi lấy danh sách đơn hàng:', error);
            throw error;
        }
    },

    createOrder: async (order: OrderPayLoad): Promise<OrderItem> => {
        try {
            const response = await axiosJWT.post(`${ORDER_API_URL}/create`, order);
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi tạo đơn hàng:', error);
            throw error;
        }
    },

    getOrdersByStatus: async (status: 'PENDING' | 'SHIPPING' | 'SUCCESS' | 'BACK' | 'BACK_PENDING', page = 1, limit = 10): Promise<PaginatedResponse<OrderItem>> => {
        try {
            const response = await orderService.getAllOrders(page, limit, status);
            return response;
        } catch (error) {
            console.error(`Lỗi khi lấy đơn hàng theo trạng thái ${status}:`, error);
            throw error;
        }
    },

    updateOrderStatus: async (id: string, status: 'PENDING' | 'SHIPPING' | 'SUCCESS' | 'BACK' | 'BACK_PENDING'): Promise<OrderItem> => {
        try {
            const response = await axiosJWT.put(`${ORDER_API_URL}/${id}/status`, { trangThai: status });
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi cập nhật trạng thái đơn hàng:', error);
            throw error;
        }
    },

    // Lấy chi tiết đơn hàng
    getOrderById: async (id: string): Promise<OrderItem> => {
        try {
            const response = await axiosJWT.get(`${ORDER_API_URL}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy chi tiết đơn hàng:', error);
            throw error;
        }
    },
};

export default orderService;
