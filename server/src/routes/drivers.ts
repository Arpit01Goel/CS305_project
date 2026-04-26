import { Router } from 'express';
import type { DriverController } from '../controllers/DriverController';

export function createDriverRouter(controller: DriverController): Router {
    const router = Router();
    router.get('/', controller.getAll);
    router.patch('/:driverId/availability', controller.updateAvailability);
    router.patch('/:driverId/location', controller.updateLocation);
    return router;
}
