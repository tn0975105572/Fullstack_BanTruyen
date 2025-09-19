'use client';

import React, { useEffect, useState } from 'react';

interface ComicFloatingElementProps {
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    message?: string;
}

export default function ComicFloatingElement({
    position = 'top-right',
    message = 'POW!'
}: ComicFloatingElementProps) {
    const [isVisible, setIsVisible] = useState(false);

    const positionClasses = {
        'top-left': 'top-10 left-10',
        'top-right': 'top-10 right-10',
        'bottom-left': 'bottom-10 left-10',
        'bottom-right': 'bottom-10 right-10'
    };

    useEffect(() => {

        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    // Random rotation
    const randomRotation = Math.floor(Math.random() * 20) - 10;

    const colors = ['bg-yellow-400', 'bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    if (!isVisible) return null;

    return (
        <div
            className={`absolute ${positionClasses[position]} hidden md:block z-10 transition-all duration-500`}
            style={{ transform: `rotate(${randomRotation}deg)` }}
        >
            <div className={`${randomColor} text-center px-4 py-2 rounded-full border-2 border-black shadow-md animate-pulse`}>
                <span className="font-bold text-lg text-black">{message}</span>
            </div>
        </div>
    );
}