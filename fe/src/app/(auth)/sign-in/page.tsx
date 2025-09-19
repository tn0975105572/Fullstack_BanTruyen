'use client';

import React, { useState } from 'react';

import Link from 'next/link';
import ComicHeader from '@/components/ComicHeader';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import config from '@/configs/config';

export default function SignInPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form submitted', { username, password });

        setIsLoading(true);
        setError(null);

        try {
            const API_URL = config.NODE_ENV === 'development' ? config.API_URL_DEV : config.API_URL_PROD;
            console.log('Using API URL:', API_URL);

            const response = await axios.post(`${API_URL}/auth/login`, {
                tenDangNhap: username,
                matKhau: password,
            });

            console.log('Login response:', response.data);

            if (response.data.success) {
                try {
                    const { accessToken, refreshToken,data } = response.data;
                    Cookies.set('accessToken', accessToken, { expires: 1 });
                    Cookies.set('refreshToken', refreshToken, { expires: 365 });
                    if(data.vaiTro === 'ADMIN') {
                        router.push('/admin');
                    } else {
                        router.push('/');
                    }
                } catch (storageError) {
                    console.error('Error saving to localStorage:', storageError);
                    // Still attempt to redirect
                    router.push('/');
                }
            } else {
                setError(response.data.message || 'Login failed');
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Login error:', error);
            setError(error.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center">
            <ComicHeader subtitle="Chào mừng đến với Truyện Tranh Haven" />
            <form onSubmit={handleSubmit} className="w-full space-y-4">
                <div className="text-2xl font-semibold text-center text-gray-800 mb-6">ĐĂNG NHẬP</div>

                {error && <div className="bg-red-50 text-red-500 px-4 py-2 rounded-md text-sm mb-4">{error}</div>}

                <div className="space-y-2">
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                        Tên đăng nhập
                    </label>
                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Tên đăng nhập"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Mật khẩu
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Mật khẩu"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="comic-button w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50"
                >
                    {isLoading ? 'Chờ....' : 'Đăng nhập'}
                </button>

                <div className="comic-halftone text-center mt-4 py-2 rounded-lg">
                    <p className="text-sm text-gray-600">
                        Chưa có tài khoản{' '}
                        <Link href="/sign-up" className="text-purple-600 hover:text-purple-800 font-medium">
                            Đăng kí
                        </Link>
                    </p>
                </div>
            </form>

            {/* Comic Book Design Elements */}
            <div className="mt-10 w-full">
                <div className="comic-divider my-4"></div>
                <div className="comic-action mx-auto text-center">Khám phá nhiều bộ truyện hay hơn</div>
            </div>

            {/* Comic Book Footer */}
            <div className="mt-6 text-xs text-center text-gray-500">
                <p>© 2025 Truyện tranh Haven</p>
            </div>
        </div>
    );
}
