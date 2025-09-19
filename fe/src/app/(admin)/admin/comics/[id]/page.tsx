"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Comic, ComicDetail } from '@/services/comic.service';
import comicService from '@/services/comic.service';

import { Button } from '@/components/ui/button';
import { PlusIcon, Search, ArrowLeft } from 'lucide-react';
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
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ComicDetailTable } from '@/components/admin/ComicDetailTable';
import { ComicDetailForm } from '@/components/admin/ComicDetailForm';

export default function ComicDetailPage() {
  const { id } = useParams();
  const comicId = Array.isArray(id) ? id[0] : id;
  
  const [comic, setComic] = useState<Comic | null>(null);
  const [comicDetails, setComicDetails] = useState<ComicDetail[]>([]);
  const [selectedComicDetail, setSelectedComicDetail] = useState<ComicDetail | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [comicDetailToDelete, setComicDetailToDelete] = useState<ComicDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch comic
  const fetchComic = async () => {
    if (!comicId) return;
    
    try {
      setIsLoading(true);
      const data = await comicService.getComicById(comicId);
      setComic(data);
    } catch (error) {
      console.error('Lỗi khi tải thông tin truyện:', error);
      toast.error('Không thể tải thông tin truyện. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch comic details with pagination
  const fetchComicDetails = async (page = 1) => {
    if (!comicId) return;
    
    try {
      setIsLoading(true);
      const response = await comicService.getComicDetailsByComicId(comicId, page);
      setComicDetails(response.data);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotalItems(response.total);
    } catch (error) {
      console.error('Lỗi khi tải danh sách chi tiết truyện:', error);
      toast.error('Không thể tải danh sách chi tiết truyện. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (comicId) {
      fetchComic();
      fetchComicDetails();
    }
  }, [comicId]);

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchComicDetails(page);
  };

  // Handle search
  const handleSearch = async () => {
    try {
      setIsLoading(true);
      if (searchKeyword.trim()) {
        const results = await comicService.searchComicDetails({
          keyword: searchKeyword,
          page: 1,
          limit: 10
        });
        // Filter results by comic ID
        const filteredResults = results.data.filter(detail => detail.maTruyen === comicId);
        setComicDetails(filteredResults);
        // Reset pagination for search results
        setCurrentPage(1);
        setTotalPages(1);
        setTotalItems(filteredResults.length);
      } else {
        fetchComicDetails(1); // Reset to first page when clearing search
      }
    } catch (error) {
      console.error('Lỗi khi tìm kiếm chi tiết truyện:', error);
      toast.error('Không thể tìm kiếm chi tiết truyện. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form submission
  const handleSaveComicDetail = async (comicDetailData: {
    tenTapTruyen: string;
    hinhAnh: string;
    giaBan: number;
    soTrang: number;
    soLuongTon: number;
    soLuongDaBan: number;
    maTruyen: string;
  }) => {
    setIsLoading(true);
    try {
      if (selectedComicDetail) {
        // Update comic detail
        await comicService.updateComicDetail(selectedComicDetail.id, comicDetailData);
        toast.success('Chi tiết truyện đã được cập nhật.');
      } else {
        // Create new comic detail
        await comicService.createComicDetail(comicDetailData);
        toast.success('Chi tiết truyện mới đã được tạo.');
      }
      setIsDialogOpen(false);
      fetchComicDetails(currentPage);
    } catch (error) {
      console.error('Lỗi khi lưu chi tiết truyện:', error);
      toast.error('Không thể lưu chi tiết truyện. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle edit comic detail
  const handleEditComicDetail = (comicDetail: ComicDetail) => {
    setSelectedComicDetail(comicDetail);
    setIsDialogOpen(true);
  };

  // Handle delete comic detail
  const handleDeleteClick = (comicDetail: ComicDetail) => {
    setComicDetailToDelete(comicDetail);
    setIsDeleteDialogOpen(true);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!comicDetailToDelete) return;
    
    setIsLoading(true);
    try {
      await comicService.deleteComicDetail(comicDetailToDelete.id);
      toast.success('Chi tiết truyện đã được xóa.');
      
      // If we're deleting the last item on the current page, go back one page
      if (comicDetails.length === 1 && currentPage > 1) {
        await fetchComicDetails(currentPage - 1);
      } else {
        await fetchComicDetails(currentPage);
      }
    } catch (error) {
      console.error('Lỗi khi xóa chi tiết truyện:', error);
      toast.error('Không thể xóa chi tiết truyện. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
      setIsDeleteDialogOpen(false);
      setComicDetailToDelete(null);
    }
  };

  return (
    <div className="container py-6 space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="flex items-center gap-2">
        <Link href="/admin/comics">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Quản lý Chi tiết Truyện</h1>
      </div>

      {/* Comic Info Card */}
      {comic && (
        <Card>
          <CardHeader>
            <CardTitle>Thông tin truyện</CardTitle>
            <CardDescription>Chi tiết truyện tranh đang quản lý</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-shrink-0">
                <img 
                  src={comic.hinhAnh} 
                  alt={comic.tenTruyen}
                  className="w-32 h-40 object-cover rounded-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "https://placehold.co/200x300?text=No+Image";
                  }}
                />
              </div>
              <div className="space-y-2">
                <div>
                  <h3 className="text-xl font-semibold">{comic.tenTruyen}</h3>
                  <p className="text-sm text-muted-foreground">Tác giả: {comic.tacGia}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Thể loại:</span> {comic.theLoai}
                  </div>
                  <div>
                    <span className="font-medium">Danh mục:</span> {comic.danhMuc?.tenDanhMuc || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Số tập hiện tại:</span> {comic.soTapHienTai}
                  </div>
                  <div>
                    <span className="font-medium">Ngày tạo:</span> {new Date(comic.ngayTao).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                {comic.moTa && (
                  <div className="mt-2">
                    <span className="font-medium">Mô tả:</span>
                    <p className="text-sm mt-1 line-clamp-3">{comic.moTa}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Danh sách tập truyện</h2>
        <Button onClick={() => {
          setSelectedComicDetail(undefined);
          setIsDialogOpen(true);
        }}>
          <PlusIcon className="h-4 w-4 mr-2" />
          Thêm tập truyện
        </Button>
      </div>

      {/* Search bar */}
      <div className="flex w-full max-w-sm items-center space-x-2">
        <Input
          placeholder="Tìm kiếm tập truyện..."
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

      {/* Comic details table */}
      {isLoading && comicDetails.length === 0 ? (
        <div className="flex justify-center items-center h-40">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="ml-2">Đang tải...</p>
        </div>
      ) : (
        <>
          <ComicDetailTable
            comicDetails={comicDetails}
            onEdit={handleEditComicDetail}
            onDelete={handleDeleteClick}
            pagination={{
              currentPage,
              totalPages,
              onPageChange: handlePageChange
            }}
          />
          
          {!searchKeyword && (
            <div className="text-sm text-muted-foreground text-center">
              Hiển thị {comicDetails.length} / {totalItems} tập truyện
            </div>
          )}
        </>
      )}

      {/* Comic detail form dialog */}
      <ComicDetailForm
        comicDetail={selectedComicDetail}
        comicId={comicId || ''}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSaveComicDetail}
        isLoading={isLoading}
      />

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa tập truyện &quot;{comicDetailToDelete?.tenTapTruyen}&quot;?
              Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isLoading}>
              Hủy
            </Button>
            <Button 
              onClick={handleDeleteConfirm}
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