'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ShoppingCart, CreditCard, ChevronLeft, Loader2, AlertCircle, MapPin, ReceiptText } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import orderService, { OrderPayLoad } from '@/services/order.service';
import paymentService from '@/services/payment.service';
import { PaymentMethod } from '@/types/enum';
import { formatCurrency } from '@/utils/formatCurrency';
import { AddressShipping, CartItem } from '@/types';
import { addressService } from '@/services/address.service';
import cartService from '@/services/cart.service';


export default function CheckoutPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
    const [isNewAddressDialogOpen, setIsNewAddressDialogOpen] = useState(false);

    const [savedAddresses, setSavedAddresses] = useState<AddressShipping[]>([]);
    const [addressSelected, setAddressSelected] = useState<AddressShipping | null>(null);
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

    const [formData, setFormData] = useState<OrderPayLoad>({
        maChiTietTruyen: '',
        soLuong: 0,
        maDiaChi: '',
        phuongThucThanhToan: PaymentMethod.COD,
    });

    const [newAddress, setNewAddress] = useState({
        diaChi: '',
        tenNguoiNhan: '',
        soDienThoai: '',
    });

    useEffect(() => {
        loadCartData();
        loadAddresses();
    }, []);

    const loadAddresses = async () => {
        setIsLoadingAddresses(true);
        try {
            const addresses = await addressService.getAddresses();
            setSavedAddresses(addresses);
            if (addresses.length > 0) {
                setAddressSelected(addresses[0]);
                setFormData((prev) => ({
                    ...prev,
                    maDiaChi: addresses[0].id,
                }));
            }
        } catch (err) {
            console.error('Error loading addresses:', err);
            toast.error('Không thể tải địa chỉ. Vui lòng thử lại sau.');
        } finally {
            setIsLoadingAddresses(false);
        }
    };

    const loadCartData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const items = await cartService.getCartItems();
            if (items.data?.length === 0) {
                router.push('/cart');
                return;
            }
            

            setCartItems(items.data || []);
        } catch (err) {
            console.error('Error loading cart:', err);
            setError('Không thể tải giỏ hàng. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleNewAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewAddress((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const saveNewAddress = async () => {
        if (!newAddress.diaChi || !newAddress.tenNguoiNhan || !newAddress.soDienThoai) {
            toast.error('Vui lòng nhập đầy đủ thông tin địa chỉ');
            return;
        }

        try {
            const savedAddress = await addressService.addAddress(newAddress);

            setSavedAddresses((prev) => [...prev, savedAddress]);

            setAddressSelected(savedAddress);
            setIsNewAddressDialogOpen(false);

            toast.success('Thêm địa chỉ mới thành công');
        } catch (error) {
            console.error('Error saving address:', error);
            toast.error('Không thể lưu địa chỉ. Vui lòng thử lại sau.');
        }
    };

    const calculateSubtotal = () => {
        return cartItems.reduce((total, item) => {
            const price = item.chiTietTruyen?.giaBan || 0;
            return total + price * item.soLuong;
        }, 0);
    };


    const handleCreateOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);
        try {
            const validItems = cartItems.filter((item) => item.soLuong > 0);

            if (validItems.length !== cartItems.length) {
                toast.error('Một số sản phẩm có số lượng không hợp lệ');
                return;
            }

            if(!addressSelected) {
                toast.error('Vui lòng chọn địa chỉ giao hàng');
                return;
            }

            if(formData.phuongThucThanhToan === PaymentMethod.TRANSFER) {
                const totalAmount = calculateSubtotal();
                
                const orderData = {
                    items: validItems.map(item => ({
                        maChiTietTruyen: item.maChiTietTruyen,
                        soLuong: item.soLuong
                    })),
                    maDiaChi: addressSelected.id
                };
                sessionStorage.setItem('pendingOrderData', JSON.stringify(orderData));
                sessionStorage.setItem('selectedAddressId', addressSelected.id);
                
                try {
                    const response = await paymentService.createPayment({
                        amount: totalAmount,
                        orderInfo: `Thanh toán đơn hàng truyện tranh: ${validItems.length} sản phẩm`
                    });
                    
                    if (response?.paymentUrl) {
                        window.location.href = response.paymentUrl;
                        return;
                    } else {
                        throw new Error('Không thể tạo đường dẫn thanh toán');
                    }
                } catch (err) {
                    console.error('Error creating payment:', err);
                    toast.error('Không thể kết nối đến cổng thanh toán. Vui lòng thử lại sau.');
                    setIsProcessing(false);
                    return;
                }
            } else {
                await Promise.all(
                    validItems.map((item) =>
                        orderService.createOrder({
                            ...formData,
                            maChiTietTruyen: item.maChiTietTruyen,
                            soLuong: item.soLuong,
                        }),
                    ),
                );
                
                // Clear cart after successful order placement
                await cartService.clearCart();
                
                // Redirect to success page
                toast.success('Đặt hàng thành công!');
                router.push('/orders/pending');
            }

            // Toast success message is moved inside the COD payment block above
        } catch (error) {
            console.error(error);
            toast.error('Đã xảy ra lỗi khi đặt hàng.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2">Đang tải thông tin...</span>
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
                    <Button className="mt-4" onClick={() => router.push('/cart')}>
                        Quay lại giỏ hàng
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
                <Link href="/cart" className="hover:text-primary transition-colors">
                    Giỏ hàng
                </Link>
                <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
                <span className="text-foreground font-medium">Thanh toán</span>
            </div>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold flex items-center">
                    <ReceiptText className="h-8 w-8 mr-3 text-primary" />
                    Thanh toán
                </h1>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1">
                    <div>
                        <div className="bg-white rounded-lg shadow-sm border mb-8">
                            <div className="p-4 border-b bg-gray-50">
                                <h2 className="font-semibold flex items-center">
                                    <MapPin className="h-4 w-4 mr-2 text-primary" />
                                    Địa chỉ giao hàng
                                </h2>
                            </div>
                            <div className="p-6">
                                {addressSelected ? (
                                    <div className="mb-4 p-4 border border-gray-200 rounded-md">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium mb-1">{addressSelected.tenNguoiNhan}</p>
                                                <p className="text-sm text-gray-600">{addressSelected.diaChi}</p>
                                                <p className="text-sm text-gray-600">{addressSelected.soDienThoai}</p>
                                            </div>
                                            <Button variant="outline" size="sm" onClick={() => setIsAddressDialogOpen(true)}>
                                                Thay đổi
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-6 border border-dashed border-gray-300 rounded-md">
                                        <MapPin className="h-10 w-10 text-muted-foreground mb-2" />
                                        <p className="text-muted-foreground mb-4">Chưa có địa chỉ giao hàng</p>
                                        <Button onClick={() => setIsAddressDialogOpen(true)}>Chọn địa chỉ giao hàng</Button>
                                    </div>
                                )}

                                <div className="mt-6 space-y-2">
                                    <Label htmlFor="notes">Ghi chú</Label>
                                    <Textarea
                                        id="notes"
                                        name="notes"
                                        onChange={handleInputChange}
                                        placeholder="Ghi chú về đơn hàng, ví dụ: thời gian hay chỉ dẫn địa điểm giao hàng chi tiết hơn."
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </div>

                        <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Địa chỉ giao hàng</DialogTitle>
                                    <DialogDescription>Chọn địa chỉ giao hàng hoặc thêm địa chỉ mới</DialogDescription>
                                </DialogHeader>

                                <div className="max-h-[300px] overflow-y-auto py-2 space-y-2">
                                    {isLoadingAddresses ? (
                                        <div className="flex justify-center py-4">
                                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                        </div>
                                    ) : savedAddresses.length > 0 ? (
                                        savedAddresses.map((address) => (
                                            <div
                                                key={address.id}
                                                className={`p-3 border rounded-md cursor-pointer hover:border-primary transition-colors ${
                                                    addressSelected?.id === address.id ? 'border-primary bg-primary/5' : 'border-gray-200'
                                                }`}
                                                onClick={() => {
                                                    setAddressSelected(address);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        maDiaChi: address.id,
                                                    }));
                                                    setIsAddressDialogOpen(false);
                                                }}
                                            >
                                                <div className="flex justify-between">
                                                    <p className="font-medium">{address.tenNguoiNhan}</p>
                                                </div>
                                                <p className="text-sm text-gray-600">{address.diaChi}</p>
                                                <p className="text-sm text-gray-600">{address.soDienThoai}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center py-4 text-muted-foreground">Bạn chưa có địa chỉ nào</p>
                                    )}
                                </div>

                                <div className="pt-4 border-t">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => {
                                            setIsAddressDialogOpen(false);
                                            setIsNewAddressDialogOpen(true);
                                        }}
                                    >
                                        + Thêm địa chỉ mới
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>

                        {/* Add New Address Dialog */}
                        <Dialog open={isNewAddressDialogOpen} onOpenChange={setIsNewAddressDialogOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Thêm địa chỉ mới</DialogTitle>
                                    <DialogDescription>Vui lòng nhập thông tin địa chỉ mới</DialogDescription>
                                </DialogHeader>

                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="tenNguoiNhan">
                                            Tên người nhận <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="tenNguoiNhan"
                                            name="tenNguoiNhan"
                                            value={newAddress.tenNguoiNhan}
                                            onChange={handleNewAddressChange}
                                            placeholder="Nhập tên người nhận hàng"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="soDienThoai">
                                            Số điện thoại <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="soDienThoai"
                                            name="soDienThoai"
                                            value={newAddress.soDienThoai}
                                            onChange={handleNewAddressChange}
                                            placeholder="Nhập số điện thoại liên lạc"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="diaChi">
                                            Địa chỉ chi tiết <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="diaChi"
                                            name="diaChi"
                                            value={newAddress.diaChi}
                                            onChange={handleNewAddressChange}
                                            placeholder="Nhập địa chỉ chi tiết (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố)"
                                            required
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsNewAddressDialogOpen(false)}>
                                        Hủy
                                    </Button>
                                    <Button onClick={saveNewAddress} disabled={!newAddress.diaChi || !newAddress.tenNguoiNhan || !newAddress.soDienThoai}>
                                        Lưu địa chỉ
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Payment Methods */}
                        <div className="bg-white rounded-lg shadow-sm border mb-8">
                            <div className="p-4 border-b bg-gray-50">
                                <h2 className="font-semibold flex items-center">
                                    <CreditCard className="h-4 w-4 mr-2 text-primary" />
                                    Phương thức thanh toán
                                </h2>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-center">
                                        <input
                                            type="radio"
                                            id="cod"
                                            name="paymentMethod"
                                            value="cod"
                                            checked={formData.phuongThucThanhToan === PaymentMethod.COD}
                                            onChange={() => setFormData((prev) => ({ ...prev, phuongThucThanhToan: PaymentMethod.COD }))}
                                            className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                                        />
                                        <label htmlFor="cod" className="ml-2 block">
                                            <span className="font-medium">Thanh toán khi nhận hàng (COD)</span>
                                            <span className="block text-sm text-muted-foreground">Thanh toán bằng tiền mặt khi nhận được hàng</span>
                                        </label>
                                    </div>

                                    <div className="flex items-center">
                                        <input
                                            type="radio"
                                            id="transfer"
                                            name="paymentMethod"
                                            value="transfer"
                                            checked={formData.phuongThucThanhToan === PaymentMethod.TRANSFER}
                                            onChange={() => setFormData((prev) => ({ ...prev, phuongThucThanhToan: PaymentMethod.TRANSFER }))}
                                            className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                                        />
                                        <label htmlFor="transfer" className="ml-2 block">
                                            <span className="font-medium">Chuyển khoản ngân hàng</span>
                                            <span className="block text-sm text-muted-foreground">Thực hiện thanh toán vào tài khoản ngân hàng của chúng tôi</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-96">
                    <div className="bg-white rounded-lg shadow-sm border sticky top-20">
                        <div className="p-4 border-b bg-gray-50">
                            <h2 className="font-semibold flex items-center">
                                <ShoppingCart className="h-4 w-4 mr-2 text-primary" />
                                Đơn hàng của bạn
                            </h2>
                        </div>
                        <div className="p-6">
                            {/* Products */}
                            <div className="divide-y mb-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="py-3 flex items-center gap-3">
                                        <div className="w-12 h-16 flex-shrink-0">
                                            <img
                                                src={item.chiTietTruyen?.hinhAnh}
                                                alt={item.chiTietTruyen?.tenTapTruyen || 'Comic cover'}
                                                className="w-full h-full object-cover rounded-md"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{item.chiTietTruyen?.tenTapTruyen}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.soLuong} x {formatCurrency(item.chiTietTruyen?.giaBan || 0)}
                                            </p>
                                        </div>
                                        <div className="text-sm font-medium">{formatCurrency((item.chiTietTruyen?.giaBan || 0) * item.soLuong)}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 text-sm">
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

                            <div>
                                <Button form="checkout-form" className="w-full flex items-center justify-center h-12 text-base" disabled={isProcessing} onClick={handleCreateOrder}>
                                    {isProcessing ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                            Đang xử lý...
                                        </>
                                    ) : (
                                        <>
                                            <CreditCard className="h-5 w-5 mr-2" />
                                            Đặt hàng
                                        </>
                                    )}
                                </Button>
                            </div>

                            <div className="mt-6">
                                <Link href="/cart">
                                    <Button variant="outline" className="w-full flex items-center" disabled={isProcessing}>
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        Quay lại giỏ hàng
                                    </Button>
                                </Link>
                            </div>

                            <div className="mt-4 text-xs text-center text-muted-foreground">
                                <p>Bằng việc đặt hàng, bạn đồng ý với</p>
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
            </div>
        </div>
    );
}
