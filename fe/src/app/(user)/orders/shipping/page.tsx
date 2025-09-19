'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, Loader2, Package, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast, ToastContainer } from 'react-toastify';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import { OrderItem } from '@/types';
import orderService from '@/services/order.service';
import { OrderStatus } from '@/types/enum';

export default function ShippingOrdersPage() {
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const router = useRouter();

    useEffect(() => {
        loadOrders();
    }, [currentPage]);

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const response = await orderService.getAllOrders(currentPage, 10, OrderStatus.SHIPPING);
            setOrders(response.data);
            setTotalPages(response.totalPages);
        } catch (error) {
            console.error('Failed to load shipping orders', error);
            toast.error('Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmReceipt = async () => {
        if (!selectedOrderId) return;

        setIsUpdating(true);
        try {
            await orderService.updateOrderStatus(selectedOrderId, OrderStatus.SUCCESS);
            toast.success('Đơn hàng đã được cập nhật thành công!');
            setOrders(orders.filter((order) => order.id !== selectedOrderId));
            setConfirmDialogOpen(false);
            setSelectedOrderId(null);
        } catch (error) {
            console.error('Failed to update order status', error);
            toast.error('Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsUpdating(false);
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
                    <Truck className="h-5 w-5 text-blue-500 mr-2" />
                    <h2 className="text-xl font-semibold">Đơn hàng đang giao</h2>
                </div>

                <p className="text-gray-500 mb-4">Những đơn hàng này đang được vận chuyển đến bạn. Vui lòng xác nhận khi bạn đã nhận được hàng.</p>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-gray-900">Không có đơn hàng nào</h3>
                        <p className="text-gray-500 mt-1">Bạn không có đơn hàng nào đang được giao</p>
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
                                        <div className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">Đang giao</div>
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
                                            <h3 className="font-medium">{order.chiTietTruyen?.truyen?.tenTruyen || 'Comic book'}</h3>
                                            <p className="text-sm text-gray-500">Tập {order.chiTietTruyen?.tenTapTruyen || 'N/A'}</p>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-sm">
                                                    {order.soLuong} x {formatCurrency(order.chiTietTruyen?.giaBan || 0)} 
                                                </span>
                                            </div>
                                        </div>
                                    </div>


                                    {order.shippingInfo && (
                                        <div className="mt-4 p-3 bg-blue-50 rounded-md text-sm">
                                            <h4 className="font-medium text-blue-700 mb-1">Thông tin vận chuyển</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                                                <p className="text-gray-600">
                                                    <span className="font-medium">Đơn vị vận chuyển:</span> {order.shippingInfo.shipper}
                                                </p>
                                                <p className="text-gray-600">
                                                    <span className="font-medium">Mã vận đơn:</span> {order.shippingInfo.trackingNumber}
                                                </p>
                                                <p className="text-gray-600">
                                                    <span className="font-medium">Ngày gửi:</span> {formatDate(order.shippingInfo.shippingDate)}
                                                </p>
                                                <p className="text-gray-600">
                                                    <span className="font-medium">Dự kiến giao:</span> {formatDate(order.shippingInfo.estimatedDelivery)}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <Separator className="my-4" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Tổng thanh toán:</span>
                                        <span className="font-semibold text-lg">{formatCurrency(order.tongTien)}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="bg-gray-50 flex justify-between items-center">
                                    <p className="text-sm text-blue-600">Đơn hàng đang trên đường giao đến bạn</p>
                                    <Button
                                        onClick={() => {
                                            setSelectedOrderId(order.id);
                                            setConfirmDialogOpen(true);
                                        }}
                                        className="gap-2"
                                    >
                                        <CheckCircle className="h-4 w-4" />
                                        Xác nhận đã nhận
                                    </Button>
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

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận đã nhận hàng</DialogTitle>
                        <DialogDescription>Bạn có chắc chắn đã nhận được đơn hàng này? Việc xác nhận sẽ hoàn tất quy trình đặt hàng.</DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmDialogOpen(false)} disabled={isUpdating}>
                            Hủy
                        </Button>
                        <Button onClick={handleConfirmReceipt} disabled={isUpdating}>
                            {isUpdating ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang xử lý...
                                </>
                            ) : (
                                'Xác nhận đã nhận hàng'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
