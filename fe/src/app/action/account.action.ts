"use server";
import { cookies } from 'next/headers';

export async function logOut() {
    (await cookies()).delete('accessToken');
    (await cookies()).delete('refreshToken');
}

export async function logIn(username: string, password: string) {
    try {
        const response = await fetch('https://example.com/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        const { accessToken, refreshToken } = await response.json();
        (await cookies()).set('accessToken', accessToken, {
            httpOnly: true,
            maxAge: 60 * 60, // 1 hour
            path: '/',
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
        });
        (await cookies()).set('refreshToken', refreshToken, {
            httpOnly: true,
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
        });
        return response.json();
    } catch (error) {
        console.error('Error logging in:', error);
        return error;
    }
}
