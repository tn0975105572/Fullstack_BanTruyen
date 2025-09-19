import axiosJWT from '@/utils/axios-intercepter';
import { CartItem, IReposense } from '@/types';

export interface CartSummary {
    totalItems: number;
    totalPrice: number;
}

const CART_API_URL = '/gio-hang';

const cartService = {
    getCartItems: async (): Promise<IReposense<CartItem[]>> => {
        try {
            const response = await axiosJWT.get(CART_API_URL);
            return response.data || [];
        } catch (error) {
            console.error('Lỗi khi lấy giỏ hàng:', error);
            throw error;
        }
    },

    // Add item to cart
    addToCart: async (maChiTietTruyen: string, soLuong: number): Promise<IReposense<CartItem>> => {
        try {
            const response = await axiosJWT.post(CART_API_URL, {
                maChiTietTruyen,
                soLuong,
            });
            return response.data;
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error);
            throw error;
        }
    },

    // Update cart item quantity
    updateCartItem: async (id: string, soLuong: number): Promise<IReposense<CartItem>> => {
        try {
            const response = await axiosJWT.put(`${CART_API_URL}/${id}`, {
                soLuong,
            });
            return response.data.data;
        } catch (error) {
            console.error('Lỗi khi cập nhật giỏ hàng:', error);
            throw error;
        }
    },

    // Delete cart item
    removeCartItem: async (id: string): Promise<void> => {
        try {
            await axiosJWT.delete(`${CART_API_URL}/${id}`);
        } catch (error) {
            console.error('Lỗi khi xóa sản phẩm khỏi giỏ hàng:', error);
            throw error;
        }
    },

    clearCart: async (): Promise<void> => {
        try {
            await axiosJWT.delete(`${CART_API_URL}/clear`);
        } catch (error) {
            console.error('Lỗi khi xóa giỏ hàng:', error);
        }
    },

    getCartSummary: async () => {
        try {
            const items = await cartService.getCartItems();

            const totalItems = items.data?.reduce((total, item) => total + item.soLuong, 0) || 0;

            const totalPrice =
                items.data?.reduce((total, item) => {
                    const price = item.chiTietTruyen?.giaBan || 0;
                    return total + price * item.soLuong;
                }, 0) || 0;

            return {
                totalItems,
                totalPrice,
            };
        } catch (error) {
            console.error('Lỗi khi tính tổng giỏ hàng:', error);
            throw error;
        }
    },
};

export default cartService;
