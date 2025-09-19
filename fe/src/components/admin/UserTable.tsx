"use client";

import React from 'react';
import { User } from '@/services/user.service';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Lock, Trash2, Unlock, UserCog } from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from '@/components/ui/badge';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

interface UserTableProps {
  users: User[];
  onChangeRole: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
  currentUser?: User | null;
  pagination?: PaginationProps;
}

export function UserTable({ 
  users, 
  onChangeRole, 
  onToggleStatus, 
  onDelete,
  currentUser,
  pagination 
}: UserTableProps) {
  // Format date function
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    };
    return new Date(dateString).toLocaleDateString('vi-VN', options);
  };

  // Generate pagination items
  const generatePaginationItems = () => {
    if (!pagination) return null;
    
    const { currentPage, totalPages, onPageChange } = pagination;
    const items = [];
    
    // Always show first page
    items.push(
      <PaginationItem key="first">
        <PaginationLink 
          isActive={currentPage === 1} 
          onClick={() => onPageChange(1)}
        >
          1
        </PaginationLink>
      </PaginationItem>
    );
    
    // Show ellipsis if needed
    if (currentPage > 3) {
      items.push(
        <PaginationItem key="ellipsis-1">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Show pages around current page
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (i === 1 || i === totalPages) continue; // Skip first and last page as they're always shown
      items.push(
        <PaginationItem key={i}>
          <PaginationLink 
            isActive={currentPage === i} 
            onClick={() => onPageChange(i)}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Show ellipsis if needed
    if (currentPage < totalPages - 2) {
      items.push(
        <PaginationItem key="ellipsis-2">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Always show last page if it's not the first page
    if (totalPages > 1) {
      items.push(
        <PaginationItem key="last">
          <PaginationLink 
            isActive={currentPage === totalPages} 
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    return items;
  };

  // Check if the provided user is the current logged-in user
  const isCurrentUser = (user: User): boolean => {
    return !!currentUser && user.id === currentUser.id;
  };

  // Determine user status (simulated - in real app, would come from backend)
  const getUserStatus = (user: User) => {
    return user.trangThai === 'BLOCKED' ? 'BLOCKED' : 'ACTIVE';
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">#</TableHead>
            <TableHead>Tên người dùng</TableHead>
            <TableHead className="hidden md:table-cell">Nickname</TableHead>
            <TableHead className="hidden md:table-cell">Họ tên</TableHead>
            <TableHead className="hidden md:table-cell">Ngày tạo</TableHead>
            <TableHead className="hidden md:table-cell">Vai trò</TableHead>
            <TableHead className="hidden md:table-cell">Trạng thái</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                Không có người dùng nào.
              </TableCell>
            </TableRow>
          ) : (
            users.map((user, index) => (
              <TableRow key={user.id} className={getUserStatus(user) === 'BLOCKED' ? 'bg-muted/40' : ''}>
                <TableCell className="text-center">
                  {pagination ? (pagination.currentPage - 1) * 10 + index + 1 : index + 1}
                </TableCell>
                <TableCell className="font-medium">
                  {user.tenDangNhap}
                  {isCurrentUser(user) && (
                    <Badge className="ml-2" variant="outline">Bạn</Badge>
                  )}
                </TableCell>
                <TableCell className="hidden md:table-cell">{user.nickname || 'N/A'}</TableCell>
                <TableCell className="hidden md:table-cell">{user.fullName || 'N/A'}</TableCell>
                <TableCell className="hidden md:table-cell">{formatDate(user.ngayTao)}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant={user.vaiTro === 'ADMIN' ? 'destructive' : 'secondary'}>
                    {user.vaiTro}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant={getUserStatus(user) === 'ACTIVE' ? 'success' : 'destructive'}>
                    {getUserStatus(user) === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onChangeRole(user)}
                      disabled={isCurrentUser(user)}
                      title={isCurrentUser(user) ? 'Không thể thay đổi vai trò của chính mình' : 'Thay đổi vai trò'}
                    >
                      <UserCog className="h-4 w-4" />
                      <span className="sr-only">Thay đổi vai trò</span>
                    </Button>
                    <Button
                      variant={getUserStatus(user) === 'ACTIVE' ? 'destructive' : 'outline'}
                      size="sm"
                      onClick={() => onToggleStatus(user)}
                      disabled={isCurrentUser(user)}
                      title={isCurrentUser(user) ? 'Không thể khóa tài khoản của chính mình' : (getUserStatus(user) === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản')}
                    >
                      {getUserStatus(user) === 'ACTIVE' ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                      <span className="sr-only">
                        {getUserStatus(user) === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                      </span>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(user)}
                      disabled={isCurrentUser(user) || user._count?.donHang !== undefined && user._count.donHang > 0}
                      title={
                        isCurrentUser(user) 
                          ? 'Không thể xóa tài khoản của chính mình' 
                          : (user._count?.donHang !== undefined && user._count.donHang > 0)
                            ? 'Không thể xóa người dùng đã có đơn hàng'
                            : 'Xóa người dùng'
                      }
                    >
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
                className={pagination.currentPage === 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            
            {generatePaginationItems()}
            
            <PaginationItem>
              <PaginationNext 
                onClick={() => pagination.currentPage < pagination.totalPages && pagination.onPageChange(pagination.currentPage + 1)}
                className={pagination.currentPage === pagination.totalPages ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}