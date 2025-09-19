import axiosJWT from '@/utils/axios-intercepter';

// Kiểu dữ liệu cho danh mục
export interface Category {
  id: string;
  tenDanhMuc: string;
  moTa?: string;
  ngayTao: string;
}

// Kiểu dữ liệu cho phân trang
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// API URL
const API_URL = '/danh-muc';

// Service quản lý danh mục
const categoryService = {
  // Lấy tất cả danh mục
  getAllCategories: async (): Promise<Category[]> => {
    try {
      const response = await axiosJWT.get(API_URL);
      return response.data.data || [];
    } catch (error) {
      console.error('Lỗi khi lấy danh sách danh mục:', error);
      throw error;
    }
  },

  // Lấy danh mục phân trang
  getPaginatedCategories: async (page = 1, limit = 10): Promise<PaginatedResponse<Category>> => {
    try {
      const response = await axiosJWT.get(`${API_URL}/paginated?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách danh mục phân trang:', error);
      throw error;
    }
  },

  // Lấy thông tin danh mục theo ID
  getCategoryById: async (id: string): Promise<Category> => {
    try {
      const response = await axiosJWT.get(`${API_URL}/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Lỗi khi lấy thông tin danh mục với ID ${id}:`, error);
      throw error;
    }
  },

  // Tìm kiếm danh mục theo từ khóa
  searchCategories: async (keyword: string): Promise<Category[]> => {
    try {
      const response = await axiosJWT.get(`${API_URL}/search?keyword=${encodeURIComponent(keyword)}`);
      return response.data.data || [];
    } catch (error) {
      console.error('Lỗi khi tìm kiếm danh mục:', error);
      throw error;
    }
  },

  // Tạo danh mục mới
  createCategory: async (categoryData: { tenDanhMuc: string; moTa?: string }): Promise<Category> => {
    try {
      const response = await axiosJWT.post(API_URL, categoryData);
      return response.data.data;
    } catch (error) {
      console.error('Lỗi khi tạo danh mục mới:', error);
      throw error;
    }
  },

  // Cập nhật thông tin danh mục
  updateCategory: async (id: string, categoryData: { tenDanhMuc?: string; moTa?: string }): Promise<Category> => {
    try {
      const response = await axiosJWT.put(`${API_URL}/${id}`, categoryData);
      return response.data.data;
    } catch (error) {
      console.error(`Lỗi khi cập nhật danh mục với ID ${id}:`, error);
      throw error;
    }
  },

  // Xóa danh mục
  deleteCategory: async (id: string): Promise<void> => {
    try {
      await axiosJWT.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Lỗi khi xóa danh mục với ID ${id}:`, error);
      throw error;
    }
  }
};

export default categoryService; 