'use client';

import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { Category } from '@/services/category.service';
import categoryService from '@/services/category.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CategoryTable } from '@/components/admin/CategoryTable';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { DeleteConfirmationDialog } from '@/components/admin/DeleteConfirmationDialog';
import { useDebounce } from '@/hooks/useDebounce';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Use debounce hook to delay API calls
    const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay

    // Form states
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(undefined);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Fetch categories with pagination
    const fetchCategories = async (page = 1) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await categoryService.getPaginatedCategories(page);
            setCategories(response.data);
            setCurrentPage(response.page);
            setTotalPages(response.totalPages);
            setTotalItems(response.total);
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError('Không thể tải danh sách danh mục. Vui lòng thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchCategories();
    }, []);

    // Handle page change
    const handlePageChange = (page: number) => {
        fetchCategories(page);
    };

    // Perform search when debounced search term changes
    useEffect(() => {
        const performSearch = async () => {
            setIsLoading(true);
            setError(null);
            try {
                if (debouncedSearchTerm.trim() === '') {
                    await fetchCategories(1); // Reset to first page when clearing search
                } else {
                    const data = await categoryService.searchCategories(debouncedSearchTerm);
                    setCategories(data);
                    // Reset pagination for search results
                    setCurrentPage(1);
                    setTotalPages(1);
                    setTotalItems(data.length);
                }
            } catch (err) {
                console.error('Error searching categories:', err);
                setError('Có lỗi xảy ra khi tìm kiếm. Vui lòng thử lại sau.');
            } finally {
                setIsLoading(false);
            }
        };

        performSearch();
    }, [debouncedSearchTerm]);

    // Handle form open for creating new category
    const handleAddNew = () => {
        setSelectedCategory(undefined);
        setIsFormOpen(true);
    };

    // Handle form open for editing category
    const handleEdit = (category: Category) => {
        setSelectedCategory(category);
        setIsFormOpen(true);
    };

    // Handle delete button click
    const handleDeleteClick = (category: Category) => {
        setSelectedCategory(category);
        setIsDeleteDialogOpen(true);
    };

    const handleSaveCategory = async (data: { tenDanhMuc: string; moTa?: string }) => {
        setIsSubmitting(true);
        setError(null);
        try {
            if (selectedCategory) {
                await categoryService.updateCategory(selectedCategory.id, data);
            } else {
                await categoryService.createCategory(data);
            }
            setIsFormOpen(false);
            await fetchCategories(currentPage);
        } catch (err: unknown) {
            console.error('Error saving category:', err);
            const errorMsg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi lưu danh mục. Vui lòng thử lại sau.';
            setError(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle delete confirmation
    const handleDeleteConfirm = async () => {
        if (!selectedCategory) return;

        setIsSubmitting(true);
        setError(null);
        try {
            await categoryService.deleteCategory(selectedCategory.id);
            setIsDeleteDialogOpen(false);

            // If we're deleting the last item on the current page, go back one page
            if (categories.length === 1 && currentPage > 1) {
                await fetchCategories(currentPage - 1);
            } else {
                await fetchCategories(currentPage);
            }
        } catch (err: unknown) {
            console.error('Error deleting category:', err);
            const errorMsg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi xóa danh mục. Vui lòng thử lại sau.';
            setError(errorMsg);
            setIsDeleteDialogOpen(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container py-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Quản lý Danh mục</h1>
                <Button onClick={handleAddNew}>
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm danh mục
                </Button>
            </div>

            {/* Search bar with debounce - removed search button */}
            <div className="relative w-full max-w-sm">
                <Input placeholder="Tìm kiếm danh mục..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-3" />
                {isLoading && searchTerm && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    </div>
                )}
            </div>

            {/* Error message */}
            {error && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Categories table */}
            {isLoading && categories.length === 0 ? (
                <div className="flex justify-center items-center h-40">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <p className="ml-2">Đang tải...</p>
                </div>
            ) : (
                <>
                    <CategoryTable
                        categories={categories}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                        pagination={{
                            currentPage,
                            totalPages,
                            onPageChange: handlePageChange,
                        }}
                    />

                    {!searchTerm && (
                        <div className="text-sm text-muted-foreground text-center">
                            Hiển thị {categories.length} / {totalItems} danh mục
                        </div>
                    )}
                </>
            )}

            <CategoryForm category={selectedCategory} isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={(data) => handleSaveCategory(data as Category)} isLoading={isSubmitting} />
            <DeleteConfirmationDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Xác nhận xóa danh mục"
                description={`Bạn có chắc chắn muốn xóa danh mục "${selectedCategory?.tenDanhMuc}"? Hành động này không thể hoàn tác.`}
                isLoading={isSubmitting}
            />
        </div>
    );
}
