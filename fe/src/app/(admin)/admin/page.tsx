'use client';

import React, { useEffect, useState } from 'react';
import { StatCard } from '@/components/admin/StatCard';
import { RevenueChart } from '@/components/admin/RevenueChart';
import statisticsService, { OverviewStatistics, RevenueData } from '@/services/statistics.service';
import { FolderIcon, BookOpenIcon, ClockIcon, CheckCircleIcon, RotateCcwIcon, UsersIcon, DollarSignIcon } from 'lucide-react';

export default function AdminDashboard() {
    const [overview, setOverview] = useState<OverviewStatistics | null>(null);
    const [revenueData, setRevenueData] = useState<{
        daily: RevenueData[];
        weekly: RevenueData[];
        monthly: RevenueData[];
        yearly: RevenueData[];
    }>({
        daily: [],
        weekly: [],
        monthly: [],
        yearly: [],
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {

                const overviewData = await statisticsService.getOverviewStatistics();
                setOverview(overviewData);

                const revenueStats = await statisticsService.getAllRevenueStatistics();
                setRevenueData(revenueStats);
            } catch (err) {
                console.error('Lỗi khi tải dữ liệu thống kê:', err);
                setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại sau.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center min-h-[70vh]">
                <div className="text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <p className="mt-2 text-sm text-muted-foreground">Đang tải dữ liệu...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-md bg-red-50 p-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">Lỗi</h3>
                        <div className="mt-2 text-sm text-red-700">
                            <p>{error}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Tổng quan</h1>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <StatCard title="Thể loại truyện" value={overview?.totalCategories || 0} icon={<FolderIcon className="h-5 w-5" />} iconColor="bg-blue-100 text-blue-700" />

                <StatCard title="Truyện tranh" value={overview?.totalComics || 0} icon={<BookOpenIcon className="h-5 w-5" />} iconColor="bg-purple-100 text-purple-700" />

                <StatCard title="Đơn hàng chờ" value={overview?.pendingOrders || 0} icon={<ClockIcon className="h-5 w-5" />} iconColor="bg-amber-100 text-amber-700" />

                <StatCard title="Đơn hàng đang vận chuyển" value={overview?.shippingOrders || 0} icon={<CheckCircleIcon className="h-5 w-5" />} iconColor="bg-green-100 text-green-700" />

                <StatCard title="Đơn hàng thành công" value={overview?.successOrders || 0} icon={<CheckCircleIcon className="h-5 w-5" />} iconColor="bg-green-100 text-green-700" />

                <StatCard title="Đơn hàng chờ hoàn" value={overview?.backPendingOrders || 0} icon={<CheckCircleIcon className="h-5 w-5" />} iconColor="bg-green-100 text-green-700" />

                <StatCard title="Đơn hàng đã hoàn trả" value={overview?.returnedOrders || 0} icon={<RotateCcwIcon className="h-5 w-5" />} iconColor="bg-red-100 text-red-700" />

                <StatCard title="Người dùng" value={overview?.totalUsers || 0} icon={<UsersIcon className="h-5 w-5" />} iconColor="bg-indigo-100 text-indigo-700" />

                <StatCard
                    title="Doanh thu tháng này"
                    value={formatCurrency(calculateTotal(revenueData.monthly))}
                    icon={<DollarSignIcon className="h-5 w-5" />}
                    iconColor="bg-emerald-100 text-emerald-700"
                    trendDirection="up"
                    change={12}
                    description="so với tháng trước"
                />

                <StatCard
                    title="Doanh thu năm nay"
                    value={formatCurrency(calculateTotal(revenueData.yearly))}
                    icon={<DollarSignIcon className="h-5 w-5" />}
                    iconColor="bg-cyan-100 text-cyan-700"
                    trendDirection="up"
                    change={8}
                    description="so với năm trước"
                />
            </div>

            {/* Biểu đồ doanh thu */}
            <div className="mt-6">
                <RevenueChart dailyData={revenueData.daily} weeklyData={revenueData.weekly} monthlyData={revenueData.monthly} yearlyData={revenueData.yearly} />
            </div>
        </div>
    );
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(amount);
}

function calculateTotal(data: RevenueData[]) {
    return data.reduce((total, item) => total + item.value, 0);
}
