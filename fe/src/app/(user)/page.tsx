/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams as useNextSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious, PaginationLink } from '@/components/ui/pagination';
import { Filter, Search, BookOpen, Tags, CircleDollarSign, Users } from 'lucide-react';
import comicService, { ComicDetail } from '@/services/comic.service';
import categoryService, { Category } from '@/services/category.service';

// Client component that uses useSearchParams
function SearchParamsHandler({
    setSearchQuery,
    setSelectedCategory,
    setSelectedAuthor,
    setMinPrice,
    setMaxPrice,
    setPriceRange,
    loadCategories
}: {
    setSearchQuery: (value: string) => void;
    setSelectedCategory: (value: string) => void;
    setSelectedAuthor: (value: string) => void;
    setMinPrice: (value: number | undefined) => void;
    setMaxPrice: (value: number | undefined) => void;
    setPriceRange: React.Dispatch<React.SetStateAction<number[]>>;
    loadCategories: () => void;
}) {
    const searchParams = useNextSearchParams();

    useEffect(() => {
        const query = searchParams.get('search');
        if (query) {
            setSearchQuery(query);
        }

        const categoryId = searchParams.get('category');
        if (categoryId) {
            setSelectedCategory(categoryId);
        }

        const author = searchParams.get('author');
        if (author) {
            setSelectedAuthor(author);
        }

        const min = searchParams.get('minPrice');
        if (min) {
            const minValue = parseInt(min);
            setMinPrice(minValue);
            setPriceRange((prev) => [minValue, prev[1]]);
        }

        const max = searchParams.get('maxPrice');
        if (max) {
            const maxValue = parseInt(max);
            setMaxPrice(maxValue);
            setPriceRange((prev) => [prev[0], maxValue]);
        }


    }, [searchParams, setSearchQuery, setSelectedCategory, setSelectedAuthor, setMinPrice, setMaxPrice, setPriceRange, loadCategories]);

    return null;
}

