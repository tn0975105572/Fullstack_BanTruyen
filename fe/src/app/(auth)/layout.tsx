import React from 'react';
import ComicFloatingElement from '../../components/ComicFloatingElement';
import { ToastContainer } from 'react-toastify';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-indigo-100 to-purple-100">
            <div className="absolute top-0 w-full bg-purple-800 h-10" />
            <ComicFloatingElement position="top-left" message="BOOM!" />
            <ComicFloatingElement position="bottom-right" message="ZAP!" />
            <div className="w-full max-w-md p-8 my-8 bg-white rounded-lg shadow-xl border border-gray-200">{children}</div>
            <div className="absolute bottom-0 w-full bg-purple-800 h-6" />
            <ToastContainer />
        </div>
    );
}
