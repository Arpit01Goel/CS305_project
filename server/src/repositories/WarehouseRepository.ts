import type { Database } from 'better-sqlite3';
import type { IWarehouseRepository, WarehouseRow, WarehouseItemRow } from '../interfaces/IWarehouseRepository';

export class WarehouseRepository implements IWarehouseRepository {
    constructor(private readonly db: Database) { }

    findAll(): WarehouseRow[] {
        return this.db.prepare('SELECT * FROM warehouses ORDER BY name ASC').all() as WarehouseRow[];
    }

    findItems(warehouseId: string): WarehouseItemRow[] {
        return this.db.prepare(
            'SELECT id, item_name, qty, unit FROM warehouse_items WHERE warehouse_id = ?'
        ).all(warehouseId) as WarehouseItemRow[];
    }

    updateStockQty(warehouseId: string, itemName: string, qty: number): void {
        this.db.prepare(
            'UPDATE warehouse_items SET qty = ? WHERE warehouse_id = ? AND item_name = ?'
        ).run(qty, warehouseId, itemName);
    }

    addStockItem(warehouseId: string, itemName: string, qty: number, unit: string): void {
        this.db.prepare(
            'INSERT INTO warehouse_items (warehouse_id, item_name, qty, unit) VALUES (?, ?, ?, ?)'
        ).run(warehouseId, itemName, qty, unit);
    }
}
