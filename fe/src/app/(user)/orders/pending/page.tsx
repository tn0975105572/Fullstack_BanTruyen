'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock3, Loader2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast, ToastContainer } from 'react-toastify';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';
import { OrderItem } from '@/types';
import orderService from '@/services/order.service';
import { OrderStatus } from '@/types/enum';

export default function PendingOrdersPage() {
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const router = useRouter();

    useEffect(() => {
        loadOrders();
    }, [currentPage]);

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const response = await orderService.getAllOrders(currentPage, 10, OrderStatus.PENDING);
            setOrders(response.data);
            setTotalPages(response.totalPages);
        } catch (error) {
            console.error('Failed to load pending orders', error);
            toast.error('Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                <span>Đang tải dữ liệu...</span>
            </div>
        );
    }

    return (
        <div>
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
                <div className="flex items-center mb-4">
                    <Clock3 className="h-5 w-5 text-amber-500 mr-2" />
                    <h2 className="text-xl font-semibold">Đơn hàng đang chờ xử lý</h2>
                </div>

                <p className="text-gray-500 mb-4">Những đơn hàng này đang chờ xác nhận và vận chuyển. Chúng tôi sẽ tiến hành xử lý trong thời gian sớm nhất!</p>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-gray-900">Không có đơn hàng nào</h3>
                        <p className="text-gray-500 mt-1">Bạn chưa có đơn hàng nào đang chờ xử lý</p>
                        <Button className="mt-4" onClick={() => router.push('/')}>
                            Tiếp tục mua sắm
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <Card key={order.id} className="overflow-hidden">
                                <CardHeader className="bg-gray-50 pb-3">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="text-base">Đơn hàng #{order.id.substring(0, 8)}</CardTitle>
                                            <CardDescription>Đặt ngày {formatDate(order.ngayTao)}</CardDescription>
                                        </div>
                                        <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">Chờ xử lý</div>
                                    </div>
                                </CardHeader>

                                <CardContent className="pt-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-16 h-20 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                                            {order.chiTietTruyen?.hinhAnh && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={order.chiTietTruyen.hinhAnh}
                                                    alt={order.chiTietTruyen?.tenTapTruyen || 'Book cover'}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <h3 className="font-medium">{order.chiTietTruyen?.tenTapTruyen || 'Comic book'}</h3>
                                            <p className="text-sm text-gray-500">Truyện {order.chiTietTruyen?.truyen?.tenTruyen || 'N/A'}</p>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-sm">
                                                    {order.soLuong} x {formatCurrency(order.chiTietTruyen?.giaBan || 0)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator className="my-4" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Tổng thanh toán:</span>
                                        <span className="font-semibold text-lg">{formatCurrency(order.tongTien)}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="bg-gray-50 text-center">
                                    <p className="text-sm text-amber-600 w-full">Đơn hàng của bạn đang được xử lý. Chúng tôi sẽ tiến hành giao hàng sớm nhất có thể.</p>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center mt-6">
                        <div className="flex space-x-2">
                            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                Trước
                            </Button>

                            <Button variant="outline" size="sm" disabled>
                                {currentPage} / {totalPages}
                            </Button>

                            <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}>
                                Sau
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
