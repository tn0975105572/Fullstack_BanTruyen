'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ChevronLeft,
  Search,
  Tags,
  ShoppingCart,
  BookOpen,
  FilterX,
  ArrowUpDown,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import comicService, { ComicDetail } from '@/services/comic.service';
import categoryService, { Category } from '@/services/category.service';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  
  // Get category ID from URL
  const categoryId = params.categoryId as string;
  
  // States
  const [category, setCategory] = useState<Category | null>(null);
  const [comicDetails, setComicDetails] = useState<ComicDetail[]>([]);
  const [filteredDetails, setFilteredDetails] = useState<ComicDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(15);
  
  // Load category and comics
  useEffect(() => {
    const loadCategoryData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Get category by ID
        const categoryData = await categoryService.getCategoryById(categoryId);
        setCategory(categoryData);
        
        // Get comics by category
        const comicsData = await comicService.searchComicsByCategory(categoryId);
        
        // For each comic, get the first detail to display
        const detailsPromises = comicsData.map(comic =>
          comicService.getComicDetailsByComicId(comic.id, 1, 1)
            .then(result => {
              if (result.data.length > 0) {
                // Add comic info to the detail for easier access
                return { ...result.data[0], truyen: comic };
              }
              return null;
            })
            .catch(err => {
              console.error(`Error fetching details for comic ${comic.id}:`, err);
              return null;
            })
        );
        
        const comicDetailsResults = await Promise.all(detailsPromises);
        const validDetails = comicDetailsResults.filter(detail => detail !== null) as ComicDetail[];
        setComicDetails(validDetails);
        
      } catch (err) {
        console.error('Error loading category data:', err);
        setError('Không thể tải thông tin thể loại. Vui lòng thử lại sau.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadCategoryData();
  }, [categoryId]);
  
  // Filter and sort comics
  useEffect(() => {
    let results = [...comicDetails];
    
    // Apply search filter
    if (searchQuery) {
      results = results.filter(detail => 
        detail.truyen?.tenTruyen.toLowerCase().includes(searchQuery.toLowerCase()) ||
        detail.tenTapTruyen.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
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
      case 'bestseller':
        results = results.sort((a, b) => (b.soLuongDaBan || 0) - (a.soLuongDaBan || 0));
        break;
      default:
        break;
    }
    
    setFilteredDetails(results);
    setTotalPages(Math.ceil(results.length / itemsPerPage));
    setCurrentPage(1); // Reset to first page when filters change
  }, [comicDetails, searchQuery, sortOrder, itemsPerPage]);
  
  // Calculate current items to display based on pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredDetails.slice(indexOfFirstItem, indexOfLastItem);
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };
  
  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The search is already applied via the effect
  };
  
  // Clear filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortOrder('newest');
  };
  
  // If loading
  if (isLoading) {
    return (
      <div className="container mx-auto py-12 px-4">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Đang tải truyện tranh...</span>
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
  
  // If no category found
  if (!category) {
    return (
      <div className="container mx-auto py-12 px-4">
        <div className="flex flex-col items-center justify-center h-64">
          <AlertCircle className="h-12 w-12 text-primary mb-4" />
          <p className="text-lg font-medium">Không tìm thấy thể loại này</p>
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
        <Link href="/categories" className="hover:text-primary transition-colors">
          Thể loại
        </Link>
        <ChevronLeft className="h-4 w-4 mx-2 rotate-180" />
        <span className="text-foreground font-medium">{category.tenDanhMuc}</span>
      </div>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Tags className="h-8 w-8 mr-3 text-primary" />
            Thể loại: {category.tenDanhMuc}
          </h1>
          <p className="text-muted-foreground mt-2">
            {filteredDetails.length} truyện tranh có sẵn
          </p>
        </div>
      </div>
      
      {/* Category Description */}
      {category.moTa && (
        <div className="bg-gray-50 rounded-lg p-4 mb-8">
          <h2 className="text-lg font-medium mb-2">Giới thiệu thể loại</h2>
          <p className="text-muted-foreground">{category.moTa}</p>
        </div>
      )}
      
      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearch} className="w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Tìm kiếm truyện..."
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
                  <SelectItem value="bestseller">Bán chạy nhất</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {(searchQuery || sortOrder !== 'newest') && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters} 
                className="flex items-center text-xs h-9"
              >
                <FilterX className="h-3.5 w-3.5 mr-1" />
                Xóa bộ lọc
              </Button>
            )}
          </div>
        </div>
      </div>
      
      {/* Comics Grid */}
      {filteredDetails.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border rounded-lg bg-gray-50">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">Không tìm thấy truyện nào</p>
          <p className="text-muted-foreground mb-4">Không có truyện phù hợp với tìm kiếm của bạn</p>
          <Button onClick={clearFilters}>Xóa bộ lọc</Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-8">
            {currentItems.map((detail) => (
              <Card key={detail.id} className="overflow-hidden group hover:shadow-md transition-all">
                <Link href={`/comics/${detail.truyen?.id}/${detail.id}`}>
                  <div className="h-48 sm:h-56 relative overflow-hidden">
                    <img
                      src={detail.hinhAnh}
                      alt={detail.truyen?.tenTruyen}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {detail.soLuongTon < 1 && (
                      <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1">
                        Hết hàng
                      </div>
                    )}
                    {detail.soLuongDaBan > 50 && (
                      <div className="absolute top-0 left-0 bg-amber-500 text-white text-xs px-2 py-1">
                        Bán chạy
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium line-clamp-1 group-hover:text-primary transition-colors">
                      {detail.truyen?.tenTruyen}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {detail.tenTapTruyen}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-primary font-medium">
                        {formatCurrency(detail.giaBan)}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        Đã bán: {detail.soLuongDaBan}
                      </span>
                    </div>
                  </CardContent>
                </Link>
                <CardFooter className="p-3 pt-0">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full gap-1 text-xs" 
                    disabled={detail.soLuongTon < 1}
                  >
                    <ShoppingCart className="h-3 w-3" />
                    Thêm vào giỏ
                  </Button>
                </CardFooter>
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
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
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
                        <PaginationLink
                          isActive={currentPage === pageToShow}
                          onClick={() => setCurrentPage(pageToShow)}
                        >
                          {pageToShow}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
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