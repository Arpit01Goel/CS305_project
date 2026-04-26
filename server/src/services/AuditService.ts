import type { IAuditRepository, AuditRow } from '../interfaces/IAuditRepository';

/**
 * AuditService — Single Responsibility: business logic for audit log.
 */
export class AuditService {
    constructor(private readonly auditRepo: IAuditRepository) { }

    getAll(): AuditRow[] {
        return this.auditRepo.findAll();
    }
}
