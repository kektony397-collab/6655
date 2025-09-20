
export interface Trip {
    id?: number;
    date: Date;
    kilometers: number;
}

export interface FuelLog {
    id?: number;
    date: Date;
    liters: number;
    cost?: number;
}

export interface PositionData {
    latitude: number;
    longitude: number;
    timestamp: number;
}
