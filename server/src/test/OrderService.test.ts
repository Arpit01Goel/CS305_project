/**
 * OrderService.test.ts
 * Tests OrderService business logic using a real in-memory SQLite DB.
 */
import Database from 'better-sqlite3';
import { describe, it, expect, beforeEach } from 'vitest';
import { OrderRepository } from '../repositories/OrderRepository';
import { AuditRepository } from '../repositories/AuditRepository';
import { OrderService } from '../services/OrderService';

const SCHEMA = `
    CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY, client_name TEXT NOT NULL,
        origin_warehouse TEXT NOT NULL, destination TEXT NOT NULL,
        items TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'Created', driver_id TEXT,
        created_by TEXT NOT NULL, created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL, billing_amount REAL, pod_photo TEXT,
        priority TEXT NOT NULL DEFAULT 'Normal', notes TEXT,
        delivery_notes TEXT, payment_status TEXT NOT NULL DEFAULT 'Pending',
        cancel_reason TEXT, cancelled_at TEXT
    );
    CREATE TABLE IF NOT EXISTS audit (
        id TEXT PRIMARY KEY, user_id TEXT NOT NULL, role TEXT NOT NULL,
        action TEXT NOT NULL, details TEXT NOT NULL, timestamp TEXT NOT NULL
    );
`;

function makeService() {
    const db = new Database(':memory:');
    db.exec(SCHEMA);
    const orderRepo = new OrderRepository(db);
    const auditRepo = new AuditRepository(db);
    return { service: new OrderService(orderRepo, auditRepo), db };
}

describe('OrderService', () => {
    let service: OrderService;

    beforeEach(() => {
        ({ service } = makeService());
    });

    // ── create ──────────────────────────────────────────────────────────────

    it('creates an order with Generated ID starting with ORD-', () => {
        const row = service.create(
            { clientName: 'ACME Corp', originWarehouse: 'WH-1', destination: 'Delhi', items: 'Bricks', quantity: 10, createdBy: 'meera' },
            'Meera Nair', 'operations',
        );
        expect(row.id).toMatch(/^ORD-/);
        expect(row.client_name).toBe('ACME Corp');
        expect(row.status).toBe('Created');
    });

    it('persists the created order — getAll returns it', () => {
        service.create(
            { clientName: 'Test Co', originWarehouse: 'WH-2', destination: 'Amritsar', items: 'Pipes', quantity: 1, createdBy: 'meera' },
            'Meera', 'operations',
        );
        const all = service.getAll();
        expect(all.length).toBe(1);
        expect(all[0].client_name).toBe('Test Co');
    });

    it('creates an audit entry on order creation', () => {
        const { service: svc, db } = makeService();
        svc.create(
            { clientName: 'Audit Co', originWarehouse: 'WH-3', destination: 'Ludhiana', items: 'Rods', quantity: 2, createdBy: 'meera' },
            'Meera', 'operations',
        );
        const logs = (db.prepare('SELECT * FROM audit').all() as { action: string }[]);
        expect(logs.length).toBe(1);
        expect(logs[0].action).toBe('CREATE_ORDER');
    });

    // ── updateStatus ─────────────────────────────────────────────────────────

    it('updateStatus changes order status and logs audit', () => {
        const { service: svc, db } = makeService();
        const order = svc.create(
            { clientName: 'X Corp', originWarehouse: 'WH-1', destination: 'Patiala', items: 'Tiles', quantity: 5, createdBy: 'vinod' },
            'Vinod', 'warehouse',
        );
        svc.updateStatus(order.id, 'Processing', undefined, undefined, 'Vinod', 'warehouse');

        const updated = (db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) as { status: string });
        expect(updated.status).toBe('Processing');

        const logs = (db.prepare('SELECT * FROM audit').all() as { action: string }[]);
        // CREATE_ORDER + STATUS_PROCESSING
        expect(logs.length).toBe(2);
        expect(logs[1].action).toBe('STATUS_PROCESSING');
    });

    it('updateStatus can set billingAmount and driverId', () => {
        const { service: svc, db } = makeService();
        const order = svc.create(
            { clientName: 'Y Co', originWarehouse: 'WH-2', destination: 'Chandigarh', items: 'Cement', quantity: 20, createdBy: 'rajan' },
            'Rajan', 'driver',
        );
        svc.updateStatus(order.id, 'Delivered', 5000, 'DRV-001', 'Rajan', 'driver');

        const updated = (db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) as {
            status: string; billing_amount: number; driver_id: string;
        });
        expect(updated.status).toBe('Delivered');
        expect(updated.billing_amount).toBe(5000);
        expect(updated.driver_id).toBe('DRV-001');
    });

    // ── uploadPod ─────────────────────────────────────────────────────────────

    it('uploadPod stores the photo on the order row', () => {
        const { service: svc, db } = makeService();
        const order = svc.create(
            { clientName: 'Z Ltd', originWarehouse: 'WH-3', destination: 'Mohali', items: 'Glass', quantity: 3, createdBy: 'rajan' },
            'Rajan', 'driver',
        );
        svc.uploadPod(order.id, 'data:image/png;base64,ABC123');

        const row = (db.prepare('SELECT pod_photo FROM orders WHERE id = ?').get(order.id) as { pod_photo: string });
        expect(row.pod_photo).toBe('data:image/png;base64,ABC123');
    });

    // ── getById ────────────────────────────────────────────────────────────────

    it('getById returns the correct order', () => {
        const order = service.create(
            { clientName: 'Fetch Me', originWarehouse: 'WH-1', destination: 'Jalandhar', items: 'Wood', quantity: 7, createdBy: 'meera' },
            'Meera', 'operations',
        );
        const found = service.getById(order.id);
        expect(found).toBeDefined();
        expect(found!.client_name).toBe('Fetch Me');
    });

    it('getById returns undefined for a non-existent order', () => {
        expect(service.getById('DOES-NOT-EXIST')).toBeUndefined();
    });
});
