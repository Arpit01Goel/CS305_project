import type { Database } from 'better-sqlite3';
import type { IDriverRepository, DriverRow } from '../interfaces/IDriverRepository';

/**
 * DriverRepository — Single Responsibility: all SQL operations for drivers.
 */
export class DriverRepository implements IDriverRepository {
    constructor(private readonly db: Database) { }

    findAll(): DriverRow[] {
        return this.db.prepare('SELECT * FROM drivers ORDER BY name ASC').all() as DriverRow[];
    }

    findById(id: string): DriverRow | undefined {
        return this.db.prepare('SELECT * FROM drivers WHERE id = ?').get(id) as DriverRow | undefined;
    }

    updateAvailability(driverId: string, available: boolean): void {
        this.db.prepare(
            'UPDATE drivers SET available = ? WHERE id = ?'
        ).run(available ? 1 : 0, driverId);
    }

    updateLocation(driverId: string, lat: number, lng: number): void {
        this.db.prepare(
            'UPDATE drivers SET lat = ?, lng = ? WHERE id = ?'
        ).run(lat, lng, driverId);
    }
}
