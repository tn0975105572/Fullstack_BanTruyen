'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Loader2, Package, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast, ToastContainer } from 'react-toastify';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import { OrderItem } from '@/types';
import orderService from '@/services/order.service';
import { OrderStatus } from '@/types/enum';

export default function SuccessOrdersPage() {
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [returnReason, setReturnReason] = useState('');
    const router = useRouter();

    useEffect(() => {
        loadOrders();
    }, [currentPage]);

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const response = await orderService.getAllOrders(currentPage, 10, OrderStatus.SUCCESS);
            setOrders(response.data);
            setTotalPages(response.totalPages);
        } catch (error) {
            console.error('Failed to load successful orders', error);
            toast.error('Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRequestReturn = async () => {
        if (!selectedOrderId) return;

        if (!returnReason.trim()) {
            toast.error('Vui lòng nhập lý do hoàn trả');
            return;
        }

        setIsUpdating(true);
        try {
            await orderService.updateOrderStatus(selectedOrderId, OrderStatus.BACK_PENDING);

            console.log('Return reason:', returnReason);

            toast.success('Yêu cầu hoàn trả đã được gửi thành công!');

            setOrders(orders.filter((order) => order.id !== selectedOrderId));

            // Close dialog
            setConfirmDialogOpen(false);
            setSelectedOrderId(null);
            setReturnReason('');
        } catch (error) {
            console.error('Failed to update order status', error);
            toast.error('Không thể gửi yêu cầu hoàn trả. Vui lòng thử lại sau.');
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
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <h2 className="text-xl font-semibold">Đơn hàng đã nhận</h2>
                </div>

                <p className="text-gray-500 mb-4">
                    Những đơn hàng này đã được giao thành công. Nếu có vấn đề với đơn hàng, bạn có thể yêu cầu hoàn trả trong vòng 7 ngày từ ngày nhận hàng.
                </p>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-gray-900">Không có đơn hàng nào</h3>
                        <p className="text-gray-500 mt-1">Bạn chưa có đơn hàng nào đã nhận</p>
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
                                        <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">Đã nhận</div>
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

                                    <Separator className="my-4" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Tổng thanh toán:</span>
                                        <span className="font-semibold text-lg">{formatCurrency(order.tongTien)}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="bg-gray-50 flex justify-between items-center">
                                    <span className="text-sm text-gray-500">
                                        Ngày cập nhật:{' '}
                                        {formatDate(new Date(new Date(order.ngayTao).setDate(new Date(order.ngayTao).getDate() + Math.floor(Math.random() * 3) + 2)))}
                                    </span>
                                    <Button
                                        variant="outline"
                                        className="gap-2"
                                        onClick={() => {
                                            setSelectedOrderId(order.id);
                                            setConfirmDialogOpen(true);
                                            setReturnReason('');
                                        }}
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        Yêu cầu hoàn trả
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

            {/* Return Request Dialog */}
            <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Yêu cầu hoàn trả</DialogTitle>
                        <DialogDescription>Vui lòng cung cấp lý do hoàn trả đơn hàng này. Yêu cầu của bạn sẽ được xem xét bởi nhân viên cửa hàng.</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="return-reason">
                                Lý do hoàn trả <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                id="return-reason"
                                placeholder="Vui lòng mô tả lý do hoàn trả đơn hàng này..."
                                value={returnReason}
                                onChange={(e) => setReturnReason(e.target.value)}
                                className="min-h-[100px]"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmDialogOpen(false)} disabled={isUpdating}>
                            Hủy
                        </Button>
                        <Button onClick={handleRequestReturn} disabled={isUpdating}>
                            {isUpdating ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang xử lý...
                                </>
                            ) : (
                                'Gửi yêu cầu'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
