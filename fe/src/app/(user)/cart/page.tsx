/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ShoppingCart, Trash2, AlertCircle, ChevronLeft, Loader2, CreditCard, X, Plus, Minus } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import { CartItem } from '@/types';
import cartService from '@/services/cart.service';

export default function CartPage() {
    const router = useRouter();

    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);
    const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
    const [isClearCartDialogOpen, setIsClearCartDialogOpen] = useState(false);

    useEffect(() => {
        loadCartData();
    }, []);

    // Load cart data
    const loadCartData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const items = await cartService.getCartItems();
            setCartItems(items?.data || []);
        } catch (err) {
            console.error('Error loading cart:', err);
            setError('Không thể tải giỏ hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    // Update item quantity
    const updateQuantity = async (item: CartItem, newQuantity: number) => {
        // Don't allow quantities below 1
        if (newQuantity < 1) return;

        // Don't allow quantities above available stock
        const maxStock = item.chiTietTruyen?.soLuongTon || 1;
        if (newQuantity > maxStock) {
            toast.error(`Chỉ còn ${maxStock} sản phẩm có sẵn`);
            return;
        }

        setIsUpdating(true);

        try {
            await cartService.updateCartItem(item.id, newQuantity);

            // Update local state
            setCartItems((prevItems) => prevItems.map((cartItem) => (cartItem.id === item.id ? { ...cartItem, soLuong: newQuantity } : cartItem)));

            toast.success('Cập nhật giỏ hàng thành công');
        } catch (err) {
            console.error('Error updating cart:', err);
            toast.error('Không thể cập nhật giỏ hàng. Vui lòng thử lại sau.');
        } finally {
            setIsUpdating(false);
        }
    };

    // Confirm remove item
    const confirmRemoveItem = (item: CartItem) => {
        setItemToRemove(item);
        setIsRemoveDialogOpen(true);
    };

    // Remove item from cart
    const removeFromCart = async () => {
        if (!itemToRemove) return;

        setIsUpdating(true);

        try {
            await cartService.removeCartItem(itemToRemove.id);

            // Update local state
            setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemToRemove.id));

            toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
        } catch (err) {
            console.error('Error removing item from cart:', err);
            toast.error('Không thể xóa sản phẩm. Vui lòng thử lại sau.');
        } finally {
            setIsUpdating(false);
            setIsRemoveDialogOpen(false);
            setItemToRemove(null);
        }
    };

    // Clear cart
    const clearCart = async () => {
        setIsUpdating(true);

        try {
            await cartService.clearCart();
            setCartItems([]);
            toast.success('Đã xóa giỏ hàng');
        } catch (err) {
            console.error('Error clearing cart:', err);
            toast.error('Không thể xóa giỏ hàng. Vui lòng thử lại sau.');
        } finally {
            setIsUpdating(false);
            setIsClearCartDialogOpen(false);
        }
    };

    // Calculate totals
    const calculateSubtotal = () => {
        return cartItems.reduce((total, item) => {
            const price = item.chiTietTruyen?.giaBan || 0;
            return total + price * item.soLuong;
        }, 0);
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    // Proceed to checkout
    const proceedToCheckout = () => {
        router.push('/checkout');
    };

    // If loading
    if (isLoading) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2">Đang tải giỏ hàng...</span>
                </div>
            </div>
        );
    }

    // If error
    if (error) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex flex-col items-center justify-center h-64">
                    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                    <p className="text-lg font-medium text-red-500">{error}</p>
                    <Button className="mt-4" onClick={loadCartData}>
                        Thử lại
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Breadcrumbs */}
            <div className="text-sm mb-8 flex items-center text-muted-foreground">
                <Link href="/" className="hover:text-primary transition-colors">
                    Trang chủ
                </Link>
                <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
                <span className="text-foreground font-medium">Giỏ hàng</span>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center">
                        <ShoppingCart className="h-8 w-8 mr-3 text-primary" />
                        Giỏ hàng của bạn
                    </h1>
                    <p className="text-muted-foreground mt-2">{cartItems.length} sản phẩm trong giỏ hàng</p>
                </div>
                {cartItems.length > 0 && (
                    <Button variant="outline" onClick={() => setIsClearCartDialogOpen(true)} className="flex items-center" disabled={isUpdating}>
                        <X className="h-4 w-4 mr-1" />
                        Xóa giỏ hàng
                    </Button>
                )}
            </div>

            {/* Empty Cart */}
            {cartItems.length === 0 ? (
                <div className="bg-gray-50 rounded-lg p-8 flex flex-col items-center justify-center">
                    <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <ShoppingCart className="h-10 w-10 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-semibold mb-2">Giỏ hàng trống</h2>
                    <p className="text-muted-foreground mb-6 text-center">
                        Bạn chưa có sản phẩm nào trong giỏ hàng.
                        <br />
                        Khám phá và thêm sản phẩm để tiếp tục.
                    </p>
                    <Link href="/">
                        <Button>Tiếp tục mua sắm</Button>
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Cart Items */}
                    <div className="flex-1">
                        <div className="bg-white rounded-lg shadow-sm border">
                            <div className="p-4 border-b bg-gray-50">
                                <h2 className="font-semibold">Sản phẩm</h2>
                            </div>
                            <div className="divide-y">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="p-4 flex flex-col sm:flex-row gap-4">
                                        {/* Product Image */}
                                        <div className="w-24 h-32 flex-shrink-0">
                                            <Link href={`/comics/${item.chiTietTruyen?.maTruyen}/${item.maChiTietTruyen}`}>
                                                <img
                                                    src={item.chiTietTruyen?.hinhAnh}
                                                    alt={item.chiTietTruyen?.tenTapTruyen || 'Comic cover'}
                                                    className="w-full h-full object-cover rounded-md"
                                                />
                                            </Link>
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row justify-between">
                                                <div>
                                                    <Link href={`/comics/${item.chiTietTruyen?.maTruyen}/${item.maChiTietTruyen}`}>
                                                        <h3 className="font-medium hover:text-primary transition-colors">{item.chiTietTruyen?.truyen?.tenTruyen}</h3>
                                                    </Link>
                                                    <p className="text-muted-foreground text-sm">{item.chiTietTruyen?.tenTapTruyen}</p>
                                                    <p className="text-sm mt-1">
                                                        <span className="font-medium text-primary">{formatCurrency(item.chiTietTruyen?.giaBan || 0)}</span>
                                                    </p>
                                                </div>

                                                <div className="mt-4 sm:mt-0">
                                                    <div className="flex items-center">
                                                        <div className="flex items-center border rounded-md">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-9 px-3 rounded-none"
                                                                onClick={() => updateQuantity(item, item.soLuong - 1)}
                                                                disabled={isUpdating || item.soLuong <= 1}
                                                            >
                                                                <Minus className="h-4 w-4" />
                                                            </Button>
                                                            <span className="w-12 text-center">{item.soLuong}</span>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-9 px-3 rounded-none"
                                                                onClick={() => updateQuantity(item, item.soLuong + 1)}
                                                                disabled={isUpdating || (item.chiTietTruyen?.soLuongTon || 0) <= item.soLuong}
                                                            >
                                                                <Plus className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => confirmRemoveItem(item)}
                                                            disabled={isUpdating}
                                                            className="ml-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>

                                                    {/* Stock warning */}
                                                    {(item.chiTietTruyen?.soLuongTon || 0) < 10 && (
                                                        <p className="text-xs text-amber-600 mt-1">Chỉ còn {item.chiTietTruyen?.soLuongTon} sản phẩm</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link href="/">
                                <Button variant="outline" className="flex items-center">
                                    <ChevronLeft className="h-4 w-4 mr-1" />
                                    Tiếp tục mua sắm
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="w-full lg:w-80">
                        <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-20">
                            <h2 className="font-semibold mb-4 pb-4 border-b">Tóm tắt đơn hàng</h2>

                            <div className="space-y-3 mb-4">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Tạm tính:</span>
                                    <span>{formatCurrency(calculateSubtotal())}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Phí vận chuyển:</span>
                                    <span>Miễn phí</span>
                                </div>
                            </div>

                            <Separator className="my-4" />

                            <div className="flex justify-between font-semibold mb-6">
                                <span>Tổng cộng:</span>
                                <span className="text-primary text-lg">{formatCurrency(calculateSubtotal())}</span>
                            </div>

                            <Button className="w-full flex items-center justify-center h-11 text-base" disabled={isUpdating} onClick={proceedToCheckout}>
                                <CreditCard className="h-5 w-5 mr-2" />
                                Thanh toán ngay
                            </Button>

                            <div className="mt-4 text-xs text-center text-muted-foreground">
                                <p>Bằng việc tiếp tục, bạn đồng ý với</p>
                                <p className="mt-1">
                                    <a href="#" className="text-primary hover:underline">
                                        Điều khoản dịch vụ
                                    </a>
                                    {' & '}
                                    <a href="#" className="text-primary hover:underline">
                                        Chính sách bảo mật
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Remove Item Dialog */}
            <Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xóa sản phẩm khỏi giỏ hàng</DialogTitle>
                        <DialogDescription>Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?</DialogDescription>
                    </DialogHeader>

                    {itemToRemove && (
                        <div className="flex items-center gap-4 py-4">
                            <div className="w-16 h-20 flex-shrink-0">
                                <img
                                    src={itemToRemove.chiTietTruyen?.hinhAnh}
                                    alt={itemToRemove.chiTietTruyen?.tenTapTruyen || 'Comic cover'}
                                    className="w-full h-full object-cover rounded-md"
                                />
                            </div>
                            <div>
                                <p className="font-medium">{itemToRemove.chiTietTruyen?.truyen?.tenTruyen}</p>
                                <p className="text-sm text-muted-foreground">{itemToRemove.chiTietTruyen?.tenTapTruyen}</p>
                                <p className="text-primary text-sm mt-1">{formatCurrency((itemToRemove.chiTietTruyen?.giaBan || 0) * itemToRemove.soLuong)}</p>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)} disabled={isUpdating}>
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={removeFromCart} disabled={isUpdating}>
                            {isUpdating ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang xóa...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Xóa sản phẩm
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Clear Cart Dialog */}
            <Dialog open={isClearCartDialogOpen} onOpenChange={setIsClearCartDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xóa toàn bộ giỏ hàng</DialogTitle>
                        <DialogDescription>Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng? Thao tác này không thể hoàn tác.</DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsClearCartDialogOpen(false)} disabled={isUpdating}>
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={clearCart} disabled={isUpdating}>
                            {isUpdating ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang xóa...
                                </>
                            ) : (
                                <>
                                    <X className="h-4 w-4 mr-2" />
                                    Xóa tất cả
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
