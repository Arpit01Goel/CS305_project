import { Router } from 'express';
import type { WarehouseController } from '../controllers/WarehouseController';

export function createWarehouseRouter(controller: WarehouseController): Router {
    const router = Router();
    router.get('/', controller.getAll);
    router.patch('/:warehouseId/stock', controller.updateStock);
    router.post('/:warehouseId/stock', controller.addStockItem);
    return router;
}
