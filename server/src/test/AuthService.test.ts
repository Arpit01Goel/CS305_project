/**
 * AuthService.test.ts
 * Tests AuthService login logic using a real in-memory SQLite DB.
 */
import Database from 'better-sqlite3';
import { describe, it, expect, beforeEach } from 'vitest';
import { UserRepository } from '../repositories/UserRepository';
import { AuthService } from '../services/AuthService';

const SCHEMA = `
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        driver_id TEXT
    );
`;

const SEED_USER = {
    id: 'USR-001',
    name: 'Meera Nair',
    role: 'operations',
    username: 'meera',
    password: 'demo123',
    driver_id: null,
};

const DRIVER_USER = {
    id: 'USR-002',
    name: 'Rajan Verma',
    role: 'driver',
    username: 'rajan',
    password: 'demo123',
    driver_id: 'DRV-001',
};

function makeService() {
    const db = new Database(':memory:');
    db.exec(SCHEMA);
    db.prepare(
        'INSERT INTO users (id, name, role, username, password, driver_id) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(SEED_USER.id, SEED_USER.name, SEED_USER.role, SEED_USER.username, SEED_USER.password, SEED_USER.driver_id);
    db.prepare(
        'INSERT INTO users (id, name, role, username, password, driver_id) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(DRIVER_USER.id, DRIVER_USER.name, DRIVER_USER.role, DRIVER_USER.username, DRIVER_USER.password, DRIVER_USER.driver_id);

    const userRepo = new UserRepository(db);
    return new AuthService(userRepo);
}

describe('AuthService', () => {
    let service: AuthService;

    beforeEach(() => {
        service = makeService();
    });

    it('returns user object for valid credentials', () => {
        const result = service.login('meera', 'demo123');
        expect(result).not.toBeNull();
        expect(result!.name).toBe('Meera Nair');
        expect(result!.role).toBe('operations');
    });

    it('is case-insensitive for username', () => {
        const result = service.login('MEERA', 'demo123');
        expect(result).not.toBeNull();
        expect(result!.id).toBe('USR-001');
    });

    it('returns null for wrong password', () => {
        const result = service.login('meera', 'wrongpass');
        expect(result).toBeNull();
    });

    it('returns null for non-existent user', () => {
        const result = service.login('ghost', 'demo123');
        expect(result).toBeNull();
    });

    it('returns null for empty credentials', () => {
        expect(service.login('', '')).toBeNull();
    });

    it('trims whitespace from username before lookup', () => {
        const result = service.login('  meera  ', 'demo123');
        expect(result).not.toBeNull();
    });

    it('includes driverId for driver role users', () => {
        const result = service.login('rajan', 'demo123');
        expect(result).not.toBeNull();
        expect(result!.driverId).toBe('DRV-001');
    });

    it('does NOT include driverId for non-driver roles', () => {
        const result = service.login('meera', 'demo123');
        expect(result).not.toBeNull();
        expect(result!.driverId).toBeUndefined();
    });
});
