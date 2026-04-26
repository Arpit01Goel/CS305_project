import type { Database } from 'better-sqlite3';

/**
 * Seeds the database with initial demo data.
 * This module is separate from database.ts (Single Responsibility).
 * Only runs when the users table is empty.
 */
export function seedIfEmpty(db: Database): void {
    const count = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    if (count > 0) return;

    console.log('[Seed] Seeding database with initial demo data...');

    const insertUser = db.prepare(
        'INSERT INTO users (id, name, role, username, password, driver_id) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const users: [string, string, string, string, string, string | null][] = [
        ['u1', 'Meera Nair', 'operations', 'meera', 'demo123', null],
        ['u2', 'Vinod Kapoor', 'warehouse', 'vinod', 'demo123', null],
        ['u3', 'Ramesh Tiwari', 'dispatcher', 'ramesh', 'demo123', null],
        ['u4', 'Rajan Verma', 'driver', 'rajan', 'demo123', 'd1'],
        ['u5', 'Priya Desai', 'finance', 'priya', 'demo123', null],
        ['u6', 'Arjun Malhotra', 'owner', 'arjun', 'demo123', null],
    ];
    for (const u of users) insertUser.run(...u);

    const insertDriver = db.prepare(
        'INSERT INTO drivers (id, name, phone, vehicle_no, available, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const drivers: [string, string, string, string, number, number, number][] = [
        ['d1', 'Rajan Verma', '9812345678', 'PB-01-AB-1234', 1, 30.735, 76.788],
        ['d2', 'Suresh Kumar', '9876543210', 'HR-26-CD-5678', 0, 30.752, 76.801],
        ['d3', 'Mahesh Singh', '9823456789', 'UP-78-EF-9012', 1, 30.718, 76.775],
        ['d4', 'Arvind Patel', '9834567890', 'DL-08-GH-3456', 1, 30.760, 76.820],
        ['d5', 'Deepak Yadav', '9845678901', 'RJ-14-KL-7890', 0, 30.729, 76.795],
    ];
    for (const d of drivers) insertDriver.run(...d);

    const insertWarehouse = db.prepare(
        'INSERT INTO warehouses (warehouse_id, name, location) VALUES (?, ?, ?)'
    );
    const insertItem = db.prepare(
        'INSERT INTO warehouse_items (warehouse_id, item_name, qty, unit) VALUES (?, ?, ?, ?)'
    );
    const warehouses = [
        {
            id: 'wh1', name: 'Chandigarh Central', location: 'Sector 28, Chandigarh',
            items: [['Steel Rods', 450, 'tonnes'], ['Cement Bags', 2800, 'bags'], ['Sand', 300, 'cubic ft'], ['Bricks', 15000, 'pcs']]
        },
        {
            id: 'wh2', name: 'Mohali Hub', location: 'Phase 8, Mohali',
            items: [['Paint Drums', 120, 'drums'], ['PVC Pipes', 650, 'pcs'], ['Wire Bundles', 80, 'rolls']]
        },
        {
            id: 'wh3', name: 'Panchkula Store', location: 'Sector 5, Panchkula',
            items: [['Tiles (Ceramic)', 4200, 'sqft'], ['Plywood Sheets', 300, 'sheets'], ['Door Frames', 75, 'units']]
        },
    ];
    for (const w of warehouses) {
        insertWarehouse.run(w.id, w.name, w.location);
        for (const [name, qty, unit] of w.items) insertItem.run(w.id, name, qty, unit);
    }

    const insertOrder = db.prepare(`
        INSERT INTO orders (id, client_name, origin_warehouse, destination, items, quantity, status, driver_id, created_by, created_at, updated_at, billing_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const orders = [
        ['ORD-001', 'Sharma Constructions', 'Chandigarh Central', 'Ludhiana', 'Steel Rods, Cement Bags', 5, 'Delivered', 'd2', 'Meera Nair', '10 Mar 2026, 09:00:00', '11 Mar 2026, 14:30:00', 42500],
        ['ORD-002', 'Kumar Infra Ltd', 'Mohali Hub', 'Ambala', 'PVC Pipes, Wire Bundles', 3, 'Dispatched', 'd5', 'Meera Nair', '12 Mar 2026, 10:00:00', '13 Mar 2026, 08:00:00', 18000],
        ['ORD-003', 'Patel Builders', 'Panchkula Store', 'Ropar', 'Tiles, Plywood', 4, 'Processing', null, 'Ankit Sharma', '13 Mar 2026, 11:00:00', '14 Mar 2026, 09:00:00', null],
        ['ORD-004', 'Singh and Sons', 'Chandigarh Central', 'Patiala', 'Bricks, Sand', 8, 'Created', null, 'Meera Nair', '14 Mar 2026, 15:00:00', '14 Mar 2026, 15:00:00', null],
        ['ORD-005', 'Greenfield Developers', 'Mohali Hub', 'Fatehgarh Sahib', 'Paint Drums', 2, 'Waitlisted', null, 'Ankit Sharma', '14 Mar 2026, 16:00:00', '14 Mar 2026, 17:00:00', null],
        ['ORD-006', 'Metro Ready Mix', 'Chandigarh Central', 'Morinda', 'Cement Bags, Steel Rods', 6, 'Delivered', 'd1', 'Meera Nair', '08 Mar 2026, 08:00:00', '09 Mar 2026, 16:00:00', 55000],
        ['ORD-007', 'Royal Tiles Company', 'Panchkula Store', 'Chandimandir', 'Door Frames, Tiles', 3, 'Created', null, 'Ankit Sharma', '15 Mar 2026, 09:00:00', '15 Mar 2026, 09:00:00', null],
    ];
    for (const o of orders) insertOrder.run(...o);

    const insertAudit = db.prepare(
        'INSERT INTO audit (id, user_id, role, action, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const audit = [
        ['a1', 'Meera Nair', 'operations', 'CREATE_ORDER', 'Created ORD-001 for Sharma Constructions', '10 Mar 2026, 09:00:00'],
        ['a2', 'Vinod Kapoor', 'warehouse', 'ACCEPT_ORDER', 'Accepted ORD-001 to Processing', '10 Mar 2026, 11:30:00'],
        ['a3', 'Ramesh Tiwari', 'dispatcher', 'ASSIGN_DRIVER', 'Assigned Suresh Kumar to ORD-001', '10 Mar 2026, 13:00:00'],
        ['a4', 'Suresh Kumar', 'driver', 'MARK_DELIVERED', 'ORD-001 marked as Delivered with POD', '11 Mar 2026, 14:30:00'],
        ['a5', 'Meera Nair', 'operations', 'CREATE_ORDER', 'Created ORD-002 for Kumar Infra Ltd', '12 Mar 2026, 10:00:00'],
        ['a6', 'Vinod Kapoor', 'warehouse', 'ACCEPT_ORDER', 'Accepted ORD-002 to Processing', '12 Mar 2026, 14:00:00'],
        ['a7', 'Ramesh Tiwari', 'dispatcher', 'ASSIGN_DRIVER', 'Assigned Deepak Yadav to ORD-002', '13 Mar 2026, 08:00:00'],
    ];
    for (const a of audit) insertAudit.run(...a);

    console.log('[Seed] Done.');
}
