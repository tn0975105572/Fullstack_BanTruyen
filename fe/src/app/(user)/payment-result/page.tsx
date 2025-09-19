'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, XCircle, Loader2, Home, ShoppingCart, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import orderService from '@/services/order.service';
import { PaymentMethod } from '@/types/enum';
import { formatCurrency } from '@/utils/formatCurrency';
import { CartItem } from '@/types';
import cartService from '@/services/cart.service';

// Component that uses useSearchParams
function PaymentHandler({
    setLoading,
    setSuccess,
    setError,
    setOrderData,
    cartItems,
    setCartItems
}: {
    setLoading: (loading: boolean) => void;
    setSuccess: (success: boolean) => void;
    setError: (error: string | null) => void;
    setOrderData: (data: {
        items: Array<{
            maChiTietTruyen: string;
            soLuong: number;
        }>;
        maDiaChi: string;
    } | null) => void;
    cartItems: CartItem[];
    setCartItems: (items: CartItem[]) => void;
}) {
    const searchParams = useSearchParams();

    useEffect(() => {
        const processPayment = async () => {
            try {
                setLoading(true);

                const vnp_ResponseCode = searchParams.get('vnp_ResponseCode');
                const vnp_TxnRef = searchParams.get('vnp_TxnRef');
                const vnp_TransactionStatus = searchParams.get('vnp_TransactionStatus');
                
                console.log('Payment response:', {
                    vnp_ResponseCode,
                    vnp_TransactionStatus,
                    vnp_TxnRef
                });

                if (!vnp_ResponseCode) {
                    throw new Error('Thông tin thanh toán không hợp lệ');
                }
                if (vnp_ResponseCode === '00') {
                    const storedOrderData = sessionStorage.getItem('pendingOrderData');
                    let orderDataObj = null;

                    if (storedOrderData) {
                        orderDataObj = JSON.parse(storedOrderData);
                        setOrderData(orderDataObj);
                    } else {
                        const items = await cartService.getCartItems();
                        setCartItems(items.data || []);
                    }
                    if (orderDataObj && Array.isArray(orderDataObj.items)) {
                        await Promise.all(
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            orderDataObj.items.map((item: any) =>
                                orderService.createOrder({
                                    maChiTietTruyen: item.maChiTietTruyen,
                                    soLuong: item.soLuong,
                                    maDiaChi: orderDataObj.maDiaChi,
                                    phuongThucThanhToan: PaymentMethod.TRANSFER,
                                }),
                            ),
                        );
                    } else if (cartItems && cartItems.length > 0) {
                        const maDiaChi = sessionStorage.getItem('selectedAddressId');
                        if (!maDiaChi) {
                            throw new Error('Không tìm thấy địa chỉ giao hàng');
                        }

                        await Promise.all(
                            cartItems.map((item) =>
                                orderService.createOrder({
                                    maChiTietTruyen: item.maChiTietTruyen,
                                    soLuong: item.soLuong,
                                    maDiaChi,
                                    phuongThucThanhToan: PaymentMethod.TRANSFER,
                                }),
                            ),
                        );
                    }

                    try {
                        await cartService.clearCart();
                    } catch (err) {
                        console.error('Error clearing cart:', err);
                    }
                    
                    sessionStorage.removeItem('pendingOrderData');
                    sessionStorage.removeItem('selectedAddressId');

                    setSuccess(true);
                } else {
                    setSuccess(false);
                    setError(`Thanh toán thất bại. Mã lỗi: ${vnp_ResponseCode}`);
                }
            } catch (err: unknown) {
                console.error('Error processing payment result:', err);
                setSuccess(false);
                setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi trong quá trình xử lý thanh toán');
            } finally {
                setLoading(false);
            }
        };

        processPayment();
    }, [searchParams, setLoading, setSuccess, setError, setOrderData, cartItems, setCartItems]);

    return null;
}

// Component that renders payment details using searchParams
function PaymentDetails() {
    const searchParams = useSearchParams();
    
    return (
        <>
            <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Mã giao dịch:</span>
                <span className="font-medium">{searchParams.get('vnp_TransactionNo') || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Mã đơn hàng:</span>
                <span className="font-medium">{searchParams.get('vnp_TxnRef') || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Số tiền:</span>
                <span className="font-medium">
                    {searchParams.get('vnp_Amount') ? formatCurrency(parseInt(searchParams.get('vnp_Amount') || '0') / 100) : 'N/A'}
                </span>
            </div>
            <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Thời gian:</span>
                <span className="font-medium">{searchParams.get('vnp_PayDate') || 'N/A'}</span>
            </div>
        </>
    );
}

export default function PaymentResultPage() {
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [, setOrderData] = useState<{
        items: Array<{
            maChiTietTruyen: string;
            soLuong: number;
        }>;
        maDiaChi: string;
    } | null>(null);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);

    // Wrap the component that uses useSearchParams in a Suspense boundary
    useEffect(() => {
        // This effect only runs on the client and is responsible for component setup
        // It doesn't depend on searchParams, so it's safe outside the Suspense boundary
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto max-w-3xl py-20 px-4">
                <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                    <h2 className="text-2xl font-semibold mb-2">Đang xử lý thanh toán</h2>
                    <p className="text-muted-foreground text-center">Vui lòng đợi trong khi chúng tôi xác nhận thanh toán của bạn...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-3xl py-12 px-4">
            {/* Add the Suspense boundary around components that use useSearchParams */}
            <Suspense fallback={<div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <h2 className="text-2xl font-semibold mb-2">Đang tải thông tin thanh toán...</h2>
            </div>}>
                <PaymentHandler
                    setLoading={setLoading}
                    setSuccess={setSuccess}
                    setError={setError}
                    setOrderData={setOrderData}
                    cartItems={cartItems}
                    setCartItems={setCartItems}
                />
            </Suspense>

            <Card className="border-2 shadow-lg">
                <CardHeader className={success ? 'bg-green-50' : 'bg-red-50'}>
                    <div className="flex justify-center mb-4">
                        {success ? <CheckCircle2 className="h-16 w-16 text-green-500" /> : <XCircle className="h-16 w-16 text-red-500" />}
                    </div>
                    <CardTitle className="text-center text-2xl">{success ? 'Thanh toán thành công' : 'Thanh toán thất bại'}</CardTitle>
                    <CardDescription className="text-center">
                        {success ? 'Đơn hàng của bạn đã được tạo và đang chờ xử lý' : error || 'Đã xảy ra lỗi trong quá trình thanh toán'}
                    </CardDescription>
                </CardHeader>

                <CardContent className="pt-6">
                    {success && (
                        <div className="space-y-4">
                            <Suspense fallback={<div>Đang tải dữ liệu giao dịch...</div>}>
                                <PaymentDetails />
                            </Suspense>
                        </div>
                    )}

                    {!success && (
                        <div className="space-y-4">
                            <p className="text-center">Thanh toán không thành công. Bạn có thể thử lại hoặc chọn phương thức thanh toán khác.</p>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link href="/">
                            <Home className="mr-2 h-4 w-4" />
                            Trang chủ
                        </Link>
                    </Button>

                    {success && (
                        <Button asChild className="w-full sm:w-auto">
                            <Link href="/orders/pending">
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Xem đơn hàng
                            </Link>
                        </Button>
                    )}

                    {!success && (
                        <Button asChild className="w-full sm:w-auto">
                            <Link href="/checkout">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Quay lại thanh toán
                            </Link>
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
