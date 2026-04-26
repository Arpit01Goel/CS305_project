import type { Database } from 'better-sqlite3';
import type { IOrderRepository, OrderRow, CreateOrderDto, UpdateStatusDto, OrderStats } from '../interfaces/IOrderRepository';

/**
 * OrderRepository — Single Responsibility: all SQL operations for orders.
 */
export class OrderRepository implements IOrderRepository {
    constructor(private readonly db: Database) { }

    findAll(): OrderRow[] {
        return this.db.prepare('SELECT * FROM orders ORDER BY updated_at DESC').all() as OrderRow[];
    }

    findById(id: string): OrderRow | undefined {
        return this.db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as OrderRow | undefined;
    }

    create(dto: CreateOrderDto): OrderRow {
        this.db.prepare(`
            INSERT INTO orders (id, client_name, origin_warehouse, destination, items, quantity, status, created_by, created_at, updated_at, priority)
            VALUES (@id, @clientName, @originWarehouse, @destination, @items, @quantity, 'Created', @createdBy, @createdAt, @updatedAt, @priority)
        `).run({ ...dto, priority: dto.priority ?? 'Normal' });
        return this.findById(dto.id)!;
    }

    updateStatus(dto: UpdateStatusDto): void {
        this.db.prepare(`
            UPDATE orders
            SET status = @status,
                updated_at = @updatedAt,
                billing_amount = COALESCE(@billingAmount, billing_amount),
                driver_id = COALESCE(@driverId, driver_id)
            WHERE id = @orderId
        `).run(dto);
    }

    uploadPod(orderId: string, photo: string, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET pod_photo = ?, updated_at = ? WHERE id = ?'
        ).run(photo, updatedAt, orderId);
    }

    unassignDriver(orderId: string, updatedAt: string): void {
        this.db.prepare(
            `UPDATE orders SET driver_id = NULL, status = 'Processing', updated_at = ? WHERE id = ?`
        ).run(updatedAt, orderId);
    }

    cancel(orderId: string, reason: string, updatedAt: string): void {
        this.db.prepare(
            `UPDATE orders SET status = 'Cancelled', cancel_reason = ?, cancelled_at = ?, updated_at = ? WHERE id = ?`
        ).run(reason, updatedAt, updatedAt, orderId);
    }

    setPriority(orderId: string, priority: string, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET priority = ?, updated_at = ? WHERE id = ?'
        ).run(priority, updatedAt, orderId);
    }

    setNotes(orderId: string, notes: string, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET notes = ?, updated_at = ? WHERE id = ?'
        ).run(notes, updatedAt, orderId);
    }

    markTransit(orderId: string, updatedAt: string): void {
        this.db.prepare(
            `UPDATE orders SET status = 'In Transit', updated_at = ? WHERE id = ?`
        ).run(updatedAt, orderId);
    }

    setDeliveryNotes(orderId: string, notes: string, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET delivery_notes = ?, updated_at = ? WHERE id = ?'
        ).run(notes, updatedAt, orderId);
    }

    setBilling(orderId: string, amount: number, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET billing_amount = ?, updated_at = ? WHERE id = ?'
        ).run(amount, updatedAt, orderId);
    }

    setPayment(orderId: string, status: string, updatedAt: string): void {
        this.db.prepare(
            'UPDATE orders SET payment_status = ?, updated_at = ? WHERE id = ?'
        ).run(status, updatedAt, orderId);
    }

    getStats(): OrderStats {
        const rows = this.findAll();
        const total = rows.length;
        const count = (s: string) => rows.filter(r => r.status === s).length;
        const totalRevenue = rows.reduce((s, r) => s + (r.billing_amount ?? 0), 0);
        const paidRevenue = rows.filter(r => r.payment_status === 'Paid').reduce((s, r) => s + (r.billing_amount ?? 0), 0);
        return {
            total,
            created: count('Created'),
            processing: count('Processing'),
            inTransit: count('In Transit'),
            dispatched: count('Dispatched'),
            delivered: count('Delivered'),
            cancelled: count('Cancelled'),
            totalRevenue,
            paidRevenue,
        };
    }
}
