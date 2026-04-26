import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { SERVER_CONFIG } from '../config/server.config';

/**
 * Initialises and returns the SQLite database instance.
 * Schema creation is idempotent (CREATE TABLE IF NOT EXISTS).
 * Seed data is handled separately by seed.ts.
 */
function initDatabase(): Database.Database {
    const dataDir = path.dirname(SERVER_CONFIG.dbPath);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    const db = new Database(SERVER_CONFIG.dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            driver_id TEXT
        );

        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            client_name TEXT NOT NULL,
            origin_warehouse TEXT NOT NULL,
            destination TEXT NOT NULL,
            items TEXT NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            status TEXT NOT NULL DEFAULT 'Created',
            driver_id TEXT,
            created_by TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            billing_amount REAL,
            pod_photo TEXT
        );

        CREATE TABLE IF NOT EXISTS drivers (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            vehicle_no TEXT NOT NULL,
            available INTEGER NOT NULL DEFAULT 1,
            lat REAL,
            lng REAL
        );

        CREATE TABLE IF NOT EXISTS warehouses (
            warehouse_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            location TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS warehouse_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            warehouse_id TEXT NOT NULL,
            item_name TEXT NOT NULL,
            qty REAL NOT NULL,
            unit TEXT NOT NULL,
            FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
        );

        CREATE TABLE IF NOT EXISTS audit (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            role TEXT NOT NULL,
            action TEXT NOT NULL,
            details TEXT NOT NULL,
            timestamp TEXT NOT NULL
        );
    `);

    return db;
}

// Idempotent column additions (safe to run every startup)
function addColumnsIfMissing(db: Database.Database) {
    const alterations = [
        `ALTER TABLE orders ADD COLUMN priority TEXT NOT NULL DEFAULT 'Normal'`,
        `ALTER TABLE orders ADD COLUMN notes TEXT`,
        `ALTER TABLE orders ADD COLUMN delivery_notes TEXT`,
        `ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'Pending'`,
        `ALTER TABLE orders ADD COLUMN cancel_reason TEXT`,
        `ALTER TABLE orders ADD COLUMN cancelled_at TEXT`,
    ];
    for (const sql of alterations) {
        try { db.exec(sql); } catch { /* column already exists */ }
    }
}

const _db = initDatabase();
addColumnsIfMissing(_db);
export default _db;
