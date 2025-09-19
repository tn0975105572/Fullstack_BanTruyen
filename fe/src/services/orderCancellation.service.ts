import axiosJWT from '@/utils/axios-intercepter';

export interface OrderCancellation {
  id: string;
  maDonHang: string;
  userId: string;
  reasonBack: string;
  isAccept: number; // 0 = pending, 1 = accepted, 2 = rejected
  createdAt: string;
  replyContent?: string;
  replyAt?: string;
  donHang?: {
    id: string;
    userId: string;
    soLuong: number;
    tongTien: number;
    trangThai: string;
    ngayTao: string;
    chiTietTruyen?: {
      id: string;
      tenTapTruyen: string;
      hinhAnh: string;
      giaBan: number;
      truyen?: {
        id: string;
        tenTruyen: string;
      }
    }
  };
  nguoiDUng?: {
    id: string;
    tenDangNhap: string;
    nickname?: string;
    fullName?: string;
  };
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

const CANCELLATION_API_URL = '/chi-tiet-huy-don-hang';

const orderCancellationService = {
  // Get all cancellation requests
  getAllCancellations: async (page = 1, limit = 10): Promise<PaginatedResponse<OrderCancellation>> => {
    try {
      const response = await axiosJWT.get(`${CANCELLATION_API_URL}/user?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách yêu cầu huỷ đơn hàng:', error);
      throw error;
    }
  },

  // Create cancellation request
  createCancellation: async (maDonHang: string, reasonBack: string): Promise<OrderCancellation> => {
    try {
      const response = await axiosJWT.post(CANCELLATION_API_URL, { maDonHang, reasonBack });
      return response.data.data;
    } catch (error) {
      console.error('Lỗi khi tạo yêu cầu huỷ đơn hàng:', error);
      throw error;
    }
  },

  // Update cancellation request
  updateCancellation: async (
    id: string, 
    data: { isAccept?: number; replyContent?: string; reasonBack?: string }
  ): Promise<OrderCancellation> => {
    try {
      const response = await axiosJWT.put(`${CANCELLATION_API_URL}/${id}`, data);
      return response.data.data;
    } catch (error) {
      console.error('Lỗi khi cập nhật yêu cầu huỷ đơn hàng:', error);
      throw error;
    }
  },

  // Delete cancellation request
  deleteCancellation: async (id: string): Promise<void> => {
    try {
      await axiosJWT.delete(`${CANCELLATION_API_URL}/${id}`);
    } catch (error) {
      console.error('Lỗi khi xoá yêu cầu huỷ đơn hàng:', error);
      throw error;
    }
  }
};

export default orderCancellationService;