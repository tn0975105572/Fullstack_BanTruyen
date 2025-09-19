/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import axiosJWT from '@/utils/axios-intercepter';
import { logIn, logOut } from '@/app/action/account.action';
import Cookies from 'js-cookie';


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
export type User = {
    id: string;
    tenDangNhap: string;
    vaiTro: string;
    nickname?: string;
    fullName?: string;
    ngayTao: Date;
};

export type AuthContextType = {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (tenDangNhap: string, matKhau: string) => Promise<void>;
    register: (tenDangNhap: string, matKhau: string, nickname?: string, fullName?: string) => Promise<void>;
    logout: () => void;
    error: string | null;
    success: boolean | null;
};


const defaultContextValue: AuthContextType = {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    login: async () => {},
    register: async () => {},
    logout: () => {},
    error: null,
    success: null,
};

export const AuthContext = createContext<AuthContextType>(defaultContextValue);

type AuthProviderProps = {
    children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<boolean | null>(null);
    const router = useRouter();

    useEffect(() => {
        const initAuth = async () => {
            setIsLoading(true);

            try {

                const token = Cookies.get('accessToken');

                if(!token) {
                    console.log('No token found, redirecting to login');
                    router.push('/sign-in');
                    return;
                }


                const response = await axiosJWT.get(`/auth/profile`);

                if (response.data.success) {
                    setUser(response.data.data);
                }
            } catch (error) {
                console.error('Authentication error:', error);
            }

            setIsLoading(false);
        };

        initAuth();
    }, [router]);

    const login = async (tenDangNhap: string, matKhau: string) => {
        setIsLoading(true);
        setError(null);
        console.log('Login attempt', { tenDangNhap, API_URL });
        try {
            const response = await logIn(tenDangNhap, matKhau);
            console.log('Login response:', response);
            if (response.data.success) {
                const { user } = response.data;
                setUser(user);
                router.push('/');
            } else {
                setError(response.data.message || 'Login failed');
            }
        } catch (error: any) {
            console.error('Login error details:', error);
            setError(error.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (tenDangNhap: string, matKhau: string, nickname?: string, fullName?: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.post(`${API_URL}/auth/register`, {
                tenDangNhap,
                matKhau,
                nickname,
                fullName,
            });
            if (response.data.success) {
               setSuccess(true);
            } else {
                setError(response.data.message || 'Registration failed');
            }
        } catch (error: any) {
            console.error('Registration error:', error);
            setError(error.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        await logOut();
        setUser(null);

        router.push('/sign-in');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
                success,
                error,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
