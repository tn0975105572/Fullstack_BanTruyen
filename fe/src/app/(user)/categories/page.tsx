'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Tags, 
  Search,
  BookOpen,
  Loader2,
  AlertCircle,
  BookType,
} from 'lucide-react';
import categoryService, { Category } from '@/services/category.service';
import comicService from '@/services/comic.service';

export default function CategoriesPage() {
  const router = useRouter();
  
  // States
  const [categoriesWithCount, setcategoriesWithCount] = useState<(Category & { comicCount: number })[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<(Category & { comicCount: number })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const categoriesData = await categoryService.getAllCategories();
        
        // For each category, count how many comics it has
        const categoriesWithComicCount = await Promise.all(
          categoriesData.map(async (category) => {
            try {
              const comics = await comicService.searchComicsByCategory(category.id);
              return { ...category, comicCount: comics.length };
            } catch (err) {
              console.error(`Error counting comics for category ${category.id}:`, err);
              return { ...category, comicCount: 0 };
            }
          })
        );
        
        // Sort by comic count (most popular first)
        categoriesWithComicCount.sort((a, b) => b.comicCount - a.comicCount);
        
        setcategoriesWithCount(categoriesWithComicCount);
        setFilteredCategories(categoriesWithComicCount);
      } catch (err) {
        console.error('Error loading categories:', err);
        setError('Không thể tải danh sách thể loại. Vui lòng thử lại sau.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadCategories();
  }, []);
  
  // Filter categories when search changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredCategories(categoriesWithCount);
      return;
    }
    
    const query = searchQuery.toLowerCase().trim();
    const filtered = categoriesWithCount.filter(
      category => category.tenDanhMuc.toLowerCase().includes(query)
    );
    
    setFilteredCategories(filtered);
  }, [searchQuery, categoriesWithCount]);
  
  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The search is already applied via the effect
  };
  
  // If loading
  if (isLoading) {
    return (
      <div className="container mx-auto py-12 px-4">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Đang tải danh sách thể loại...</span>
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
  
  return (
    <div className="container mx-auto py-12 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Tags className="h-8 w-8 mr-3 text-primary" />
            Thể loại truyện tranh
          </h1>
          <p className="text-muted-foreground mt-2">
            Tìm kiếm và khám phá truyện tranh theo thể loại yêu thích của bạn
          </p>
        </div>
      </div>
      
      {/* Search */}
      <div className="bg-gray-50 rounded-lg p-4 mb-8">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Tìm kiếm thể loại..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit">Tìm kiếm</Button>
        </form>
      </div>
      
      {/* No results */}
      {filteredCategories.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 border rounded-lg bg-gray-50">
          <BookType className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">Không tìm thấy thể loại nào</p>
          <p className="text-muted-foreground mb-4">Không có thể loại phù hợp với tìm kiếm của bạn</p>
          <Button onClick={() => setSearchQuery('')}>Xóa tìm kiếm</Button>
        </div>
      )}
      
      {/* Categories Grid */}
      {filteredCategories.length > 0 && (
        <>
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <BookOpen className="h-5 w-5 mr-2" />
            Tất cả thể loại ({filteredCategories.length})
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
              <Link key={category.id} href={`/categories/${category.id}`}>
                <Card className="hover:shadow-md transition-shadow duration-200 h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="mb-2">
                      <Tags className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{category.tenDanhMuc}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-3 flex-grow mb-4">
                      {category.moTa || 'Không có mô tả cho thể loại này.'}
                    </p>
                    <div className="text-sm flex justify-between items-center pt-2 border-t">
                      <span className="font-medium text-primary">{category.comicCount} truyện</span>
                      <span className="text-xs text-muted-foreground">
                        Xem chi tiết →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
      
      {/* Popular Categories - Only show if there's no search */}
      {!searchQuery && (
        <div className="mt-16">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Tags className="h-5 w-5 mr-2" />
            Thể loại phổ biến
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categoriesWithCount.slice(0, 8).map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.id}`}
                className="flex items-center p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="mr-3 p-2 rounded-full bg-primary/10">
                  <BookType className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{category.tenDanhMuc}</p>
                  <p className="text-xs text-muted-foreground">{category.comicCount} truyện</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}