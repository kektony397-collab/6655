import Dexie, { type Table } from 'dexie';
import type { Trip, FuelLog } from '../types';

export class SpeedometerDB extends Dexie {
    trips!: Table<Trip>;
    fuelLogs!: Table<FuelLog>;

    constructor() {
        super('speedometerDB');
        // FIX: Cast `this` to Dexie to resolve a TypeScript error where the `version`
        // method was not being correctly inferred on the subclass.
        (this as Dexie).version(1).stores({
            trips: '++id, date',
            fuelLogs: '++id, date, liters, cost',
        });
    }
}

export const db = new SpeedometerDB();
