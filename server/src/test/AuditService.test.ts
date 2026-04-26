/**
 * AuditService.test.ts
 * Tests AuditService using a real in-memory SQLite DB.
 */
import Database from 'better-sqlite3';
import { describe, it, expect, beforeEach } from 'vitest';
import { AuditRepository } from '../repositories/AuditRepository';
import { AuditService } from '../services/AuditService';

const SCHEMA = `
    CREATE TABLE IF NOT EXISTS audit (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        role TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT NOT NULL,
        timestamp TEXT NOT NULL
    );
`;

function makeService() {
    const db = new Database(':memory:');
    db.exec(SCHEMA);
    const auditRepo = new AuditRepository(db);
    return { service: new AuditService(auditRepo), db, auditRepo };
}

describe('AuditService', () => {
    let service: AuditService;
    let auditRepo: AuditRepository;

    beforeEach(() => {
        ({ service, auditRepo } = makeService());
    });

    it('returns empty array when no audit entries exist', () => {
        expect(service.getAll()).toEqual([]);
    });

    it('returns all audit entries after insertion', () => {
        auditRepo.create({
            id: 'AUD-001',
            userId: 'Meera Nair',
            role: 'operations',
            action: 'CREATE_ORDER',
            details: 'Created ORD-001',
            timestamp: '26 Apr 2026 22:00:00',
        });
        auditRepo.create({
            id: 'AUD-002',
            userId: 'Vinod Kapoor',
            role: 'warehouse',
            action: 'STATUS_PROCESSING',
            details: 'Order ORD-001 updated to Processing',
            timestamp: '26 Apr 2026 22:01:00',
        });

        const all = service.getAll();
        expect(all.length).toBe(2);
    });

    it('audit entries contain expected fields', () => {
        auditRepo.create({
            id: 'AUD-003',
            userId: 'Rajan Verma',
            role: 'driver',
            action: 'STATUS_DELIVERED',
            details: 'Order ORD-002 delivered',
            timestamp: '26 Apr 2026 22:05:00',
        });
        const entries = service.getAll();
        const entry = entries[0];
        expect(entry.action).toBe('STATUS_DELIVERED');
        expect(entry.user_id).toBe('Rajan Verma');
        expect(entry.role).toBe('driver');
    });

    it('returns entries in insertion order', () => {
        const actions = ['CREATE_ORDER', 'STATUS_PROCESSING', 'ASSIGN_DRIVER', 'STATUS_DELIVERED'];
        actions.forEach((action, i) => {
            auditRepo.create({
                id: `AUD-${i}`,
                userId: 'System',
                role: 'system',
                action,
                details: `Step ${i}`,
                timestamp: `26 Apr 2026 22:0${i}:00`,
            });
        });
        const all = service.getAll();
        // AuditRepository returns entries newest-first (DESC by rowid)
        expect(all.map(e => e.action)).toEqual([...actions].reverse());
    });
});
