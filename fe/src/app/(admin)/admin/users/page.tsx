"use client";

import React, { useEffect, useState } from 'react';
import { User } from '@/services/user.service';
import userService from '@/services/user.service';
import { useAuth } from '@/hooks/use-auth';
import { UserTable } from '@/components/admin/UserTable';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'ADMIN' | 'USER'>('USER');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch users with pagination
  const fetchUsers = async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await userService.getAllUsers(page);
      
      const usersWithStatus = response.data.map(user => ({
        ...user,
        trangThai: (user.id.length % 2 === 0) ? 'ACTIVE' : 'BLOCKED',
      }));
      
      setUsers(usersWithStatus);
      setCurrentPage(response.currentPage);
      setTotalPages(response.totalPages);
      setTotalItems(response.totalCount);
    } catch (error) {
      console.error('Lỗi khi tải danh sách người dùng:', error);
      toast.error('Không thể tải danh sách người dùng. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchUsers(page);
  };

  // Handle search
  const handleSearch = async () => {
    try {
      setIsLoading(true);
      if (searchKeyword.trim()) {
        const results = await userService.searchUsers(searchKeyword);
        
        // Add simulated status to each user
        const usersWithStatus = results.data.map(user => ({
          ...user,
          trangThai: (user.id.length % 2 === 0) ? 'ACTIVE' : 'BLOCKED', 
        }));
        
        setUsers(usersWithStatus);
        setCurrentPage(results.currentPage);
        setTotalPages(results.totalPages);
        setTotalItems(results.totalCount);
      } else {
        fetchUsers(1); // Reset to first page when clearing search
      }
    } catch (error) {
      console.error('Lỗi khi tìm kiếm người dùng:', error);
      toast.error('Không thể tìm kiếm người dùng. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle role dialog open
  const handleOpenRoleDialog = (user: User) => {
    setSelectedUser(user);
    setSelectedRole(user.vaiTro as 'ADMIN' | 'USER');
    setIsRoleDialogOpen(true);
  };

  // Handle status dialog open
  const handleOpenStatusDialog = (user: User) => {
    setSelectedUser(user);
    setIsStatusDialogOpen(true);
  };

  // Handle delete dialog open
  const handleOpenDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  // Handle role update
  const handleRoleUpdate = async () => {
    if (!selectedUser) return;
    
    setIsLoading(true);
    try {
      await userService.updateUserRole(selectedUser.id, selectedRole);
      
      // Update local user list
      setUsers(users.map(user => 
        user.id === selectedUser.id ? { ...user, vaiTro: selectedRole } : user
      ));
      
      toast.success(`Vai trò của "${selectedUser.tenDangNhap}" đã được cập nhật thành ${selectedRole}`);
      setIsRoleDialogOpen(false);
    } catch (error) {
      console.error('Lỗi khi cập nhật vai trò:', error);
      toast.error('Không thể cập nhật vai trò. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle status toggle
  const handleStatusToggle = async () => {
    if (!selectedUser) return;
    
    // Determine action based on current status
    const action = selectedUser.trangThai === 'BLOCKED' ? 'unblock' : 'block';
    
    setIsLoading(true);
    try {
      await userService.toggleUserStatus(selectedUser.id, action as 'block' | 'unblock');
      
      // Update local user list
      setUsers(users.map(user => 
        user.id === selectedUser.id 
          ? { ...user, trangThai: action === 'block' ? 'BLOCKED' : 'ACTIVE' } 
          : user
      ));
      
      const actionText = action === 'block' ? 'khóa' : 'mở khóa';
      toast.success(`Tài khoản "${selectedUser.tenDangNhap}" đã được ${actionText} thành công`);
      setIsStatusDialogOpen(false);
    } catch (error) {
      console.error(`Lỗi khi ${action} tài khoản:`, error);
      toast.error(`Không thể ${action === 'block' ? 'khóa' : 'mở khóa'} tài khoản. Vui lòng thử lại sau.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle user delete
  const handleUserDelete = async () => {
    if (!selectedUser) return;
    
    setIsLoading(true);
    try {
      await userService.deleteUser(selectedUser.id);
      
      // Update local user list
      setUsers(users.filter(user => user.id !== selectedUser.id));
      
      toast.success(`Người dùng "${selectedUser.tenDangNhap}" đã được xóa thành công`);
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Lỗi khi xóa người dùng:', error);
      toast.error('Không thể xóa người dùng. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-6 space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quản lý Người dùng</h1>
      </div>

      {/* Search bar */}
      <div className="flex w-full max-w-sm items-center space-x-2">
        <Input
          placeholder="Tìm kiếm người dùng..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            }
          }}
        />
        <Button type="button" onClick={handleSearch}>
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* Users table */}
      {isLoading && users.length === 0 ? (
        <div className="flex justify-center items-center h-40">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="ml-2">Đang tải...</p>
        </div>
      ) : (
        <>
          <UserTable
            users={users}
            onChangeRole={handleOpenRoleDialog}
            onToggleStatus={handleOpenStatusDialog}
            onDelete={handleOpenDeleteDialog}
            currentUser={currentUser ? {
              ...currentUser,
              ngayTao: String(currentUser.ngayTao),
            } : null}
            pagination={{
              currentPage,
              totalPages,
              onPageChange: handlePageChange
            }}
          />
          
          {!searchKeyword && (
            <div className="text-sm text-muted-foreground text-center">
              Hiển thị {users.length} / {totalItems} người dùng
            </div>
          )}
        </>
      )}

      {/* Role change dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thay đổi vai trò người dùng</DialogTitle>
            <DialogDescription>
              Thay đổi vai trò cho người dùng &quot;{selectedUser?.tenDangNhap}&quot;
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <label htmlFor="role-select" className="text-sm font-medium">
              Chọn vai trò:
            </label>
            <Select
              value={selectedRole}
              onValueChange={(value) => setSelectedRole(value as 'ADMIN' | 'USER')}
            >
              <SelectTrigger id="role-select" className="mt-2">
                <SelectValue placeholder="Chọn vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">USER</SelectItem>
                <SelectItem value="ADMIN">ADMIN</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)} disabled={isLoading}>
              Hủy
            </Button>
            <Button onClick={handleRoleUpdate} disabled={isLoading}>
              {isLoading ? "Đang xử lý..." : "Cập nhật vai trò"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status toggle dialog */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedUser?.trangThai === 'BLOCKED' ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
            </DialogTitle>
            <DialogDescription>
              {selectedUser?.trangThai === 'BLOCKED' 
                ? `Bạn có chắc chắn muốn mở khóa tài khoản "${selectedUser?.tenDangNhap}"?`
                : `Bạn có chắc chắn muốn khóa tài khoản "${selectedUser?.tenDangNhap}"?`
              }
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStatusDialogOpen(false)} disabled={isLoading}>
              Hủy
            </Button>
            <Button 
              onClick={handleStatusToggle}
              disabled={isLoading}
              variant={selectedUser?.trangThai === 'BLOCKED' ? 'default' : 'destructive'}
            >
              {isLoading 
                ? "Đang xử lý..." 
                : (selectedUser?.trangThai === 'BLOCKED' ? "Mở khóa tài khoản" : "Khóa tài khoản")
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa người dùng &quot;{selectedUser?.tenDangNhap}&quot;? 
              Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isLoading}>
              Hủy
            </Button>
            <Button 
              onClick={handleUserDelete}
              disabled={isLoading}
              variant="destructive"
            >
              {isLoading ? "Đang xử lý..." : "Xác nhận xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}