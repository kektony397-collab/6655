
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Speedometer } from './components/Speedometer';
import { StatCard } from './components/StatCard';
import { FuelLogModal } from './components/FuelLogModal';
import { useGeolocation } from './hooks/useGeolocation';
import { useWakeLock } from './hooks/useWakeLock';
import { db } from './services/db';
import type { Trip, PositionData } from './types';
import { haversineDistance } from './utils/geolocation';

// Constants
const AVERAGE_FUEL_EFFICIENCY_KMPL = 45; // Default km per liter

const App: React.FC = () => {
    const [speed, setSpeed] = useState(0);
    const [distance, setDistance] = useState(0);
    const [tripActive, setTripActive] = useState(false);
    const [lastPosition, setLastPosition] = useState<PositionData | null>(null);
    
    const [fuelLevel, setFuelLevel] = useState(10); // Start with a default value
    const [estimatedRange, setEstimatedRange] = useState(0);
    const [fuelEfficiency] = useState(AVERAGE_FUEL_EFFICIENCY_KMPL);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    
    const trips = useLiveQuery(() => db.trips.orderBy('date').reverse().toArray(), []);
    const fuelLogs = useLiveQuery(() => db.fuelLogs.orderBy('date').reverse().toArray(), []);
    
    const { isScreenOn } = useWakeLock(tripActive);

    const handlePositionUpdate = useCallback((position: GeolocationPosition) => {
        const currentSpeed = position.coords.speed ? position.coords.speed * 3.6 : 0; // m/s to km/h
        const newPositionData: PositionData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: position.timestamp,
        };

        if (tripActive && lastPosition) {
            let calculatedSpeed = currentSpeed;
            const distanceDelta = haversineDistance(lastPosition, newPositionData);

            if (currentSpeed === 0 && distanceDelta > 0) {
                 const timeDeltaSeconds = (newPositionData.timestamp - lastPosition.timestamp) / 1000;
                 if (timeDeltaSeconds > 0) {
                    calculatedSpeed = (distanceDelta / timeDeltaSeconds) * 3600;
                 }
            }
            
            setSpeed(calculatedSpeed > 150 ? 150 : calculatedSpeed); // Cap speed at 150
            setDistance(prev => prev + distanceDelta);
            
            const fuelUsed = distanceDelta / fuelEfficiency;
            setFuelLevel(prev => Math.max(0, prev - fuelUsed));

        } else if (!tripActive) {
            setSpeed(currentSpeed > 150 ? 150 : currentSpeed);
        }
        setLastPosition(newPositionData);
    }, [tripActive, lastPosition, fuelEfficiency]);

    const { error: geoError } = useGeolocation(handlePositionUpdate);
    
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    useEffect(() => {
      // Recalculate total fuel level from logs
      const totalFuel = fuelLogs?.reduce((acc, log) => acc + log.liters, 0) || 0;
      const totalDistance = trips?.reduce((acc, trip) => acc + trip.kilometers, 0) || 0;
      const totalFuelConsumed = totalDistance / fuelEfficiency;
      setFuelLevel(Math.max(0, totalFuel - totalFuelConsumed));
    }, [fuelLogs, trips, fuelEfficiency]);

    useEffect(() => {
        setEstimatedRange(fuelLevel * fuelEfficiency);
    }, [fuelLevel, fuelEfficiency]);

    const handleToggleTrip = async () => {
        if (tripActive) {
            // Stopping trip
            const newTrip: Trip = {
                date: new Date(),
                kilometers: parseFloat(distance.toFixed(2)),
                // Other fields can be added later
            };
            await db.trips.add(newTrip);
            setTripActive(false);
        } else {
            // Starting trip
            setDistance(0);
            setLastPosition(null);
            setTripActive(true);
        }
    };
    
    const handleSaveFuelLog = async (liters: number, cost?: number) => {
        await db.fuelLogs.add({ date: new Date(), liters, cost });
        setFuelLevel(prev => prev + liters);
        setIsModalOpen(false);
    };

    const totalDistanceEver = useMemo(() => {
        return trips?.reduce((acc, trip) => acc + trip.kilometers, 0) || 0;
    }, [trips]);

    return (
        <div className="min-h-screen text-gray-800 dark:text-gray-200 font-sans p-4 flex flex-col items-center">
            <div className="w-full max-w-md mx-auto">
                <header className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bike Dashboard</h1>
                    <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700">
                        <i className={darkMode ? 'fas fa-sun' : 'fas fa-moon'}></i>
                    </button>
                </header>
                
                <main>
                    <Speedometer speed={speed} />
                    
                    {geoError && <div className="text-center text-red-500 my-4">{geoError}</div>}
                    {!isScreenOn && tripActive && <div className="text-center text-yellow-500 my-4 animate-pulse">Screen may turn off. Tap screen to keep it on.</div>}

                    <div className="grid grid-cols-2 gap-4 my-6">
                       <StatCard icon="fas fa-route" title="Trip Distance" value={distance.toFixed(2)} unit="km" />
                       <StatCard icon="fas fa-tachometer-alt" title="Total Odometer" value={totalDistanceEver.toFixed(2)} unit="km" />
                       <StatCard icon="fas fa-gas-pump" title="Fuel Level" value={fuelLevel.toFixed(2)} unit="L" />
                       <StatCard icon="fas fa-map-marked-alt" title="Est. Range" value={estimatedRange.toFixed(1)} unit="km" />
                    </div>

                    <div className="flex flex-col space-y-4">
                        <button 
                            onClick={handleToggleTrip}
                            className={`w-full py-4 text-xl font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 ${tripActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                        >
                            {tripActive ? 'Stop Trip' : 'Start Trip'}
                        </button>
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="w-full py-3 text-lg font-semibold rounded-lg shadow-lg bg-blue-500 hover:bg-blue-600 text-white transition-transform transform hover:scale-105"
                        >
                            Add Fuel Log
                        </button>
                    </div>

                    <div className="mt-8">
                        <h2 className="text-xl font-bold mb-2">Trip History</h2>
                        <div className="max-h-40 overflow-y-auto bg-white dark:bg-gray-800 p-2 rounded-lg shadow-inner">
                            {trips && trips.length > 0 ? trips.map(trip => (
                                <div key={trip.id} className="flex justify-between p-2 border-b border-gray-200 dark:border-gray-700">
                                    <span>{trip.date.toLocaleDateString()}</span>
                                    <span className="font-semibold">{trip.kilometers} km</span>
                                </div>
                            )) : <p className="text-center text-gray-500">No trips recorded yet.</p>}
                        </div>
                    </div>
                </main>
            </div>
            
            <footer className="w-full max-w-md mx-auto text-center text-gray-500 dark:text-gray-400 mt-8 py-4">
                <p>Created by Yash K Pathak</p>
            </footer>

            <FuelLogModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveFuelLog}
            />
        </div>
    );
};

export default App;
