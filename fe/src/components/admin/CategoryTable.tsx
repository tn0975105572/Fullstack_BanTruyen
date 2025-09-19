'use client';

import React from 'react';
import { Category } from '@/services/category.service';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2 } from 'lucide-react';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { formatDate } from '@/utils/formatDate';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

interface CategoryTableProps {
    categories: Category[];
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
    pagination?: PaginationProps;
}

export function CategoryTable({ categories, onEdit, onDelete, pagination }: CategoryTableProps) {
    const generatePaginationItems = () => {
        if (!pagination) return null;

        const { currentPage, totalPages, onPageChange } = pagination;
        const items = [];

        // Always show first page
        items.push(
            <PaginationItem key="first">
                <PaginationLink isActive={currentPage === 1} onClick={() => onPageChange(1)}>
                    1
                </PaginationLink>
            </PaginationItem>,
        );

        // Show ellipsis if needed
        if (currentPage > 3) {
            items.push(
                <PaginationItem key="ellipsis-1">
                    <PaginationEllipsis />
                </PaginationItem>,
            );
        }

        // Show pages around current page
        for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
            if (i === 1 || i === totalPages) continue; // Skip first and last page as they're always shown
            items.push(
                <PaginationItem key={i}>
                    <PaginationLink isActive={currentPage === i} onClick={() => onPageChange(i)}>
                        {i}
                    </PaginationLink>
                </PaginationItem>,
            );
        }

        // Show ellipsis if needed
        if (currentPage < totalPages - 2) {
            items.push(
                <PaginationItem key="ellipsis-2">
                    <PaginationEllipsis />
                </PaginationItem>,
            );
        }

        // Always show last page if it's not the first page
        if (totalPages > 1) {
            items.push(
                <PaginationItem key="last">
                    <PaginationLink isActive={currentPage === totalPages} onClick={() => onPageChange(totalPages)}>
                        {totalPages}
                    </PaginationLink>
                </PaginationItem>,
            );
        }

        return items;
    };

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12 text-center">#</TableHead>
                        <TableHead>Tên danh mục</TableHead>
                        <TableHead className="hidden md:table-cell">Mô tả</TableHead>
                        <TableHead className="hidden md:table-cell">Ngày tạo</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                Không có danh mục nào.
                            </TableCell>
                        </TableRow>
                    ) : (
                        categories.map((category, index) => (
                            <TableRow key={category.id}>
                                <TableCell className="text-center">{pagination ? (pagination.currentPage - 1) * 10 + index + 1 : index + 1}</TableCell>
                                <TableCell className="font-medium">{category.tenDanhMuc}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {category.moTa ? (
                                        category.moTa.length > 100 ? (
                                            `${category.moTa.substring(0, 100)}...`
                                        ) : (
                                            category.moTa
                                        )
                                    ) : (
                                        <span className="text-muted-foreground italic">Không có mô tả</span>
                                    )}
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{formatDate(category.ngayTao)}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(category)}>
                                            <Edit className="h-4 w-4" />
                                            <span className="sr-only">Sửa</span>
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => onDelete(category)}>
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Xóa</span>
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <Pagination className="py-4">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                onClick={() => pagination.currentPage > 1 && pagination.onPageChange(pagination.currentPage - 1)}
                                className={pagination.currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                            />
                        </PaginationItem>

                        {generatePaginationItems()}

                        <PaginationItem>
                            <PaginationNext
                                onClick={() => pagination.currentPage < pagination.totalPages && pagination.onPageChange(pagination.currentPage + 1)}
                                className={pagination.currentPage === pagination.totalPages ? 'pointer-events-none opacity-50' : ''}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            )}
        </div>
    );
}
