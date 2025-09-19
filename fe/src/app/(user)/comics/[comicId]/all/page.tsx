'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Book, AlertCircle, Loader2, BookOpen, FilterX, ArrowUpDown, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import comicService, { Comic, ComicDetail } from '@/services/comic.service';

export default function AllComicDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const comicId = params.comicId as string;

    const [comic, setComic] = useState<Comic | null>(null);
    const [comicDetails, setComicDetails] = useState<ComicDetail[]>([]);
    const [filteredDetails, setFilteredDetails] = useState<ComicDetail[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState<string>('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [itemsPerPage] = useState(20);

    // Load comic data
    useEffect(() => {
        const loadComicData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                // Get comic by ID
                const comicData = await comicService.getComicById(comicId);
                setComic(comicData);

                // Get all details for this comic
                const allDetailsResult = await comicService.getComicDetailsByComicId(comicId, 1, 100);
                setComicDetails(allDetailsResult.data);
                setTotalPages(Math.ceil(allDetailsResult.data.length / itemsPerPage));
            } catch (err) {
                console.error('Error loading comic data:', err);
                setError('Không thể tải thông tin truyện. Vui lòng thử lại sau.');
            } finally {
                setIsLoading(false);
            }
        };

        loadComicData();
    }, [comicId, itemsPerPage]);

    useEffect(() => {
        let results = [...comicDetails];

        if (searchQuery) {
            results = results.filter((detail) => detail.tenTapTruyen.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        switch (sortOrder) {
            case 'newest':
                results = results.sort((a, b) => new Date(b.truyen?.ngayTao || 0).getTime() - new Date(a.truyen?.ngayTao || 0).getTime());
                break;
            case 'oldest':
                results = results.sort((a, b) => new Date(a.truyen?.ngayTao || 0).getTime() - new Date(b.truyen?.ngayTao || 0).getTime());
                break;
            case 'price-asc':
                results = results.sort((a, b) => a.giaBan - b.giaBan);
                break;
            case 'price-desc':
                results = results.sort((a, b) => b.giaBan - a.giaBan);
                break;
            default:
                break;
        }

        setFilteredDetails(results);
        setTotalPages(Math.ceil(results.length / itemsPerPage));
        setCurrentPage(1);
    }, [comicDetails, searchQuery, sortOrder, itemsPerPage]);

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredDetails.slice(indexOfFirstItem, indexOfLastItem);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSortOrder('newest');
    };

    if (isLoading) {
        return (
            <div className="container mx-auto py-12 px-4">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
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

    // If no comic data found
    if (!comic) {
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
                <Link href={`/comics/${comicId}/${comicDetails[0]?.id || ''}`} className="hover:text-primary transition-colors">
                    {comic.tenTruyen}
                </Link>
                <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
                <span className="text-foreground font-medium">Tất cả tập</span>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center">
                        <BookOpen className="h-8 w-8 mr-3 text-primary" />
                        {comic.tenTruyen} - Tất cả các tập
                    </h1>
                    <p className="text-muted-foreground mt-2">{filteredDetails.length} tập truyện có sẵn</p>
                </div>
                <Button variant="outline" onClick={() => router.back()} className="flex items-center">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Quay lại
                </Button>
            </div>

            {/* Filters */}
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <form onSubmit={handleSearch} className="w-full md:w-auto">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Tìm kiếm tên tập truyện..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 w-full md:w-[300px]"
                            />
                        </div>
                    </form>

                    <div className="flex flex-wrap gap-3 items-center justify-end w-full md:w-auto">
                        <div className="flex items-center gap-2">
                            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                            <Select value={sortOrder} onValueChange={setSortOrder}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Sắp xếp" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">Mới nhất</SelectItem>
                                    <SelectItem value="oldest">Cũ nhất</SelectItem>
                                    <SelectItem value="price-asc">Giá tăng dần</SelectItem>
                                    <SelectItem value="price-desc">Giá giảm dần</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {(searchQuery || sortOrder !== 'newest') && (
                            <Button variant="ghost" size="sm" onClick={clearFilters} className="flex items-center text-xs h-9">
                                <FilterX className="h-3.5 w-3.5 mr-1" />
                                Xóa bộ lọc
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Comic Details Grid */}
            {filteredDetails.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 border rounded-lg bg-gray-50">
                    <Book className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">Không tìm thấy tập truyện nào</p>
                    <p className="text-muted-foreground mb-4">Không có tập truyện phù hợp với tìm kiếm của bạn</p>
                    <Button onClick={clearFilters}>Xóa bộ lọc</Button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-8">
                        {currentItems.map((detail) => (
                            <Card key={detail.id} className="overflow-hidden group hover:shadow-md transition-all">
                                <Link href={`/comics/${comicId}/${detail.id}`}>
                                    <div className="h-40 sm:h-48 relative overflow-hidden">
                                        <img
                                            src={detail.hinhAnh}
                                            alt={detail.tenTapTruyen}
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        {detail.soLuongTon < 1 && <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1">Hết hàng</div>}
                                    </div>
                                    <CardContent className="p-3">
                                        <h3 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">{detail.tenTapTruyen}</h3>
                                        <p className="text-primary font-medium text-sm mt-1">{formatCurrency(detail.giaBan)}</p>
                                        <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
                                            <span>{detail.soTrang} trang</span>
                                            <span>Đã bán: {detail.soLuongDaBan}</span>
                                        </div>
                                    </CardContent>
                                </Link>
                            </Card>
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center mt-8">
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                                        />
                                    </PaginationItem>

                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        // Logic to show current page and pages around it
                                        let pageToShow;
                                        if (totalPages <= 5) {
                                            pageToShow = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageToShow = i + 1;
                                        } else if (currentPage >= totalPages - 2) {
                                            pageToShow = totalPages - 4 + i;
                                        } else {
                                            pageToShow = currentPage - 2 + i;
                                        }

                                        return (
                                            <PaginationItem key={pageToShow}>
                                                <PaginationLink isActive={currentPage === pageToShow} onClick={() => setCurrentPage(pageToShow)}>
                                                    {pageToShow}
                                                </PaginationLink>
                                            </PaginationItem>
                                        );
                                    })}

                                    <PaginationItem>
                                        <PaginationNext
                                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
