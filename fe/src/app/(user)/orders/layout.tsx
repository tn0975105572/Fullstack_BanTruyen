'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, Clock, CheckCircle, RotateCcw, ArrowLeftRight } from 'lucide-react';

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const navItems = [
        {
            label: 'Chờ xác nhận',
            href: '/orders/pending',
            icon: <Clock className="h-4 w-4 mr-2" />,
        },
        {
            label: 'Đang giao',
            href: '/orders/shipping',
            icon: <Package className="h-4 w-4 mr-2" />,
        },
        {
            label: 'Đã nhận',
            href: '/orders/success',
            icon: <CheckCircle className="h-4 w-4 mr-2" />,
        },
        {
            label: 'Chờ hoàn',
            href: '/orders/back-pending',
            icon: <ArrowLeftRight className="h-4 w-4 mr-2" />,
        },
        {
            label: 'Đã hoàn',
            href: '/orders/returned',
            icon: <RotateCcw className="h-4 w-4 mr-2" />,
        },
    ];

    return (
        <div className="container mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-8">Quản lý đơn hàng</h1>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Navigation sidebar */}
                <div className="w-full md:w-64 shrink-0">
                    <div className="bg-white rounded-lg border shadow-sm mb-6">
                        <nav className="flex flex-col">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center px-4 py-3 text-sm ${
                                        pathname === item.href ? 'bg-primary/10 text-primary font-medium border-l-4 border-primary' : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {item.icon}
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content area */}
                <div className="flex-1">{children}</div>
            </div>
        </div>
    );
}
