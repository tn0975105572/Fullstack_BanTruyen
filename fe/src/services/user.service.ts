import axiosJWT from '@/utils/axios-intercepter';

// Kiểu dữ liệu cho người dùng
export interface User {
  id: string;
  tenDangNhap: string;
  vaiTro: string;
  nickname?: string;
  fullName?: string;
  ngayTao: string;
  _count?: {
    donHang: number;
    gioHang: number;
  };
  // Trạng thái mô phỏng (không lưu trong DB)
  trangThai?: string;
}

// Kiểu dữ liệu cho kết quả phân trang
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

// API URL
const USER_API_URL = '/users';

// Service quản lý người dùng
const userService = {
  // Lấy danh sách người dùng phân trang
  getAllUsers: async (page = 1, limit = 10): Promise<PaginatedResponse<User>> => {
    try {
      const response = await axiosJWT.get(`${USER_API_URL}?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách người dùng:', error);
      throw error;
    }
  },

  // Lấy thông tin người dùng theo ID
  getUserById: async (id: string): Promise<User> => {
    try {
      const response = await axiosJWT.get(`${USER_API_URL}/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Lỗi khi lấy thông tin người dùng với ID ${id}:`, error);
      throw error;
    }
  },

  // Tìm kiếm người dùng
  searchUsers: async (keyword: string, page = 1, limit = 10): Promise<PaginatedResponse<User>> => {
    try {
      const response = await axiosJWT.get(`${USER_API_URL}/search?keyword=${encodeURIComponent(keyword)}&page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Lỗi khi tìm kiếm người dùng:', error);
      throw error;
    }
  },

  // Cập nhật vai trò người dùng
  updateUserRole: async (id: string, vaiTro: 'ADMIN' | 'USER'): Promise<User> => {
    try {
      const response = await axiosJWT.put(`${USER_API_URL}/${id}/role`, { vaiTro });
      return response.data.data;
    } catch (error) {
      console.error(`Lỗi khi cập nhật vai trò người dùng với ID ${id}:`, error);
      throw error;
    }
  },

  // Khóa/mở khóa tài khoản người dùng
  toggleUserStatus: async (id: string, action: 'block' | 'unblock'): Promise<User> => {
    try {
      const response = await axiosJWT.put(`${USER_API_URL}/${id}/status`, { action });
      return response.data.data;
    } catch (error) {
      console.error(`Lỗi khi ${action === 'block' ? 'khóa' : 'mở khóa'} tài khoản người dùng với ID ${id}:`, error);
      throw error;
    }
  },

  // Xóa người dùng
  deleteUser: async (id: string): Promise<void> => {
    try {
      await axiosJWT.delete(`${USER_API_URL}/${id}`);
    } catch (error) {
      console.error(`Lỗi khi xóa người dùng với ID ${id}:`, error);
      throw error;
    }
  }
};

export default userService;