
import type { PositionData } from '../types';

// Haversine formula to calculate distance between two points
export const haversineDistance = (pos1: PositionData, pos2: PositionData): number => {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = toRad(pos2.latitude - pos1.latitude);
    const dLon = toRad(pos2.longitude - pos1.longitude);
    const lat1 = toRad(pos1.latitude);
    const lat2 = toRad(pos2.latitude);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance; // in km
};

const toRad = (value: number): number => {
    return (value * Math.PI) / 180;
};
