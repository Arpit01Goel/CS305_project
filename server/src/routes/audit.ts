import { Router } from 'express';
import type { AuditController } from '../controllers/AuditController';

export function createAuditRouter(controller: AuditController): Router {
    const router = Router();
    router.get('/', controller.getAll);
    return router;
}
