'use client';

import React, { useEffect, useState } from 'react';
import { Comic } from '@/services/comic.service';
import comicService from '@/services/comic.service';
import categoryService, { Category } from '@/services/category.service';
import { ComicTable } from '@/components/admin/ComicTable';
import { ComicForm } from '@/components/admin/ComicForm';
import { Button } from '@/components/ui/button';
import { PlusIcon } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';

export default function ComicsPage() {
    const [comics, setComics] = useState<Comic[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedComic, setSelectedComic] = useState<Comic | undefined>(undefined);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [comicToDelete, setComicToDelete] = useState<Comic | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');

    // Use debounce hook to delay search API call
    const debouncedSearchKeyword = useDebounce(searchKeyword, 500); // 500ms delay

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Fetch comics with pagination
    const fetchComics = async (page = 1) => {
        try {
            setIsLoading(true);
            const response = await comicService.getPaginatedComics(page);
            setComics(response.data);
            setCurrentPage(response.page);
            setTotalPages(response.totalPages);
            setTotalItems(response.total);
        } catch (error) {
            console.error('Lỗi khi tải danh sách truyện:', error);
            toast.error('Không thể tải danh sách truyện. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await categoryService.getAllCategories();
            setCategories(data);
        } catch (error) {
            console.error('Lỗi khi tải danh mục:', error);
            toast.error('Không thể tải danh mục. Vui lòng thử lại sau.');
        }
    };

    useEffect(() => {
        fetchComics();
        fetchCategories();
    }, []);

    // Handle search when debounced search term changes
    useEffect(() => {
        const performSearch = async () => {
            try {
                setIsLoading(true);
                if (debouncedSearchKeyword.trim()) {
                    const results = await comicService.searchComicsByKeyword(debouncedSearchKeyword);
                    setComics(results);
                    // Reset pagination for search results
                    setCurrentPage(1);
                    setTotalPages(1);
                    setTotalItems(results.length);
                } else {
                    fetchComics(1); // Reset to first page when clearing search
                }
            } catch (error) {
                console.error('Lỗi khi tìm kiếm truyện:', error);
                toast.error('Không thể tìm kiếm truyện. Vui lòng thử lại sau.');
            } finally {
                setIsLoading(false);
            }
        };

        performSearch();
    }, [debouncedSearchKeyword]);

    // Handle page change
    const handlePageChange = (page: number) => {
        fetchComics(page);
    };

    // Handle form submission
    const handleSaveComic = async (comicData: Comic) => {
        setIsLoading(true);
        try {
            if (selectedComic) {
                // Update comic
                await comicService.updateComic(selectedComic.id, comicData);
                toast.success('Truyện đã được cập nhật.');
            } else {
                // Create new comic
                await comicService.createComic(comicData);
                toast.success('Truyện mới đã được tạo.');
            }
            setIsDialogOpen(false);
            fetchComics(currentPage);
        } catch (error) {
            console.error('Lỗi khi lưu truyện:', error);
            toast.error('Không thể lưu truyện. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    // Handle edit comic
    const handleEditComic = (comic: Comic) => {
        setSelectedComic(comic);
        setIsDialogOpen(true);
    };

    // Handle delete comic
    const handleDeleteClick = (comic: Comic) => {
        setComicToDelete(comic);
        setIsDeleteDialogOpen(true);
    };

    // Handle delete confirmation
    const handleDeleteConfirm = async () => {
        if (!comicToDelete) return;

        setIsLoading(true);
        try {
            await comicService.deleteComic(comicToDelete.id);
            toast.success('Truyện đã được xóa.');

            // If we're deleting the last item on the current page, go back one page
            if (comics.length === 1 && currentPage > 1) {
                await fetchComics(currentPage - 1);
            } else {
                await fetchComics(currentPage);
            }
        } catch (error) {
            console.error('Lỗi khi xóa truyện:', error);
            toast.error('Không thể xóa truyện. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
            setIsDeleteDialogOpen(false);
            setComicToDelete(null);
        }
    };

    // Handle view comic details
    const handleViewComic = (comic: Comic) => {
        window.location.href = `/admin/comics/${comic.id}`;
    };

    return (
        <div className="container py-6 space-y-6">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Quản lý Truyện</h1>
                <Button
                    onClick={() => {
                        setSelectedComic(undefined);
                        setIsDialogOpen(true);
                    }}
                >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Thêm truyện
                </Button>
            </div>

            {/* Search bar with debounce - removed search button */}
            <div className="relative w-full max-w-sm">
                <Input placeholder="Tìm kiếm truyện..." value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} className="pl-3" />
                {isLoading && searchKeyword && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    </div>
                )}
            </div>

            {/* Comics table */}
            {isLoading && comics.length === 0 ? (
                <div className="flex justify-center items-center h-40">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <p className="ml-2">Đang tải...</p>
                </div>
            ) : (
                <>
                    <ComicTable
                        comics={comics}
                        onEdit={handleEditComic}
                        onDelete={handleDeleteClick}
                        onView={handleViewComic}
                        pagination={{
                            currentPage,
                            totalPages,
                            onPageChange: handlePageChange,
                        }}
                    />

                    {!searchKeyword && (
                        <div className="text-sm text-muted-foreground text-center">
                            Hiển thị {comics.length} / {totalItems} truyện
                        </div>
                    )}
                </>
            )}

            {/* Comic form dialog */}
            <ComicForm comic={selectedComic} categories={categories} isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} onSave={(data) => handleSaveComic(data as Comic)} isLoading={isLoading} />

            {/* Delete confirmation dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa</DialogTitle>
                        <DialogDescription>Bạn có chắc chắn muốn xóa truyện &ldquo;{comicToDelete?.tenTruyen}&rdquo;? Hành động này không thể hoàn tác.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isLoading}>
                            Hủy
                        </Button>
                        <Button onClick={handleDeleteConfirm} disabled={isLoading} variant="destructive">
                            {isLoading ? 'Đang xử lý...' : 'Xác nhận xóa'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
