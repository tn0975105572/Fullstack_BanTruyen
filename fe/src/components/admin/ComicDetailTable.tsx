'use client';

import React from 'react';
import { ComicDetail } from '@/services/comic.service';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2 } from 'lucide-react';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { formatCurrency } from '@/utils/formatCurrency';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

interface ComicDetailTableProps {
    comicDetails: ComicDetail[];
    onEdit: (comicDetail: ComicDetail) => void;
    onDelete: (comicDetail: ComicDetail) => void;
    pagination?: PaginationProps;
}

export function ComicDetailTable({ comicDetails, onEdit, onDelete, pagination }: ComicDetailTableProps) {
    // Generate pagination items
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
                        <TableHead>Tên tập truyện</TableHead>
                        <TableHead className="hidden md:table-cell">Giá bán</TableHead>
                        <TableHead className="hidden md:table-cell">Số trang</TableHead>
                        <TableHead className="hidden md:table-cell">Tồn kho</TableHead>
                        <TableHead className="hidden md:table-cell">Đã bán</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {comicDetails.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                                Không có tập truyện nào.
                            </TableCell>
                        </TableRow>
                    ) : (
                        comicDetails.map((comicDetail, index) => (
                            <TableRow key={comicDetail.id}>
                                <TableCell className="text-center">{index + 1}</TableCell>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <div className="h-10 w-8 overflow-hidden rounded">
                                            <img
                                                src={comicDetail.hinhAnh}
                                                alt={comicDetail.tenTapTruyen}
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = 'https://placehold.co/60x90?text=No+Image';
                                                }}
                                            />
                                        </div>
                                        <span>{comicDetail.tenTapTruyen}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{formatCurrency(comicDetail.giaBan)}</TableCell>
                                <TableCell className="hidden md:table-cell text-center">{comicDetail.soTrang}</TableCell>
                                <TableCell className="hidden md:table-cell text-center">{comicDetail.soLuongTon}</TableCell>
                                <TableCell className="hidden md:table-cell text-center">{comicDetail.soLuongDaBan}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(comicDetail)}>
                                            <Edit className="h-4 w-4" />
                                            <span className="sr-only">Sửa</span>
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => onDelete(comicDetail)}>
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
