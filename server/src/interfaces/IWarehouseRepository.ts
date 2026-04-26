export interface WarehouseRow {
    warehouse_id: string;
    name: string;
    location: string;
}

export interface WarehouseItemRow {
    id?: number;
    item_name: string;
    qty: number;
    unit: string;
}

export interface IWarehouseRepository {
    findAll(): WarehouseRow[];
    findItems(warehouseId: string): WarehouseItemRow[];
    updateStockQty(warehouseId: string, itemName: string, qty: number): void;
    addStockItem(warehouseId: string, itemName: string, qty: number, unit: string): void;
}
