'use client';

import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Category } from '@/services/category.service';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

// Định nghĩa schema validation
const categorySchema = z.object({
    tenDanhMuc: z.string().min(2, 'Tên danh mục phải có ít nhất 2 ký tự').max(100, 'Tên danh mục không được vượt quá 100 ký tự'),
    moTa: z.string().max(500, 'Mô tả không được vượt quá 500 ký tự').optional().nullable(),
});

interface CategoryFormProps {
    category?: Category;
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: z.infer<typeof categorySchema>) => Promise<void>;
    isLoading: boolean;
}

export function CategoryForm({ category, isOpen, onClose, onSave, isLoading }: CategoryFormProps) {
    const isEditing = !!category;

    // Initialize the form
    const form = useForm<z.infer<typeof categorySchema>>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            tenDanhMuc: '',
            moTa: '',
        },
    });

    // Reset form when category changes
    useEffect(() => {
        if (isOpen) {
            form.reset({
                tenDanhMuc: category?.tenDanhMuc || '',
                moTa: category?.moTa || '',
            });
        }
    }, [category, form, isOpen]);

    // Handle form submission
    const onSubmit = (data: z.infer<typeof categorySchema>) => {
        onSave(data);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                            control={form.control}
                            name="tenDanhMuc"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tên danh mục</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Nhập tên danh mục" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="moTa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mô tả</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Nhập mô tả cho danh mục (tùy chọn)" {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>
                                Hủy
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Đang xử lý...' : isEditing ? 'Cập nhật' : 'Thêm mới'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
