import type { Request, Response, NextFunction } from 'express';
import type { AuditService } from '../services/AuditService';

/**
 * AuditController — Single Responsibility: HTTP handling for audit trail.
 */
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    getAll = (_req: Request, res: Response, next: NextFunction): void => {
        try {
            const rows = this.auditService.getAll();
            const entries = rows.map(r => ({
                id: r.id,
                userId: r.user_id,
                role: r.role,
                action: r.action,
                details: r.details,
                timestamp: r.timestamp,
            }));
            res.json(entries);
        } catch (err) { next(err); }
    };
}
