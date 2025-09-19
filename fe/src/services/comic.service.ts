import axiosJWT from '@/utils/axios-intercepter';
import { Category } from './category.service';
import { PaginatedResponse } from './category.service';

// Kiểu dữ liệu cho truyện tranh
export interface Comic {
    id: string;
    tenTruyen: string;
    hinhAnh: string;
    moTa?: string;
    theLoai: string;
    soTapHienTai: number;
    tacGia: string;
    ngayTao: string;
    danhMuc: Category;
    maDanhMuc: string;
}

// Kiểu dữ liệu cho chi tiết truyện tranh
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

// API URLs
const COMIC_API_URL = '/truyen';
const COMIC_DETAIL_API_URL = '/chi-tiet-truyen';

// Service quản lý truyện tranh
const comicService = {
    // === COMIC FUNCTIONS ===

    // Lấy tất cả truyện
    getAllComics: async (): Promise<Comic[]> => {
        try {
            const response = await axiosJWT.get(COMIC_API_URL);
            return response.data.data || [];
        } catch (error) {
            console.error('Lỗi khi lấy danh sách truyện:', error);
            throw error;
        }
    },

    // Lấy truyện phân trang
    getPaginatedComics: async (page = 1, limit = 10): Promise<PaginatedResponse<Comic>> => {
        try {
            const response = await axiosJWT.get(`${COMIC_API_URL}/paginated?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Lỗi khi lấy danh sách truyện phân trang:', error);
            throw error;
        }
    },

    // Lấy thông tin truyện theo ID
    getComicById: async (id: string): Promise<Comic> => {
        try {
            const response = await axiosJWT.get(`${COMIC_API_URL}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error(`Lỗi khi lấy thông tin truyện với ID ${id}:`, error);
            throw error;
        }
    },

    // Tìm kiếm truyện theo từ khóa
    searchComicsByKeyword: async (keyword: string): Promise<Comic[]> => {
        try {
            const response = await axiosJWT.get(`${COMIC_API_URL}/search/keyword?keyword=${encodeURIComponent(keyword)}`);
            return response.data.data || [];
        } catch (error) {
            console.error('Lỗi khi tìm kiếm truyện:', error);
            throw error;
        }
    },

    // Tìm kiếm truyện theo danh mục
    searchComicsByCategory: async (categoryId: string): Promise<Comic[]> => {
        try {
            const response = await axiosJWT.get(`${COMIC_API_URL}/search/category?danhMucId=${categoryId}`);
            return response.data.data || [];
        } catch (error) {
            console.error('Lỗi khi tìm kiếm truyện theo danh mục:', error);
            throw error;
        }
    },

    // Tạo truyện mới
    createComic: async (comicData: {
        tenTruyen: string;
        hinhAnh: string;
        moTa?: string;
        theLoai: string;
        soTapHienTai?: number;
        tacGia: string;
        maDanhMuc: string;
    }): Promise<Comic> => {
        try {
            const response = await axiosJWT.post(COMIC_API_URL, comicData);
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi tạo truyện mới:', error);
            throw error;
        }
    },

    // Cập nhật thông tin truyện
    updateComic: async (
        id: string,
        comicData: {
            tenTruyen?: string;
            hinhAnh?: string;
            moTa?: string;
            theLoai?: string;
            soTapHienTai?: number;
            tacGia?: string;
            maDanhMuc?: string;
        },
    ): Promise<Comic> => {
        try {
            const response = await axiosJWT.put(`${COMIC_API_URL}/${id}`, comicData);
            return response.data.data;
        } catch (error) {
            console.error(`Lỗi khi cập nhật truyện với ID ${id}:`, error);
            throw error;
        }
    },

    // Xóa truyện
    deleteComic: async (id: string): Promise<void> => {
        try {
            await axiosJWT.delete(`${COMIC_API_URL}/${id}`);
        } catch (error) {
            console.error(`Lỗi khi xóa truyện với ID ${id}:`, error);
            throw error;
        }
    },

    // === COMIC DETAIL FUNCTIONS ===

    // Lấy tất cả chi tiết truyện
    getAllComicDetails: async (page = 1, limit = 10): Promise<{ data: ComicDetail[]; total: number; page: number; totalPages: number }> => {
        try {
            const response = await axiosJWT.get(`${COMIC_DETAIL_API_URL}?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Lỗi khi lấy danh sách chi tiết truyện:', error);
            throw error;
        }
    },

    // Lấy chi tiết truyện theo ID
    getComicDetailById: async (id: string): Promise<ComicDetail> => {
        try {
            const response = await axiosJWT.get(`${COMIC_DETAIL_API_URL}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error(`Lỗi khi lấy chi tiết truyện với ID ${id}:`, error);
            throw error;
        }
    },

    // Lấy chi tiết truyện theo ID truyện
    getComicDetailsByComicId: async (comicId: string, page = 1, limit = 10): Promise<{ data: ComicDetail[]; total: number; page: number; totalPages: number }> => {
        try {
            const response = await axiosJWT.get(`${COMIC_DETAIL_API_URL}/search/comic?truyenId=${comicId}&page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error(`Lỗi khi lấy chi tiết truyện theo ID truyện ${comicId}:`, error);
            throw error;
        }
    },

    // Tìm kiếm chi tiết truyện với bộ lọc
    searchComicDetails: async ({
        keyword,
        minPrice,
        maxPrice,
        category,
        author,
        page = 1,
        limit = 10,
    }: {
        keyword?: string;
        minPrice?: number;
        maxPrice?: number;
        category?: string;
        author?: string;
        page?: number;
        limit?: number;
    }): Promise<{ data: ComicDetail[]; total: number; page: number; totalPages: number }> => {
        try {
            // Start with base URL and required parameters
            let url = `${COMIC_DETAIL_API_URL}/search?page=${page}&limit=${limit}`;

            // Add optional filter parameters
            if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
            if (minPrice !== undefined) url += `&minPrice=${minPrice}`;
            if (maxPrice !== undefined) url += `&maxPrice=${maxPrice}`;
            if (category && category !== 'all') url += `&category=${encodeURIComponent(category)}`;
            if (author && author !== 'all') url += `&author=${encodeURIComponent(author)}`;

            console.log('Search URL:', url);
            
            const response = await axiosJWT.get(url);
            return response.data;
        } catch (error) {
            console.error('Lỗi khi tìm kiếm chi tiết truyện:', error);
            throw error;
        }
    },

    // Tạo chi tiết truyện mới
    createComicDetail: async (detailData: {
        tenTapTruyen: string;
        hinhAnh: string;
        giaBan: number;
        soTrang: number;
        soLuongTon?: number;
        soLuongDaBan?: number;
        maTruyen: string;
    }): Promise<ComicDetail> => {
        try {
            const response = await axiosJWT.post(COMIC_DETAIL_API_URL, detailData);
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi tạo chi tiết truyện mới:', error);
            throw error;
        }
    },

    // Cập nhật chi tiết truyện
    updateComicDetail: async (
        id: string,
        detailData: {
            tenTapTruyen?: string;
            hinhAnh?: string;
            giaBan?: number;
            soTrang?: number;
            soLuongTon?: number;
            soLuongDaBan?: number;
            maTruyen?: string;
        },
    ): Promise<ComicDetail> => {
        try {
            const response = await axiosJWT.put(`${COMIC_DETAIL_API_URL}/${id}`, detailData);
            return response.data.data;
        } catch (error) {
            console.error(`Lỗi khi cập nhật chi tiết truyện với ID ${id}:`, error);
            throw error;
        }
    },

    // Xóa chi tiết truyện
    deleteComicDetail: async (id: string): Promise<void> => {
        try {
            await axiosJWT.delete(`${COMIC_DETAIL_API_URL}/${id}`);
        } catch (error) {
            console.error(`Lỗi khi xóa chi tiết truyện với ID ${id}:`, error);
            throw error;
        }
    },
};

export default comicService;
