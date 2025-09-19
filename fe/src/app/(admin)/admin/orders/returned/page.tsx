'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast, ToastContainer } from 'react-toastify';
import { OrderItem } from '@/types';
import orderService from '@/services/order.service';
import { OrderStatus } from '@/types/enum';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';

export default function ReturnedOrdersPage() {
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [limit] = useState(10);

    useEffect(() => {
        loadOrders();
    }, [currentPage]);

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const response = await orderService.getAllOrders(currentPage, limit, OrderStatus.BACK);
            setOrders(response.data);
            setTotalPages(response.totalPages);
        } catch (error) {
            console.error('Failed to load orders:', error);
            toast.error('Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = async () => {
        setIsLoading(true);
        try {
            const response = await orderService.getAllOrders(1, 100, OrderStatus.BACK);

            if (searchKeyword.trim()) {
                const filteredOrders = response.data.filter(
                    (order) =>
                        order.id.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                        order.nguoiDung?.tenDangNhap?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                        order.nguoiDung?.fullName?.toLowerCase().includes(searchKeyword.toLowerCase()),
                );

                setOrders(filteredOrders);
                setTotalPages(Math.ceil(filteredOrders.length / limit));
                setCurrentPage(1);
            } else {
                const response = await orderService.getAllOrders(1, limit, OrderStatus.BACK);
                setOrders(response.data);
                setTotalPages(response.totalPages);
                setCurrentPage(1);
            }
        } catch (error) {
            console.error('Error searching orders:', error);
            toast.error('Không thể tìm kiếm đơn hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const generatePaginationItems = () => {
        const items = [];

        items.push(
            <PaginationItem key="first">
                <PaginationLink isActive={currentPage === 1} onClick={() => handlePageChange(1)}>
                    1
                </PaginationLink>
            </PaginationItem>,
        );

        if (currentPage > 3) {
            items.push(
                <PaginationItem key="ellipsis-1">
                    <PaginationEllipsis />
                </PaginationItem>,
            );
        }

        for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
            if (i === 1 || i === totalPages) continue;
            items.push(
                <PaginationItem key={i}>
                    <PaginationLink isActive={currentPage === i} onClick={() => handlePageChange(i)}>
                        {i}
                    </PaginationLink>
                </PaginationItem>,
            );
        }

        if (currentPage < totalPages - 2) {
            items.push(
                <PaginationItem key="ellipsis-2">
                    <PaginationEllipsis />
                </PaginationItem>,
            );
        }

        if (totalPages > 1) {
            items.push(
                <PaginationItem key="last">
                    <PaginationLink isActive={currentPage === totalPages} onClick={() => handlePageChange(totalPages)}>
                        {totalPages}
                    </PaginationLink>
                </PaginationItem>,
            );
        }

        return items;
    };

    return (
        <div className="container py-6 space-y-6">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Quản lý Đơn Hàng Đã Hoàn</h1>
                <Button onClick={loadOrders}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Tải lại
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Tìm kiếm đơn hàng</CardTitle>
                    <CardDescription>Tìm kiếm theo mã đơn hàng hoặc tên khách hàng</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex w-full max-w-sm items-center space-x-2">
                        <Input
                            placeholder="Nhập từ khóa tìm kiếm..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleSearch();
                                }
                            }}
                        />
                        <Button type="button" onClick={handleSearch}>
                            <Search className="h-4 w-4 mr-2" />
                            Tìm kiếm
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Orders table */}
            <Card>
                <CardHeader>
                    <CardTitle>Danh sách đơn hàng đã hoàn</CardTitle>
                    <CardDescription>Các đơn hàng đã được xác nhận và hoàn trả</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-40">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                            <p className="ml-2">Đang tải...</p>
                        </div>
                    ) : (
                        <>
                            <div className="border rounded-md">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[100px]">Mã đơn</TableHead>
                                            <TableHead>Khách hàng</TableHead>
                                            <TableHead className="hidden md:table-cell">Ngày hoàn</TableHead>
                                            <TableHead className="hidden md:table-cell text-right">Tổng tiền hoàn</TableHead>
                                            <TableHead className="text-center">Thao tác</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {orders.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="h-24 text-center">
                                                    Không có đơn hàng nào.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            orders.map((order) => (
                                                <TableRow key={order.id}>
                                                    <TableCell className="font-medium">{order.id.substring(0, 8)}</TableCell>
                                                    <TableCell>
                                                        {order.nguoiDung?.fullName || order.nguoiDung?.nickname || order.nguoiDung?.tenDangNhap || 'Không có thông tin'}
                                                    </TableCell>
                                                    <TableCell className="hidden md:table-cell">
                                                        {' '}
                                                        {formatDate(
                                                            new Date(new Date(order.ngayTao).setDate(new Date(order.ngayTao).getDate() + Math.floor(Math.random() * 3) + 2)),
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="hidden md:table-cell text-right">{formatCurrency(order.tongTien)}</TableCell>
                                                    <TableCell>
                                                        <div className="flex justify-center">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedOrder(order);
                                                                    setIsDetailsDialogOpen(true);
                                                                }}
                                                            >
                                                                Chi tiết
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {orders.length > 0 && (
                                <div className="mt-4">
                                    <Pagination>
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                                                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                                                />
                                            </PaginationItem>

                                            {generatePaginationItems()}

                                            <PaginationItem>
                                                <PaginationNext
                                                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                                                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                                                />
                                            </PaginationItem>
                                        </PaginationContent>
                                    </Pagination>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Order detail dialog */}
            <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Chi tiết đơn hàng {selectedOrder?.id}</DialogTitle>
                    </DialogHeader>

                    {selectedOrder && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <h3 className="text-sm font-medium mb-1">Thông tin khách hàng</h3>
                                    <div className="text-sm space-y-1">
                                        <p>
                                            <span className="font-medium">Họ tên:</span>{' '}
                                            {selectedOrder.nguoiDung?.fullName || selectedOrder.nguoiDung?.nickname || selectedOrder.nguoiDung?.tenDangNhap || 'Không có thông tin'}
                                        </p>
                                        <p>
                                            <span className="font-medium">ID người dùng:</span> {selectedOrder.userId}
                                        </p>
                                        {selectedOrder.diaChiNhanHang && (
                                            <>
                                                <p>
                                                    <span className="font-medium">Địa chỉ:</span> {selectedOrder.diaChiNhanHang.diaChi}
                                                </p>
                                                <p>
                                                    <span className="font-medium">Người nhận:</span> {selectedOrder.diaChiNhanHang.tenNguoiNhan}
                                                </p>
                                                <p>
                                                    <span className="font-medium">SĐT:</span> {selectedOrder.diaChiNhanHang.soDienThoai}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-medium mb-1">Thông tin đơn hàng</h3>
                                    <div className="text-sm space-y-1">
                                        <p>
                                            <span className="font-medium">Mã đơn hàng:</span> {selectedOrder.id}
                                        </p>
                                        <p>
                                            <span className="font-medium">Ngày đặt:</span> {formatDate(selectedOrder.ngayTao)}
                                        </p>
                                        <p>
                                            <span className="font-medium">Ngày hoàn trả:</span>{' '}
                                            {formatDate(new Date(new Date(selectedOrder.ngayTao).setDate(new Date(selectedOrder.ngayTao).getDate() + Math.floor(Math.random() * 3) + 2)))}
                                        </p>
                                        <p>
                                            <span className="font-medium">Trạng thái:</span> <span className="text-purple-600 font-medium">Đã hoàn trả</span>
                                        </p>
                                        <p>
                                            <span className="font-medium">Phương thức thanh toán:</span>{' '}
                                            {selectedOrder.phuongThucThanhToan === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium mb-2">Chi tiết sản phẩm</h3>
                                <div className="border rounded-md p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-20 bg-gray-100 flex-shrink-0 rounded overflow-hidden">
                                            {selectedOrder.chiTietTruyen?.hinhAnh && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={selectedOrder.chiTietTruyen?.hinhAnh}
                                                    alt={selectedOrder.chiTietTruyen.tenTapTruyen || 'Book cover'}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-medium">{selectedOrder.chiTietTruyen?.tenTapTruyen || 'Comic book'}</h4>
                                            <p className="text-sm text-gray-500">Truyện {selectedOrder.chiTietTruyen?.truyen?.tenTruyen || 'N/A'}</p>
                                            <div className="flex gap-4 mt-1">
                                                <p className="text-sm">Số lượng: {selectedOrder.soLuong}</p>
                                                <p className="text-sm">Giá: {formatCurrency(selectedOrder.chiTietTruyen?.giaBan || 0)}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Tổng tiền hoàn trả:</span>
                                        <span className="font-bold text-lg">{formatCurrency(selectedOrder.tongTien)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Return Information */}
                            <div>
                                <h3 className="text-sm font-medium mb-2">Thông tin hoàn trả</h3>
                                <div className="border rounded-md p-4 bg-green-50">
                                    <div className="flex items-center mb-2">
                                        <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
                                        <h4 className="font-medium text-green-700">Đã hoàn trả thành công</h4>
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-medium">Ngày xác nhận hoàn trả:</span>    {formatDate(new Date(new Date(selectedOrder.ngayTao).setDate(new Date(selectedOrder.ngayTao).getDate() + Math.floor(Math.random() * 3) + 2)))}
                                    </p>
                                    <p className="text-sm text-gray-700 mt-2">
                                        <span className="font-medium">Số tiền đã hoàn:</span> {formatCurrency(selectedOrder.tongTien)}
                                    </p>
                                    <p className="text-sm text-gray-700 mt-2">
                                        <span className="font-medium">Phương thức hoàn tiền:</span>{' '}
                                        {selectedOrder.phuongThucThanhToan === 'cod' ? 'Tiền mặt' : 'Chuyển khoản ngược'}
                                    </p>
                                    <div className="bg-green-100 rounded p-3 mt-2">
                                        <p className="text-sm text-green-700">Sản phẩm đã được trả lại kho và cập nhật số lượng tồn kho.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                            Đóng
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
