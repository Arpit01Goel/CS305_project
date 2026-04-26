import type { Database } from 'better-sqlite3';
import type { IAuditRepository, AuditRow, CreateAuditDto } from '../interfaces/IAuditRepository';

/**
 * AuditRepository — Single Responsibility: all SQL operations for audit log.
 */
export class AuditRepository implements IAuditRepository {
    constructor(private readonly db: Database) { }

    findAll(): AuditRow[] {
        return this.db.prepare('SELECT * FROM audit ORDER BY timestamp DESC').all() as AuditRow[];
    }

    create(dto: CreateAuditDto): void {
        this.db.prepare(`
            INSERT INTO audit (id, user_id, role, action, details, timestamp)
            VALUES (@id, @userId, @role, @action, @details, @timestamp)
        `).run(dto);
    }
}
