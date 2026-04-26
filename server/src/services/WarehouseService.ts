import type { IWarehouseRepository, WarehouseRow } from '../interfaces/IWarehouseRepository';

interface WarehouseWithItems extends WarehouseRow {
    items: { name: string; qty: number; unit: string }[];
}

export class WarehouseService {
    constructor(private readonly warehouseRepo: IWarehouseRepository) { }

    getAll(): WarehouseWithItems[] {
        return this.warehouseRepo.findAll().map(w => ({
            ...w,
            items: this.warehouseRepo.findItems(w.warehouse_id).map(i => ({
                name: i.item_name, qty: i.qty, unit: i.unit,
            })),
        }));
    }

    updateStockQty(warehouseId: string, itemName: string, qty: number): void {
        if (qty < 0) throw new Error('Quantity cannot be negative');
        this.warehouseRepo.updateStockQty(warehouseId, itemName, qty);
    }

    addStockItem(warehouseId: string, itemName: string, qty: number, unit: string): void {
        if (!itemName.trim()) throw new Error('Item name is required');
        this.warehouseRepo.addStockItem(warehouseId, itemName.trim(), qty, unit || 'units');
    }
}
