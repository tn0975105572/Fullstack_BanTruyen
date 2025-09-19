/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { ComicDetail } from '@/services/comic.service';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ImageIcon, Loader2 } from 'lucide-react';
import uploadService from '@/services/upload.service';

// Định nghĩa schema validation
const comicDetailSchema = z.object({
    tenTapTruyen: z.string().min(2, 'Tên tập truyện phải có ít nhất 2 ký tự').max(200, 'Tên tập truyện không được vượt quá 200 ký tự'),
    hinhAnh: z.string().min(1, 'Hình ảnh là bắt buộc'),
    giaBan: z.number().min(1000, 'Giá bán phải lớn hơn 1,000 VND'),
    soTrang: z.number().min(1, 'Số trang phải lớn hơn 0'),
    soLuongTon: z.number().min(0, 'Số lượng tồn không được âm'),
    soLuongDaBan: z.number().min(0, 'Số lượng đã bán không được âm'),
    maTruyen: z.string().min(1, 'Mã truyện là bắt buộc'),
});

type ComicDetailFormValues = z.infer<typeof comicDetailSchema>;

interface ComicDetailFormProps {
    comicDetail?: ComicDetail;
    comicId: string;
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: z.infer<typeof comicDetailSchema>) => void;
    isLoading: boolean;
}

export function ComicDetailForm({ comicDetail, comicId, isOpen, onClose, onSave, isLoading }: ComicDetailFormProps) {
    const isEditing = !!comicDetail;
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Initialize the form
    const form = useForm<ComicDetailFormValues>({
        resolver: zodResolver(comicDetailSchema),
        defaultValues: {
            tenTapTruyen: '',
            hinhAnh: '',
            giaBan: 10000, // Default price 10,000 VND
            soTrang: 1,
            soLuongTon: 0,
            soLuongDaBan: 0,
            maTruyen: comicId,
        },
    });

    // Reset form when comicDetail changes
    useEffect(() => {
        if (isOpen && comicDetail) {
            form.reset({
                tenTapTruyen: comicDetail.tenTapTruyen || '',
                hinhAnh: comicDetail.hinhAnh || '',
                giaBan: comicDetail.giaBan || 10000,
                soTrang: comicDetail.soTrang || 1,
                soLuongTon: comicDetail.soLuongTon || 0,
                soLuongDaBan: comicDetail.soLuongDaBan || 0,
                maTruyen: comicId,
            });
            setImagePreview(comicDetail.hinhAnh);
        } else if (isOpen) {
            form.reset({
                tenTapTruyen: '',
                hinhAnh: '',
                giaBan: 10000,
                soTrang: 1,
                soLuongTon: 0,
                soLuongDaBan: 0,
                maTruyen: comicId,
            });
            setImagePreview(null);
        }
    }, [comicDetail, comicId, form, isOpen]);

    // Handle image upload
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setIsUploading(true);
            const imageUrl = await uploadService.uploadImage(file);
            form.setValue('hinhAnh', imageUrl);
            setImagePreview(imageUrl);
            form.trigger('hinhAnh');
        } catch (error) {
            console.error('Error uploading image:', error);
            form.setError('hinhAnh', {
                type: 'manual',
                message: 'Lỗi khi tải lên hình ảnh. Vui lòng thử lại.',
            });
        } finally {
            setIsUploading(false);
        }
    };

    // Handle form submission
    const onSubmit = (data: ComicDetailFormValues) => {
        onSave(data);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Cập nhật tập truyện' : 'Thêm tập truyện mới'}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                            control={form.control}
                            name="tenTapTruyen"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tên tập truyện</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Nhập tên tập truyện" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="hinhAnh"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Hình ảnh</FormLabel>
                                    <FormControl>
                                        <div className="space-y-4">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        {...field}
                                                        placeholder="URL hình ảnh"
                                                        disabled={isUploading}
                                                        onChange={(e) => {
                                                            field.onChange(e);
                                                            setImagePreview(e.target.value);
                                                        }}
                                                    />
                                                    <div className="relative">
                                                        <Input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={handleImageUpload}
                                                            disabled={isUploading}
                                                            className="hidden"
                                                            id="comic-detail-image"
                                                        />
                                                        <label
                                                            htmlFor="comic-detail-image"
                                                            className="inline-flex h-10 items-center justify-center gap-1 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap"
                                                        >
                                                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
                                                            {isUploading ? 'Đang tải...' : 'Tải lên'}
                                                        </label>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-muted-foreground">Nhập URL hình ảnh trực tiếp hoặc tải lên từ máy tính của bạn</p>
                                            </div>
                                            {isUploading && (
                                                <div className="mt-2 flex flex-col items-center justify-center p-4 border border-dashed rounded-md">
                                                    <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                                                    <p className="text-sm text-muted-foreground">Đang tải ảnh lên...</p>
                                                </div>
                                            )}
                                            {imagePreview && !isUploading && (
                                                <div className="mt-2 p-2 border rounded-md">
                                                    <p className="text-xs text-muted-foreground mb-2">Xem trước:</p>
                                                    <div className="flex justify-center">
                                                        <img
                                                            src={imagePreview}
                                                            alt="Preview"
                                                            className="max-h-60 object-contain rounded-md"
                                                            onError={(e) => {
                                                                const target = e.target as HTMLImageElement;
                                                                target.src = 'https://placehold.co/600x800?text=Lỗi+hình+ảnh';
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="giaBan"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Giá bán (VND)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Nhập giá bán" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="soTrang"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Số trang</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Nhập số trang" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="soLuongTon"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Số lượng tồn kho</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Nhập số lượng tồn kho" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="soLuongDaBan"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Số lượng đã bán</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Nhập số lượng đã bán" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>
                                Hủy
                            </Button>
                            <Button type="submit" disabled={isLoading || isUploading}>
                                {isLoading ? 'Đang xử lý...' : isEditing ? 'Cập nhật' : 'Thêm mới'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
