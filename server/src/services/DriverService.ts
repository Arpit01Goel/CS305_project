import type { IDriverRepository, DriverRow } from '../interfaces/IDriverRepository';

/**
 * DriverService — Single Responsibility: business logic for drivers.
 */
export class DriverService {
    constructor(private readonly driverRepo: IDriverRepository) { }

    getAll(): DriverRow[] {
        return this.driverRepo.findAll();
    }

    updateAvailability(driverId: string, available: boolean): void {
        this.driverRepo.updateAvailability(driverId, available);
    }

    updateLocation(driverId: string, lat: number, lng: number): void {
        this.driverRepo.updateLocation(driverId, lat, lng);
    }
}
