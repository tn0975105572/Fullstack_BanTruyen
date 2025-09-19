'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import ComicHeader from '@/components/ComicHeader';
import { toast } from 'react-toastify';

export default function SignUpPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [nickname, setNickname] = useState('');
    const [fullName, setFullName] = useState('');
    const [localError, setLocalError] = useState('');
    const { register, error, isLoading, success } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError('');

        if (password !== confirmPassword) {
            setLocalError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setLocalError('Password must be at least 6 characters long');
            return;
        }

        await register(username, password, nickname, fullName);

        if(success) {
            toast.success('Đăng ký thành công! Chờ vài giây chuyển sang trang đăng nhập')
            setTimeout(() => {
                window.location.href = '/sign-in';
            }, 2000);
        }

        if (error) {
            toast.error(error);
        }
    };

    return (
        <div className="flex flex-col items-center">
            <ComicHeader subtitle="Đăng ký để xem những bộ truyện tranh yêu thích" />
            <form onSubmit={handleSubmit} className="w-full space-y-4">
                <div className="text-2xl font-semibold text-center text-gray-800 mb-6">Tạo tài khoản</div>

                {(error || localError) && <div className="bg-red-50 text-red-500 px-4 py-2 rounded-md text-sm mb-4">{localError || error}</div>}

                <div className="space-y-2">
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                        Tên đăng nhập <span className="text-red-500">*</span>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label htmlFor="nickname" className="block text-sm font-medium text-gray-700">
                            Tên hiển thị
                        </label>
                        <input
                            id="nickname"
                            type="text"
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Tên hiển thị"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                            Tên đầy đủ
                        </label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Tên của bạn"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Mật khẩu <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Nhập mật khẩu"
                        required
                    />
                    <p className="text-xs text-gray-500">Mật khẩu dài hơn 6 kí tự</p>
                </div>

                <div className="space-y-2">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                        Xác nhận mật khẩu <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Xác nhận mật khẩu"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="comic-button w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50"
                >
                    {isLoading ? 'Creating Account...' : 'Đăng ký'}
                </button>

                <div className="comic-halftone text-center mt-4 py-2 rounded-lg">
                    <p className="text-sm text-gray-600">
                        Bạn đã có tài khoản?{' '}
                        <Link href="/sign-in" className="text-purple-600 hover:text-purple-800 font-medium">
                            Đăng nhập
                        </Link>
                    </p>
                </div>
            </form>

            <div className="mt-8 w-full">
                <div className="comic-bubble text-center">
                    <span className="text-sm font-bold text-purple-800">Tham gia phiêu lưu!</span>
                </div>

                <div className="mt-6 flex justify-center space-x-6">
                    <div className="text-xs text-purple-600 border border-purple-200 rounded-full px-3 py-1 bg-purple-50">Manga</div>
                    <div className="text-xs text-blue-600 border border-blue-200 rounded-full px-3 py-1 bg-blue-50">Superheroes</div>
                    <div className="text-xs text-green-600 border border-green-200 rounded-full px-3 py-1 bg-green-50">Graphic Novels</div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-6 text-xs text-center text-gray-500">
                <p>© 2025 Truyện tranh Haven.</p>
            </div>
        </div>
    );
}
