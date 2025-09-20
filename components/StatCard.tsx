
import React from 'react';

interface StatCardProps {
    icon: string;
    title: string;
    value: string;
    unit: string;
}

export const StatCard: React.FC<StatCardProps> = ({ icon, title, value, unit }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col items-start space-y-2 transition-colors">
            <div className="flex items-center space-x-3">
                <i className={`${icon} text-blue-500 text-xl`}></i>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
            </div>
            <div>
                <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
                <span className="ml-1 text-base font-medium text-gray-500 dark:text-gray-400">{unit}</span>
            </div>
        </div>
    );
};
