import type { Request, Response, NextFunction } from 'express';
import type { WarehouseService } from '../services/WarehouseService';

export class WarehouseController {
    constructor(private readonly warehouseService: WarehouseService) { }

    getAll = (_req: Request, res: Response, next: NextFunction): void => {
        try {
            const warehouses = this.warehouseService.getAll();
            res.json(warehouses.map(w => ({
                warehouseId: w.warehouse_id,
                name: w.name,
                location: w.location,
                items: w.items,
            })));
        } catch (err) { next(err); }
    };

    updateStock = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const warehouseId = req.params.warehouseId as string;
            const { itemName, qty } = req.body;
            if (!itemName || qty === undefined) {
                res.status(400).json({ error: 'itemName and qty are required.' }); return;
            }
            this.warehouseService.updateStockQty(warehouseId, itemName, Number(qty));
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    addStockItem = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const warehouseId = req.params.warehouseId as string;
            const { itemName, qty, unit } = req.body;
            if (!itemName) { res.status(400).json({ error: 'itemName is required.' }); return; }
            this.warehouseService.addStockItem(warehouseId, itemName, Number(qty) || 0, unit ?? 'units');
            res.json({ success: true });
        } catch (err) { next(err); }
    };
}
