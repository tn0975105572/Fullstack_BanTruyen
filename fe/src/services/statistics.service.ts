import axiosJWT from '@/utils/axios-intercepter';

// Kiểu dữ liệu cho thống kê tổng quan
export interface OverviewStatistics {
    totalCategories: number;
    totalComics: number;
    pendingOrders: number;
    shippingOrders: number;
    successOrders: number;
    backPendingOrders: number; // Đơn hàng chờ hoàn
    returnedOrders: number;
    totalUsers: number;
}

// Kiểu dữ liệu cho thống kê doanh thu
export interface RevenueData {
    label: string;
    value: number;
}

// Kiểu dữ liệu cho thống kê theo thời gian
export interface RevenueStatistics {
    daily: RevenueData[];
    weekly: RevenueData[];
    monthly: RevenueData[];
    yearly: RevenueData[];
}

// Service quản lý thống kê
const statisticsService = {
    // Lấy thống kê tổng quan
    getOverviewStatistics: async (): Promise<OverviewStatistics> => {
        try {
            // Sử dụng API endpoint mới để lấy tất cả thống kê tổng quan
            const response = await axiosJWT.get('statistics/overview');
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy thống kê tổng quan:', error);
            throw error;
        }
    },

    // Lấy thống kê doanh thu theo ngày (hôm nay)
    getDailyRevenue: async (date?: string): Promise<RevenueData[]> => {
        try {
            const params = date ? { date } : {};
            const response = await axiosJWT.get('statistics/revenue/daily', { params });
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy thống kê doanh thu theo ngày:', error);
            throw error;
        }
    },

    // Lấy thống kê doanh thu theo tuần (tuần này)
    getWeeklyRevenue: async (): Promise<RevenueData[]> => {
        try {
            const response = await axiosJWT.get('statistics/revenue/weekly');
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy thống kê doanh thu theo tuần:', error);
            throw error;
        }
    },

    // Lấy thống kê doanh thu theo tháng (tháng này, dạng ngày)
    getMonthlyRevenue: async (month?: number, year?: number): Promise<RevenueData[]> => {
        try {
            const params: Record<string, number> = {};
            if (month) params.month = month;
            if (year) params.year = year;
            
            const response = await axiosJWT.get('statistics/revenue/monthly', { params });
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy thống kê doanh thu theo tháng:', error);
            throw error;
        }
    },

    // Lấy thống kê doanh thu theo năm (năm nay, dạng tháng)
    getYearlyRevenue: async (year?: number): Promise<RevenueData[]> => {
        try {
            const params = year ? { year } : {};
            const response = await axiosJWT.get('statistics/revenue/yearly', { params });
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy thống kê doanh thu theo năm:', error);
            throw error;
        }
    },

    // Lấy tất cả thống kê doanh thu
    getAllRevenueStatistics: async (): Promise<RevenueStatistics> => {
        try {
            // Sử dụng API endpoint mới để lấy tất cả thống kê doanh thu cùng lúc
            const response = await axiosJWT.get('statistics/revenue/all');
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi lấy tất cả thống kê doanh thu:', error);
            throw error;
        }
    },
};

export default statisticsService;