export default function HomePage() {
    const [comicDetails, setComicDetails] = useState<ComicDetail[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [authors, setAuthors] = useState<string[]>([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [searchQuery, setSearchQuery] = useState('');
    const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
    const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedAuthor, setSelectedAuthor] = useState<string>('');
    const [priceRange, setPriceRange] = useState<number[]>([0, 1000000]);

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        loadComicDetails();
    }, [currentPage, selectedCategory, selectedAuthor, minPrice, maxPrice, searchQuery]);

    const loadCategories = async () => {
        try {
            const categoryData = await categoryService.getAllCategories();
            setCategories(categoryData);
        } catch (err) {
            console.error('Error loading categories:', err);
            setError('Không thể tải danh sách thể loại.');
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const loadComicDetails = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await comicService.searchComicDetails({
                keyword: searchQuery,
                minPrice,
                maxPrice,
                category: selectedCategory,
                author: selectedAuthor,
                page: currentPage,
                limit: 12,
            });

            setComicDetails(result.data);
            setTotalCount(result.total); 
            setTotalPages(result.totalPages);
            
            if (result.data.length > 0) {
                const uniqueAuthors = Array.from(
                    new Set(
                        result.data
                            .filter((item) => item.truyen?.tacGia)
                            .map((item) => item.truyen?.tacGia as string)
                    )
                );
                setAuthors(uniqueAuthors);
            }
        } catch (err) {
            console.error('Error loading comic details:', err);
            setError('Không thể tải dữ liệu truyện.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
    };

    const handlePriceRangeChange = (values: number[]) => {
        setPriceRange(values);
    };

    const applyPriceFilter = () => {
        setMinPrice(priceRange[0]);
        setMaxPrice(priceRange[1]);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setSearchQuery('');
        setMinPrice(undefined);
        setMaxPrice(undefined);
        setSelectedCategory('');
        setSelectedAuthor('');
        setPriceRange([0, 1000000]);
        setCurrentPage(1);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <Suspense fallback={<div>Loading search parameters...</div>}>
                <SearchParamsHandler
                    setSearchQuery={setSearchQuery}
                    setSelectedCategory={setSelectedCategory}
                    setSelectedAuthor={setSelectedAuthor}
                    setMinPrice={setMinPrice}
                    setMaxPrice={setMaxPrice}
                    setPriceRange={setPriceRange}
                    loadCategories={loadCategories}
                />
            </Suspense>
            <section className="mb-8">
                <div className="relative h-64 rounded-lg overflow-hidden flex items-center">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-blue-600 opacity-90"></div>
                    <div className="relative z-10 px-6 md:px-12 text-white">
                        <h1 className="text-3xl md:text-4xl font-bold mb-4">Khám phá thế giới truyện tranh</h1>
                        <p className="text-lg md:text-xl mb-6 max-w-xl">Tìm kiếm và mua sắm hàng ngàn tựa truyện đa dạng thể loại với giá cả hợp lý.</p>
                        <form onSubmit={handleSearch} className="flex w-full max-w-md">
                            <div className="relative flex-1">
                                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                                <Input
                                    type="search"
                                    placeholder="Tìm kiếm tên truyện..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:bg-white/30"
                                />
                            </div>
                            <Button type="submit" className="ml-2 bg-white text-primary hover:bg-white/90">
                                Tìm kiếm
                            </Button>
                        </form>
                    </div>
                </div>
            </section>

            <section className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold">Thể loại nổi bật</h2>
                    <Link href="/categories" className="text-primary hover:underline flex items-center">
                        Xem tất cả <span className="ml-1">→</span>
                    </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {categories.slice(0, 6).map((category) => (
                        <Link
                            key={category.id}
                            href={`/?category=${category.id}`}
                            className="bg-gradient-to-br from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 rounded-lg p-4 text-center transition-colors duration-200"
                        >
                            <div className="flex flex-col items-center">
                                <Tags className="h-8 w-8 mb-2 text-primary" />
                                <span className="font-medium text-sm">{category.tenDanhMuc}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <div className="flex flex-col md:flex-row gap-6">
                <aside className="hidden md:block w-full md:w-64 lg:w-72 space-y-6 self-start sticky top-20">
                    <div className="rounded-lg border bg-card shadow-sm p-4">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold flex items-center">
                                <Filter className="h-4 w-4 mr-2" />
                                Bộ lọc
                            </h2>
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 text-xs">
                                Đặt lại
                            </Button>
                        </div>
                        <div className="mb-6">
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <Tags className="h-4 w-4 mr-1 text-primary" />
                                Thể loại
                            </h3>
                            <Select
                                value={selectedCategory}
                                onValueChange={(value) => {
                                    setSelectedCategory(value);
                                    setCurrentPage(1); // Reset to first page when filter changes
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn thể loại" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả thể loại</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                            {category.tenDanhMuc}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Author Filter */}
                        <div className="mb-6">
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <Users className="h-4 w-4 mr-1 text-primary" />
                                Tác giả
                            </h3>
                            <Select
                                value={selectedAuthor}
                                onValueChange={(value) => {
                                    setSelectedAuthor(value);
                                    setCurrentPage(1); // Reset to first page when filter changes
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn tác giả" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả tác giả</SelectItem>
                                    {authors.map((author) => (
                                        <SelectItem key={author} value={author}>
                                            {author}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Price Range Filter */}
                        <div>
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <CircleDollarSign className="h-4 w-4 mr-1 text-primary" />
                                Khoảng giá
                            </h3>
                            <div className="space-y-3 px-1">
                                <Slider defaultValue={[0, 1000000]} value={priceRange} max={1000000} step={10000} onValueChange={handlePriceRangeChange} />
                                <div className="flex items-center justify-between text-xs">
                                    <span>{formatCurrency(priceRange[0])}</span>
                                    <span>{formatCurrency(priceRange[1])}</span>
                                </div>
                                <Button onClick={applyPriceFilter} variant="outline" size="sm" className="w-full">
                                    Áp dụng
                                </Button>
                            </div>
                        </div>
                    </div>
                </aside>

                <div className="md:hidden flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Truyện tranh</h2>
                    <Button variant="outline" size="sm" className="flex items-center gap-1" onClick={() => setIsFilterOpen(!isFilterOpen)}>
                        <Filter className="h-4 w-4" />
                        <span>Bộ lọc</span>
                    </Button>
                </div>

                {isFilterOpen && (
                    <div className="md:hidden rounded-lg border bg-card shadow-sm p-4 mb-4">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Bộ lọc</h2>
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 text-xs">
                                Đặt lại
                            </Button>
                        </div>

                        <div className="mb-4">
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <Tags className="h-4 w-4 mr-1 text-primary" />
                                Thể loại
                            </h3>
                            <Select
                                value={selectedCategory}
                                onValueChange={(value) => {
                                    setSelectedCategory(value);
                                    setCurrentPage(1); // Reset to first page when filter changes
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn thể loại" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả thể loại</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                            {category.tenDanhMuc}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="mb-4">
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <Users className="h-4 w-4 mr-1 text-primary" />
                                Tác giả
                            </h3>
                            <Select
                                value={selectedAuthor}
                                onValueChange={(value) => {
                                    setSelectedAuthor(value);
                                    setCurrentPage(1); // Reset to first page when filter changes
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn tác giả" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả tác giả</SelectItem>
                                    {authors.map((author) => (
                                        <SelectItem key={author} value={author}>
                                            {author}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="mb-4">
                            <h3 className="text-sm font-medium mb-2 flex items-center">
                                <CircleDollarSign className="h-4 w-4 mr-1 text-primary" />
                                Khoảng giá
                            </h3>
                            <div className="space-y-3 px-1">
                                <Slider defaultValue={[0, 1000000]} value={priceRange} max={1000000} step={10000} onValueChange={handlePriceRangeChange} />
                                <div className="flex items-center justify-between text-xs">
                                    <span>{formatCurrency(priceRange[0])}</span>
                                    <span>{formatCurrency(priceRange[1])}</span>
                                </div>
                                <Button onClick={applyPriceFilter} variant="outline" size="sm" className="w-full">
                                    Áp dụng
                                </Button>
                            </div>
                        </div>

                        <Button className="w-full" onClick={() => setIsFilterOpen(false)}>
                            Đóng
                        </Button>
                    </div>
                )}

                <div className="flex-1">
                    {(selectedCategory || selectedAuthor || minPrice || maxPrice || searchQuery) && (
                        <div className="mb-4 flex flex-wrap gap-2 items-center">
                            <span className="text-sm font-medium">Lọc theo:</span>

                            {searchQuery && (
                                <div className="flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs">
                                    <span>Từ khóa: {searchQuery}</span>
                                    <button
                                        className="ml-1 text-primary"
                                        onClick={() => {
                                            setSearchQuery('');
                                            setCurrentPage(1);
                                        }}
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            {selectedCategory && (
                                <div className="flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs">
                                    <span>Thể loại: {categories.find((c) => c.id === selectedCategory)?.tenDanhMuc}</span>
                                    <button className="ml-1 text-primary" onClick={() => setSelectedCategory('')}>
                                        ×
                                    </button>
                                </div>
                            )}

                            {selectedAuthor && (
                                <div className="flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs">
                                    <span>Tác giả: {selectedAuthor}</span>
                                    <button className="ml-1 text-primary" onClick={() => setSelectedAuthor('')}>
                                        ×
                                    </button>
                                </div>
                            )}

                            {(minPrice || maxPrice) && (
                                <div className="flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs">
                                    <span>
                                        Giá: {minPrice ? formatCurrency(minPrice) : '0đ'} - {maxPrice ? formatCurrency(maxPrice) : 'Không giới hạn'}
                                    </span>
                                    <button
                                        className="ml-1 text-primary"
                                        onClick={() => {
                                            setMinPrice(undefined);
                                            setMaxPrice(undefined);
                                        }}
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            <button className="text-xs text-muted-foreground underline" onClick={resetFilters}>
                                Xóa tất cả
                            </button>
                        </div>
                    )}

                    <div className="mb-4 flex items-center">
                        <BookOpen className="h-5 w-5 mr-2 text-primary" />
                        <h2 className="text-xl font-semibold">{isLoading ? 'Đang tải...' : `${totalCount} kết quả`}</h2>
                    </div>
                    {isLoading && (
                        <div className="flex items-center justify-center h-64">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                            <span className="ml-2">Đang tải dữ liệu...</span>
                        </div>
                    )}

                    {error && !isLoading && (
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <p className="text-red-500 mb-4">{error}</p>
                                <Button onClick={loadComicDetails}>Thử lại</Button>
                            </div>
                        </div>
                    )}

                    {!isLoading && !error && comicDetails.length === 0 && (
                        <div className="flex items-center justify-center h-64 border rounded-lg bg-gray-50">
                            <div className="text-center p-6">
                                <h3 className="text-lg font-medium mb-2">Không tìm thấy kết quả</h3>
                                <p className="text-muted-foreground mb-4">Không có truyện phù hợp với tiêu chí tìm kiếm của bạn.</p>
                                <Button onClick={resetFilters}>Xóa bộ lọc</Button>
                            </div>
                        </div>
                    )}

                    {!isLoading && !error && comicDetails.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {comicDetails.map((comicDetail) => (
                                <Card key={comicDetail.id} className="overflow-hidden group hover:shadow-md transition-shadow duration-300">
                                    <Link href={`/comics/${comicDetail.truyen?.id}/${comicDetail.id}`}>
                                        <div className="h-40 sm:h-48 md:h-56 relative overflow-hidden">
                                            <img
                                                src={comicDetail.hinhAnh}
                                                alt={comicDetail.tenTapTruyen}
                                                className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                                        </div>
                                    </Link>
                                    <CardContent className="pt-4">
                                        <div className="mb-1">
                                            <Link
                                                href={`/?category=${comicDetail.truyen?.maDanhMuc}`}
                                                className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-2 py-1 rounded-full transition-colors"
                                            >
                                                {comicDetail.truyen?.danhMuc?.tenDanhMuc || 'Chưa phân loại'}
                                            </Link>
                                        </div>
                                        <Link href={`/comics/${comicDetail.truyen?.id}/${comicDetail.id}`}>
                                            <h3 className="font-medium line-clamp-1 hover:text-primary transition-colors">
                                                {comicDetail.truyen?.tenTruyen} - {comicDetail.tenTapTruyen}
                                            </h3>
                                        </Link>
                                        <div className="mt-1 flex items-center justify-between">
                                            <Link
                                                href={`/?author=${encodeURIComponent(comicDetail.truyen?.tacGia || '')}`}
                                                className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                            >
                                                {comicDetail.truyen?.tacGia}
                                            </Link>
                                            <p className="font-medium text-primary">{formatCurrency(comicDetail.giaBan)}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {!isLoading && !error && totalPages > 1 && (
                        <div className="mt-8 flex justify-center">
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
                </div>
            </div>
        </div>
    );
}
