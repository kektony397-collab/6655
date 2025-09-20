
import React, { useState } from 'react';

interface FuelLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (liters: number, cost?: number) => void;
}

export const FuelLogModal: React.FC<FuelLogModalProps> = ({ isOpen, onClose, onSave }) => {
    const [liters, setLiters] = useState('');
    const [cost, setCost] = useState('');

    if (!isOpen) return null;

    const handleSave = () => {
        const litersNum = parseFloat(liters);
        const costNum = cost ? parseFloat(cost) : undefined;
        if (!isNaN(litersNum) && litersNum > 0) {
            onSave(litersNum, costNum);
            setLiters('');
            setCost('');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm mx-4">
                <h2 className="text-2xl font-bold mb-4">Add Fuel Log</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="liters" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Liters Filled</label>
                        <input
                            type="number"
                            id="liters"
                            value={liters}
                            onChange={(e) => setLiters(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="e.g., 5.5"
                        />
                    </div>
                    <div>
                        <label htmlFor="cost" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Total Cost (Optional)</label>
                        <input
                            type="number"
                            id="cost"
                            value={cost}
                            onChange={(e) => setCost(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="e.g., 500"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                        Cancel
                    </button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
};
