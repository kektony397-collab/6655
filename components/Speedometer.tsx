
import React from 'react';

interface SpeedometerProps {
    speed: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({ speed }) => {
    const maxSpeed = 150;
    const speedPercentage = Math.min(speed, maxSpeed) / maxSpeed;
    
    const circumference = 2 * Math.PI * 100; // Radius is 100
    const strokeDashoffset = circumference * (1 - speedPercentage * 0.75); // 0.75 for 270 degree arc

    return (
        <div className="relative w-full max-w-xs mx-auto aspect-square flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full transform -rotate-[225deg]">
                <circle
                    cx="120"
                    cy="120"
                    r="100"
                    strokeWidth="20"
                    fill="none"
                    className="stroke-gray-200 dark:stroke-gray-700"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - 0.75)} // Background arc for 270 degrees
                />
                <circle
                    cx="120"
                    cy="120"
                    r="100"
                    strokeWidth="20"
                    fill="none"
                    className="stroke-blue-500 transition-all duration-300 ease-in-out"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-7xl font-bold text-gray-900 dark:text-white transition-colors">
                    {Math.round(speed)}
                </span>
                <span className="text-2xl font-medium text-gray-500 dark:text-gray-400 transition-colors">
                    km/h
                </span>
            </div>
        </div>
    );
};
