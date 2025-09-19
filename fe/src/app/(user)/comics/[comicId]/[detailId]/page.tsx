'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, ShoppingCart, Heart, Share2, BookOpen, BookType, Tag, Users, CircleDollarSign, AlertCircle, Check, Star } from 'lucide-react';
import comicService, { Comic, ComicDetail } from '@/services/comic.service';
import cartService from '@/services/cart.service';
import { toast } from 'react-toastify';
import { formatCurrency } from '@/utils/formatCurrency';

export default function ComicDetailPage() {
    const params = useParams();
    const router = useRouter();

    const comicId = params.comicId as string;
    const detailId = params.detailId as string;
    const [comic, setComic] = useState<Comic | null>(null);
    const [comicDetail, setComicDetail] = useState<ComicDetail | null>(null);
    const [otherDetails, setOtherDetails] = useState<ComicDetail[]>([]);
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [addingToCart, setAddingToCart] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);

    useEffect(() => {
        const loadComicData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const comicData = await comicService.getComicById(comicId);
                setComic(comicData);
                const detailData = await comicService.getComicDetailById(detailId);
                setComicDetail(detailData);
                const allDetailsResult = await comicService.getComicDetailsByComicId(comicId, 1, 100);
                setOtherDetails(allDetailsResult.data.filter((detail) => detail.id !== detailId));
            } catch (err) {
                console.error('Error loading comic data:', err);
                setError('Không thể tải thông tin truyện. Vui lòng thử lại sau.');
            } finally {
                setIsLoading(false);
            }
        };

        loadComicData();
    }, [comicId, detailId]);

    const handleQuantityChange = (value: number) => {
        const maxStock = comicDetail?.soLuongTon || 1;
        const newQuantity = Math.max(1, Math.min(value, maxStock));
        setQuantity(newQuantity);
    };

    const handleAddToCart = async () => {
        if (!comicDetail) return;

        setAddingToCart(true);

        try {
           
            const res = await cartService.addToCart(comicDetail.id, quantity);
            if (res.success) {
                toast.success('Đã thêm vào giỏ hàng');
            }

            await new Promise((resolve) => setTimeout(resolve, 1000));

            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 3000);
        } catch (err) {
            console.error('Error adding to cart:', err);
            setError('Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại sau.');
        } finally {
            setAddingToCart(false);
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex items-center justify-center h-64">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <span className="ml-2">Đang tải thông tin truyện...</span>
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
                    <Button className="mt-4" onClick={() => router.refresh()}>
                        Thử lại
                    </Button>
                </div>
            </div>
        );
    }

    if (!comic || !comicDetail) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex flex-col items-center justify-center h-64">
                    <AlertCircle className="h-12 w-12 text-primary mb-4" />
                    <p className="text-lg font-medium">Không tìm thấy truyện này</p>
                    <Button className="mt-4" onClick={() => router.push('/')}>
                        Quay về trang chủ
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4">
            {/* Breadcrumbs */}
            <div className="text-sm mb-8 flex items-center text-muted-foreground">
                <Link href="/" className="hover:text-primary transition-colors">
                    Trang chủ
                </Link>
                <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
                <Link href={`/categories/${comic.maDanhMuc}`} className="hover:text-primary transition-colors">
                    {comic.danhMuc?.tenDanhMuc || 'Thể loại'}
                </Link>
                <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
                <span className="text-foreground font-medium line-clamp-1">{comic.tenTruyen}</span>
            </div>

            {/* Main Content */}
            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Column - Image */}
                <div className="w-full md:w-2/5">
                    <div className="sticky top-24">
                        <div className="rounded-lg overflow-hidden border shadow-sm">
                            <img src={comicDetail.hinhAnh} alt={`${comic.tenTruyen} - ${comicDetail.tenTapTruyen}`} className="w-full h-auto object-cover aspect-[3/4]" />
                        </div>

                        <div className="mt-4 flex justify-center gap-3">
                            <Button variant="outline" size="sm" className="flex gap-2 items-center">
                                <Heart className="h-4 w-4" />
                                <span>Yêu thích</span>
                            </Button>
                            <Button variant="outline" size="sm" className="flex gap-2 items-center">
                                <Share2 className="h-4 w-4" />
                                <span>Chia sẻ</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Right Column - Details */}
                <div className="flex-1 flex flex-col">
                    <div className="mb-2">
                        <div className="inline-block px-2.5 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">{comic.danhMuc?.tenDanhMuc || 'Chưa phân loại'}</div>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold mb-2">{comic.tenTruyen}</h1>

                    <h2 className="text-xl text-gray-700 mb-4">{comicDetail.tenTapTruyen}</h2>

                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                        <Users className="h-4 w-4" />
                        <span>
                            Tác giả: <span className="font-medium">{comic.tacGia}</span>
                        </span>
                        <span className="mx-2">•</span>
                        <BookType className="h-4 w-4" />
                        <span>
                            Thể loại: <span className="font-medium">{comic.theLoai}</span>
                        </span>
                    </div>

                    <div className="flex items-baseline mb-6">
                        <span className="text-3xl font-bold text-primary mr-3">{formatCurrency(comicDetail.giaBan)}</span>

                        {comicDetail.soLuongTon > 0 ? (
                            <div className="flex items-center bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                                <Check className="h-3 w-3 mr-1" />
                                Còn hàng
                            </div>
                        ) : (
                            <div className="flex items-center bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Hết hàng
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-4 mb-4 text-sm">
                        <div className="flex items-center">
                            <CircleDollarSign className="h-4 w-4 mr-1 text-primary" />
                            <span>Giá: {formatCurrency(comicDetail.giaBan)}</span>
                        </div>
                        <div className="flex items-center">
                            <BookOpen className="h-4 w-4 mr-1 text-primary" />
                            <span>Số trang: {comicDetail.soTrang}</span>
                        </div>
                        <div className="flex items-center">
                            <Tag className="h-4 w-4 mr-1 text-primary" />
                            <span>Còn {comicDetail.soLuongTon} cuốn</span>
                        </div>
                    </div>

                    <Separator className="my-6" />

                    <div className="mb-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center">
                                <span className="mr-3">Số lượng:</span>
                                <div className="flex items-center border rounded-md">
                                    <Button variant="ghost" size="sm" className="h-9 px-3 rounded-none" onClick={() => handleQuantityChange(quantity - 1)} disabled={quantity <= 1}>
                                        −
                                    </Button>
                                    <span className="w-12 text-center">{quantity}</span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-9 px-3 rounded-none"
                                        onClick={() => handleQuantityChange(quantity + 1)}
                                        disabled={quantity >= (comicDetail.soLuongTon || 1)}
                                    >
                                        +
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <Button className="w-full sm:w-auto h-12 px-8 text-base" disabled={addingToCart || comicDetail.soLuongTon < 1} onClick={handleAddToCart}>
                            {addingToCart ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                                    Đang xử lý...
                                </>
                            ) : addedToCart ? (
                                <>
                                    <Check className="h-5 w-5 mr-2" />
                                    Đã thêm vào giỏ
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="h-5 w-5 mr-2" />
                                    Thêm vào giỏ hàng
                                </>
                            )}
                        </Button>

                        {comicDetail.soLuongTon < 1 && <p className="text-sm text-red-500 mt-2">Sản phẩm đã hết hàng</p>}
                        {comicDetail.soLuongTon < 10 && comicDetail.soLuongTon > 0 && <p className="text-sm text-amber-500 mt-2">Số lượng còn ít, hãy nhanh tay mua ngay</p>}
                    </div>

                    <Separator className="my-6" />

                    <Tabs defaultValue="description" className="w-full">
                        <TabsList>
                            <TabsTrigger value="description">Mô tả</TabsTrigger>
                            <TabsTrigger value="details">Thông tin chi tiết</TabsTrigger>
                        </TabsList>
                        <TabsContent value="description" className="pt-4">
                            <div className="prose max-w-none">
                                <p>{comic.moTa || 'Không có mô tả cho truyện này.'}</p>
                            </div>
                        </TabsContent>
                        <TabsContent value="details" className="pt-4">
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-2">
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Tên truyện:</span>
                                        <span>{comic.tenTruyen}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Tập:</span>
                                        <span>{comicDetail.tenTapTruyen}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Tác giả:</span>
                                        <span>{comic.tacGia}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Thể loại:</span>
                                        <span>{comic.theLoai}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Số trang:</span>
                                        <span>{comicDetail.soTrang}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Số lượng đã bán:</span>
                                        <span>{comicDetail.soLuongDaBan}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b">
                                        <span className="font-medium">Ngày xuất bản:</span>
                                        <span>{new Date(comic.ngayTao).toLocaleDateString('vi-VN')}</span>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Other Volumes Section */}
            {otherDetails.length > 0 && (
                <div className="mt-16">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold flex items-center">
                            <BookOpen className="h-6 w-6 mr-2" />
                            Các tập khác
                        </h2>
                        <Link href={`/comics/${comicId}/all`} className="text-primary hover:underline">
                            Xem tất cả
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {otherDetails.slice(0, 10).map((detail) => (
                            <Card key={detail.id} className="overflow-hidden group hover:shadow-md transition-all">
                                <Link href={`/comics/${comicId}/${detail.id}`}>
                                    <div className="h-40 sm:h-48 relative overflow-hidden">
                                        <img
                                            src={detail.hinhAnh}
                                            alt={detail.tenTapTruyen}
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </div>
                                    <CardContent className="p-3">
                                        <h3 className="font-medium text-sm line-clamp-2">{detail.tenTapTruyen}</h3>
                                        <p className="text-primary font-medium text-sm mt-1">{formatCurrency(detail.giaBan)}</p>
                                    </CardContent>
                                </Link>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommendations Section */}
            <div className="mt-16">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center">
                        <Star className="h-6 w-6 mr-2" />
                        Có thể bạn sẽ thích
                    </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {/* This would ideally be real recommendations */}
                    {Array.from({ length: 5 }).map((_, index) => (
                        <Card key={index} className="overflow-hidden group hover:shadow-md transition-all">
                            <Link href="#">
                                <div className="h-40 sm:h-48 relative overflow-hidden bg-gray-100 animate-pulse"></div>
                                <CardContent className="p-3">
                                    <div className="h-5 bg-gray-100 rounded animate-pulse mb-2"></div>
                                    <div className="h-4 w-2/3 bg-gray-100 rounded animate-pulse"></div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
