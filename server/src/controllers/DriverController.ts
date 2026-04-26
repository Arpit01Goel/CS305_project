import type { Request, Response, NextFunction } from 'express';
import type { DriverService } from '../services/DriverService';

/**
 * DriverController — Single Responsibility: HTTP handling for drivers.
 */
export class DriverController {
    constructor(private readonly driverService: DriverService) { }

    getAll = (_req: Request, res: Response, next: NextFunction): void => {
        try {
            const rows = this.driverService.getAll();
            const drivers = rows.map(r => ({
                id: r.id,
                name: r.name,
                phone: r.phone,
                vehicleNo: r.vehicle_no,
                available: r.available === 1,
                lat: r.lat ?? undefined,
                lng: r.lng ?? undefined,
            }));
            res.json(drivers);
        } catch (err) { next(err); }
    };

    updateAvailability = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const driverId = req.params.driverId as string;
            const { available } = req.body;
            this.driverService.updateAvailability(driverId, Boolean(available));
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    updateLocation = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const driverId = req.params.driverId as string;
            const { lat, lng } = req.body;
            if (lat === undefined || lng === undefined) {
                res.status(400).json({ error: 'lat and lng are required.' });
                return;
            }
            this.driverService.updateLocation(driverId, Number(lat), Number(lng));
            res.json({ success: true });
        } catch (err) { next(err); }
    };
}
