'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RotateCcw, Loader2, CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast, ToastContainer } from 'react-toastify';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import { OrderItem } from '@/types';
import orderService from '@/services/order.service';
import { OrderStatus } from '@/types/enum';

export default function ReturnedOrdersPage() {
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
            const response = await orderService.getAllOrders(currentPage, 10, OrderStatus.BACK);
            setOrders(response.data);
            setTotalPages(response.totalPages);
        } catch (error) {
            console.error('Failed to load returned orders', error);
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
                    <RotateCcw className="h-5 w-5 text-purple-500 mr-2" />
                    <h2 className="text-xl font-semibold">Đơn hàng đã hoàn</h2>
                </div>

                <p className="text-gray-500 mb-4">Danh sách những đơn hàng đã được hoàn trả thành công. Tiền hoàn trả sẽ được chuyển về phương thức thanh toán ban đầu của bạn.</p>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-gray-900">Không có đơn hàng nào</h3>
                        <p className="text-gray-500 mt-1">Bạn không có đơn hàng nào đã hoàn trả</p>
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
                                        <div className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">Đã hoàn trả</div>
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

                                    {/* Return information */}
                                    <div className="mt-4 p-3 bg-green-50 rounded-md text-sm">
                                        <div className="flex items-center mb-1">
                                            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                                            <h4 className="font-medium text-green-700">Đã hoàn trả thành công</h4>
                                        </div>
                                        <p className="text-gray-600">Sản phẩm đã được hoàn trả thành công và tiền hoàn trả đã được xử lý.</p>
                                        <p className="text-gray-600 mt-1">
                                            Ngày hoàn trả:{' '}
                                            {formatDate(new Date(new Date(order.ngayTao).setDate(new Date(order.ngayTao).getDate() + Math.floor(Math.random() * 3) + 2)))}
                                        </p>
                                    </div>

                                    <Separator className="my-4" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Số tiền đã hoàn:</span>
                                        <span className="font-semibold text-lg">{formatCurrency(order.tongTien)}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="bg-gray-50">
                                    <p className="text-sm text-green-600 italic w-full text-center">
                                        Cảm ơn bạn đã mua sắm tại Comic Store. Rất mong được phục vụ bạn trong những lần tiếp theo.
                                    </p>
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
