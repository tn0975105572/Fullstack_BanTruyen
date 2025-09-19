/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Comic } from '@/services/comic.service';
import { Category } from '@/services/category.service';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ImageIcon, Loader2 } from 'lucide-react';
import uploadService from '@/services/upload.service';

const comicSchema = z.object({
    tenTruyen: z.string().min(2, 'Tên truyện phải có ít nhất 2 ký tự').max(200, 'Tên truyện không được vượt quá 200 ký tự'),
    hinhAnh: z.string().min(1, 'Hình ảnh là bắt buộc'),
    moTa: z.string().max(1000, 'Mô tả không được vượt quá 1000 ký tự').optional().nullable(),
    theLoai: z.string().min(1, 'Thể loại là bắt buộc'),
    soTapHienTai: z.number().min(0, 'Số tập không được âm'),
    tacGia: z.string().min(1, 'Tác giả là bắt buộc'),
    maDanhMuc: z.string().min(1, 'Danh mục là bắt buộc'),
});

interface ComicFormProps {
    comic?: Comic;
    categories: Category[];
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: z.infer<typeof comicSchema>) => Promise<void>;
    isLoading: boolean;
}

export function ComicForm({ comic, categories, isOpen, onClose, onSave, isLoading }: ComicFormProps) {
    const isEditing = !!comic;
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Initialize the form
    const form = useForm<z.infer<typeof comicSchema>>({
        resolver: zodResolver(comicSchema),
        defaultValues: {
            tenTruyen: '',
            hinhAnh: '',
            moTa: '',
            theLoai: '',
            soTapHienTai: 0,
            tacGia: '',
            maDanhMuc: '',
        },
    });

    // Reset form when comic changes
    useEffect(() => {
        if (isOpen && comic) {
            form.reset({
                tenTruyen: comic.tenTruyen || '',
                hinhAnh: comic.hinhAnh || '',
                moTa: comic.moTa || '',
                theLoai: comic.theLoai || '',
                soTapHienTai: comic.soTapHienTai || 0,
                tacGia: comic.tacGia || '',
                maDanhMuc: comic.maDanhMuc || '',
            });
            setImagePreview(comic.hinhAnh);
        } else if (isOpen) {
            form.reset({
                tenTruyen: '',
                hinhAnh: '',
                moTa: '',
                theLoai: '',
                soTapHienTai: 0,
                tacGia: '',
                maDanhMuc: '',
            });
            setImagePreview(null);
        }
    }, [comic, form, isOpen]);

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
    const onSubmit = (data: z.infer<typeof comicSchema>) => {
        onSave(data);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Cập nhật truyện tranh' : 'Thêm truyện tranh mới'}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                            control={form.control}
                            name="tenTruyen"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tên truyện</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Nhập tên truyện" {...field} />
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
                                                            id="comic-image"
                                                        />
                                                        <label
                                                            htmlFor="comic-image"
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
                                name="tacGia"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tác giả</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Nhập tên tác giả" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="theLoai"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Thể loại</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Nhập thể loại" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="maDanhMuc"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Danh mục</FormLabel>
                                        <FormControl>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Chọn danh mục" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={category.id}>
                                                            {category.tenDanhMuc}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="soTapHienTai"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Số tập hiện tại</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Nhập số tập" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="moTa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mô tả</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Nhập mô tả cho truyện tranh (tùy chọn)" rows={6} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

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
