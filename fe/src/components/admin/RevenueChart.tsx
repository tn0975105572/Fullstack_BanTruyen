'use client';

import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RevenueData } from '@/services/statistics.service';
import { formatCurrency } from '@/utils/formatCurrency';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

interface RevenueChartProps {
    dailyData: RevenueData[];
    weeklyData: RevenueData[];
    monthlyData: RevenueData[];
    yearlyData: RevenueData[];
}

// Base chart options
const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            callbacks: {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                label: function (context: any) {
                    const value = context.raw;
                    return formatCurrency(value);
                },
            },
        },
    },
    scales: {
        y: {
            ticks: {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                callback: function (value: any) {
                    return new Intl.NumberFormat('vi-VN', {
                        notation: 'compact',
                        compactDisplay: 'short',
                    }).format(value);
                },
            },
        },
    },
};


export function RevenueChart({ dailyData, weeklyData, monthlyData, yearlyData }: RevenueChartProps) {
    // Prepare chart data
    const getChartData = (data: RevenueData[], type: 'line' | 'bar') => {
        return {
            labels: data.map((item) => item.label),
            datasets: [
                {
                    data: data.map((item) => item.value),
                    backgroundColor: 'rgba(79, 70, 229, 0.2)',
                    borderColor: 'rgba(79, 70, 229, 1)',
                    borderWidth: type === 'line' ? 2 : 0,
                    pointBackgroundColor: 'rgba(79, 70, 229, 1)',
                    pointRadius: type === 'line' ? 4 : 0,
                    barThickness: 20,
                    borderRadius: type === 'bar' ? 4 : 0,
                },
            ],
        };
    };

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Thống kê doanh thu</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="daily">
                    <TabsList className="w-full">
                        <TabsTrigger value="daily" className="flex-1">
                            Hôm nay
                        </TabsTrigger>
                        <TabsTrigger value="weekly" className="flex-1">
                            Tuần này
                        </TabsTrigger>
                        <TabsTrigger value="monthly" className="flex-1">
                            Tháng này
                        </TabsTrigger>
                        <TabsTrigger value="yearly" className="flex-1">
                            Năm nay
                        </TabsTrigger>
                    </TabsList>

                    {/* Biểu đồ theo ngày (hôm nay) */}
                    <TabsContent value="daily" className="h-[350px]">
                        <div className="w-full h-full relative">
                            <Line options={baseOptions} data={getChartData(dailyData, 'line')} />
                        </div>
                    </TabsContent>

                    {/* Biểu đồ theo tuần (tuần này) */}
                    <TabsContent value="weekly" className="h-[350px]">
                        <div className="w-full h-full relative">
                            <Bar options={baseOptions} data={getChartData(weeklyData, 'bar')} />
                        </div>
                    </TabsContent>

                    {/* Biểu đồ theo tháng (tháng này) */}
                    <TabsContent value="monthly" className="h-[350px]">
                        <div className="w-full h-full relative">
                            <Bar options={baseOptions} data={getChartData(monthlyData, 'bar')} />
                        </div>
                    </TabsContent>

                    {/* Biểu đồ theo năm (năm nay) */}
                    <TabsContent value="yearly" className="h-[350px]">
                        <div className="w-full h-full relative">
                            <Bar options={baseOptions} data={getChartData(yearlyData, 'bar')} />
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
