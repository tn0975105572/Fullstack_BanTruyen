'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { ShoppingCart, BookOpen, Search, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToastContainer } from 'react-toastify';

export default function UserLayout({ children }: { children: React.ReactNode }) {
    const { user, logout, isLoading } = useAuth();
    const pathname = usePathname();
    const [searchQuery, setSearchQuery] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            window.location.href = `/?search=${encodeURIComponent(searchQuery.trim())}`;
        }
    };

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-50 border-b bg-white">
                <div className="flex h-16 items-center justify-between px-4 md:px-6">
                    <div className="flex items-center gap-2">
                        <div className="lg:hidden">
                            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-6 w-6"
                                >
                                    <line x1="4" x2="20" y1="12" y2="12" />
                                    <line x1="4" x2="20" y1="6" y2="6" />
                                    <line x1="4" x2="20" y1="18" y2="18" />
                                </svg>
                            </Button>
                        </div>
                        <Link href="/" className="flex items-center gap-2">
                            <BookOpen className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold">Comic Store</span>
                        </Link>
                    </div>

                    <nav className="hidden lg:flex items-center gap-6">
                        <Link href="/" className={`text-sm font-medium ${pathname === '/' ? 'text-primary' : 'text-gray-500 hover:text-gray-900'}`}>
                            Trang chủ
                        </Link>
                        <Link href="/categories" className={`text-sm font-medium ${pathname.startsWith('/categories') ? 'text-primary' : 'text-gray-500 hover:text-gray-900'}`}>
                            Thể loại
                        </Link>
                        <Link href="#" className={`text-sm font-medium ${pathname.startsWith('/new-releases') ? 'text-primary' : 'text-gray-500 hover:text-gray-900'}`}>
                            Mới phát hành
                        </Link>
                        <Link href="#" className={`text-sm font-medium ${pathname.startsWith('/bestsellers') ? 'text-primary' : 'text-gray-500 hover:text-gray-900'}`}>
                            Bán chạy
                        </Link>
                    </nav>

                    <form onSubmit={handleSearch} className="hidden md:flex relative w-full max-w-sm mx-4 flex-1">
                        <Input type="search" placeholder="Tìm kiếm truyện..." className="pl-10 pr-4" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-7">
                            Tìm
                        </Button>
                    </form>

                    {/* User actions */}
                    <div className="flex items-center gap-4">
                        <Link href="/cart" className="relative">
                            <ShoppingCart className="h-6 w-6 text-gray-500 hover:text-gray-900" />
                            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">+</span>
                        </Link>
                        {isLoading ? (
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                        ) : user ? (
                            <div className="flex items-center gap-2">
                                <Link href="/orders/shipping" className="flex items-center gap-2">
                                    <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center">
                                        <span className="text-sm font-medium">{user.nickname?.charAt(0)?.toUpperCase() || user.tenDangNhap?.charAt(0)?.toUpperCase()}</span>
                                    </div>
                                    <span className="hidden lg:inline text-sm font-medium">{user.nickname || user.tenDangNhap}</span>
                                </Link>
                                <Button variant="ghost" size="icon" onClick={() => logout()}>
                                    <LogOut className="h-5 w-5 text-gray-500 hover:text-gray-900" />
                                </Button>
                            </div>
                        ) : (
                            <Link href="/sign-in">
                                <Button variant="outline" size="sm" className="gap-2">
                                    <LogIn className="h-4 w-4" />
                                    <span>Đăng nhập</span>
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Mobile menu */}
                {isMenuOpen && (
                    <div className="lg:hidden border-t p-4 space-y-4 bg-white">
                        <form onSubmit={handleSearch} className="flex relative w-full mb-4">
                            <Input type="search" placeholder="Tìm kiếm truyện..." className="pl-10 pr-4" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-7">
                                Tìm
                            </Button>
                        </form>
                        <nav className="flex flex-col space-y-2">
                            <Link
                                href="/"
                                className={`p-2 rounded-md ${pathname === '/' ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Trang chủ
                            </Link>
                            <Link
                                href="/categories"
                                className={`p-2 rounded-md ${pathname.startsWith('/categories') ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Thể loại
                            </Link>
                            <Link
                                href="#"
                                className={`p-2 rounded-md ${pathname.startsWith('/new-releases') ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Mới phát hành
                            </Link>
                            <Link
                                href="#"
                                className={`p-2 rounded-md ${pathname.startsWith('/bestsellers') ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Bán chạy
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t bg-gray-50 flex items-center justify-center">
                <div className="container px-4 py-8 md:px-6">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-6 w-6 text-primary" />
                                <span className="text-lg font-bold">Comic Store</span>
                            </div>
                            <p className="mt-2 text-sm text-gray-500">Cửa hàng truyện tranh trực tuyến uy tín, chất lượng với hàng ngàn đầu truyện đa dạng thể loại.</p>
                        </div>
                        <div>
                            <h3 className="text-base font-medium">Liên kết</h3>
                            <ul className="mt-2 space-y-2 text-sm">
                                <li>
                                    <Link href="/about" className="text-gray-500 hover:text-gray-900">
                                        Giới thiệu
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/terms" className="text-gray-500 hover:text-gray-900">
                                        Điều khoản
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/privacy" className="text-gray-500 hover:text-gray-900">
                                        Chính sách bảo mật
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contact" className="text-gray-500 hover:text-gray-900">
                                        Liên hệ
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-base font-medium">Liên hệ</h3>
                            <ul className="mt-2 space-y-2 text-sm">
                                <li className="text-gray-500">Địa chỉ: Trường Đại Học Sư Phạm Kỹ Thuật Hưng Yên</li>
                                <li className="text-gray-500">Email: info@comicstore.com</li>
                                <li className="text-gray-500">Hotline: 1900-1234-56</li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-8 border-t pt-6">
                        <p className="text-center text-xs text-gray-500">© 2025 Comic Store. Tất cả quyền được bảo lưu.</p>
                    </div>
                </div>
            </footer>
            <ToastContainer />  
        </div>
    );
}
