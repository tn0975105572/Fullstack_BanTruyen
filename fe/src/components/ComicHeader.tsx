import React from 'react';

interface ComicHeaderProps {
    title?: string;
    subtitle?: string;
}

export default function ComicHeader({
    title = "Comic Haven",
    subtitle = "Your Comic Book Store"
}: ComicHeaderProps) {
    return (
        <div className="w-full text-center mb-8">
            <div className="relative">
                <h1 className="comic-title text-4xl font-extrabold text-center tracking-wide">
                    {title}
                </h1>
                <div className="absolute top-1 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full">
                    <h1 className="text-4xl font-extrabold text-transparent opacity-20 tracking-wide"
                        style={{ WebkitTextStroke: '1px rgba(0,0,0,0.2)' }}>
                        {title}
                    </h1>
                </div>
            </div>

            <div className="relative mt-2 mb-4">
                <div className="h-8 bg-yellow-400 transform -rotate-1 flex items-center justify-center">
                    <p className="text-purple-900 font-bold text-sm transform rotate-1">{subtitle}</p>
                </div>
                <div className="absolute -right-1 -top-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center transform rotate-12">
                    <span className="text-white text-xs font-bold">!</span>
                </div>
            </div>

            <div className="flex justify-center space-x-2 mt-2">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="comic-star"></div>
                ))}
            </div>
        </div>
    );
}