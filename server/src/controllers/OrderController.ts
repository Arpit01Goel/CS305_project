import type { Request, Response, NextFunction } from 'express';
import type { OrderService } from '../services/OrderService';

export class OrderController {
    constructor(private readonly orderService: OrderService) { }

    getAll = (_req: Request, res: Response, next: NextFunction): void => {
        try {
            const rows = this.orderService.getAll();
            res.json(rows.map(r => ({
                id: r.id, clientName: r.client_name, originWarehouse: r.origin_warehouse,
                destination: r.destination, items: r.items, quantity: r.quantity,
                status: r.status, driverId: r.driver_id ?? undefined,
                createdBy: r.created_by, createdAt: r.created_at, updatedAt: r.updated_at,
                billingAmount: r.billing_amount ?? undefined, podPhoto: r.pod_photo ?? undefined,
                priority: r.priority ?? 'Normal', notes: r.notes ?? undefined,
                deliveryNotes: r.delivery_notes ?? undefined,
                paymentStatus: r.payment_status ?? 'Pending',
                cancelReason: r.cancel_reason ?? undefined,
            })));
        } catch (err) { next(err); }
    };

    getStats = (_req: Request, res: Response, next: NextFunction): void => {
        try { res.json(this.orderService.getStats()); } catch (err) { next(err); }
    };

    create = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const { clientName, originWarehouse, destination, items, quantity, createdBy, userName, userRole, priority } = req.body;
            if (!clientName || !originWarehouse || !destination || !items || !createdBy) {
                res.status(400).json({ error: 'Missing required fields.' }); return;
            }
            const row = this.orderService.create(
                { clientName, originWarehouse, destination, items, quantity: Number(quantity) || 1, createdBy, priority: priority ?? 'Normal' },
                userName ?? createdBy, userRole ?? 'operations',
            );
            res.status(201).json(row);
        } catch (err) { next(err); }
    };

    updateStatus = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { status, billingAmount, driverId, userName, userRole } = req.body;
            if (!status) { res.status(400).json({ error: 'status is required.' }); return; }
            this.orderService.updateStatus(orderId, status,
                billingAmount !== undefined ? Number(billingAmount) : undefined,
                driverId, userName ?? 'System', userRole ?? 'operations');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    uploadPod = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { photo } = req.body;
            if (!photo) { res.status(400).json({ error: 'photo is required.' }); return; }
            this.orderService.uploadPod(orderId, photo);
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    unassignDriver = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { userName, userRole } = req.body;
            this.orderService.unassignDriver(orderId, userName ?? 'System', userRole ?? 'dispatcher');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    cancel = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { reason, userName, userRole } = req.body;
            this.orderService.cancel(orderId, reason ?? 'No reason given', userName ?? 'System', userRole ?? 'operations');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    setPriority = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { priority, userName, userRole } = req.body;
            if (!priority) { res.status(400).json({ error: 'priority is required.' }); return; }
            this.orderService.setPriority(orderId, priority, userName ?? 'System', userRole ?? 'operations');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    setNotes = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { notes, userName, userRole } = req.body;
            this.orderService.setNotes(orderId, notes ?? '', userName ?? 'System', userRole ?? 'operations');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    markTransit = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { userName, userRole } = req.body;
            this.orderService.markTransit(orderId, userName ?? 'System', userRole ?? 'driver');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    setDeliveryNotes = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { notes, userName, userRole } = req.body;
            this.orderService.setDeliveryNotes(orderId, notes ?? '', userName ?? 'System', userRole ?? 'driver');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    setBilling = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { amount, userName, userRole } = req.body;
            if (amount === undefined) { res.status(400).json({ error: 'amount is required.' }); return; }
            this.orderService.setBilling(orderId, Number(amount), userName ?? 'System', userRole ?? 'finance');
            res.json({ success: true });
        } catch (err) { next(err); }
    };

    setPayment = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const orderId = req.params.orderId as string;
            const { status, userName, userRole } = req.body;
            if (!status) { res.status(400).json({ error: 'status is required.' }); return; }
            this.orderService.setPayment(orderId, status, userName ?? 'System', userRole ?? 'finance');
            res.json({ success: true });
        } catch (err) { next(err); }
    };
}
