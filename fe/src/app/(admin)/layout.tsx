"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import {
  Accordion,
  AccordionItem
} from '@/components/ui/accordion';
import {
  Package,
  Clock,
  CheckCircle,
  RotateCcw,
  LayoutDashboard,
  Users,
  BookOpen,
  Tags,
  Truck
} from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();


  useEffect(() => {
    if (!isLoading && (!user || user.vaiTro !== "ADMIN")) {
      // router.push('/sign-in');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-gradient-to-b from-gray-800 to-gray-950 shadow-xl text-white">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-white flex items-center">
            <BookOpen className="h-6 w-6 mr-2 text-primary" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">Comic Admin</span>
          </h1>
        </div>
        <div className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 font-semibold">
          Quản lý chung
        </div>
        <nav className="mt-2 space-y-1 px-2">
          <SidebarLink href="/admin" exact>
            <LayoutDashboard className="h-5 w-5 mr-2" />
            Tổng quan
          </SidebarLink>
          <SidebarLink href="/admin/users">
            <Users className="h-5 w-5 mr-2" />
            Người dùng
          </SidebarLink>
          <SidebarLink href="/admin/categories">
            <Tags className="h-5 w-5 mr-2" />
            Thể loại truyện
          </SidebarLink>
          <SidebarLink href="/admin/comics">
            <BookOpen className="h-5 w-5 mr-2" />
            Quản lý truyện
          </SidebarLink>
          
          <div className="px-4 py-2 mt-4 text-xs uppercase tracking-wider text-gray-400 font-semibold">
            Quản lý đơn hàng
          </div>
          
          {/* Order management accordion */}
          <div className="relative">
            <Accordion type="single" collapsible defaultValue="">
              <AccordionItem value="orders" trigger={
                <div className="flex items-center px-4 py-3 text-sm text-white rounded-md hover:bg-gray-700 transition-all duration-200">
                  <Package className="h-5 w-5 mr-2" />
                  <span>Đơn hàng</span>
                </div>
              }>
                <div className="pl-6 py-1 space-y-1">
                  <SidebarLink href="/admin/orders/pending">
                    <Clock className="h-4 w-4 mr-2" />
                    Hóa đơn chờ
                  </SidebarLink>
                  <SidebarLink href="/admin/orders/shipping">
                    <Truck className="h-4 w-4 mr-2" />
                    Hóa đơn vận chuyển
                  </SidebarLink>
                  <SidebarLink href="/admin/orders/success">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Hóa đơn thành công
                  </SidebarLink>
                  <SidebarLink href="/admin/orders/back-pending">
                    <Clock className="h-4 w-4 mr-2 text-yellow-500" />
                    Hóa đơn chờ hoàn
                  </SidebarLink>
                  <SidebarLink href="/admin/orders/returned">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Hóa đơn hoàn
                  </SidebarLink>
                </div>
              </AccordionItem>
            </Accordion>
          </div>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="bg-white shadow-lg border-b">
          <div className="flex h-16 items-center justify-between px-6">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-500">
              Dashboard <span className="text-gray-400 font-normal">/ Admin Panel</span>
            </h2>
            <div className="flex items-center space-x-3">
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1.5 border shadow-sm">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/90 to-blue-600 flex items-center justify-center text-white font-medium">
                  {user?.nickname?.charAt(0)?.toUpperCase() || user?.tenDangNhap?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="text-sm font-medium text-gray-700">
                  {user?.nickname || user?.tenDangNhap}
                </div>
              </div>
              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors border shadow-sm"
              >
                <BookOpen className="h-4 w-4" />
                Trang chủ
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <div className="container max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarLink({
  href,
  exact = false,
  children,
}: {
  href: string;
  exact?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center px-4 py-2 text-sm rounded-md transition-all duration-200 ${
        isActive
          ? "bg-primary text-white font-medium shadow-md"
          : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
