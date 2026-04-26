import { v4 as uuidv4 } from 'uuid';
import type { IOrderRepository, OrderRow, CreateOrderDto, OrderStats } from '../interfaces/IOrderRepository';
import type { IAuditRepository } from '../interfaces/IAuditRepository';

const ts = (): string =>
    new Date().toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    }).replace(',', '');

const audit = (repo: IAuditRepository, userId: string, role: string, action: string, details: string) =>
    repo.create({ id: uuidv4(), userId, role, action, details, timestamp: ts() });

/**
 * OrderService — Single Responsibility: business logic for orders.
 */
export class OrderService {
    constructor(
        private readonly orderRepo: IOrderRepository,
        private readonly auditRepo: IAuditRepository,
    ) { }

    getAll(): OrderRow[] { return this.orderRepo.findAll(); }
    getById(id: string): OrderRow | undefined { return this.orderRepo.findById(id); }
    getStats(): OrderStats { return this.orderRepo.getStats(); }

    create(
        dto: Omit<CreateOrderDto, 'id' | 'createdAt' | 'updatedAt'>,
        userName: string, userRole: string,
    ): OrderRow {
        const now = ts();
        const id = `ORD-${uuidv4().slice(0, 7).toUpperCase()}`;
        const order = this.orderRepo.create({ ...dto, id, createdAt: now, updatedAt: now });
        audit(this.auditRepo, userName, userRole, 'CREATE_ORDER', `Created ${id} for ${dto.clientName}`);
        return order;
    }

    updateStatus(
        orderId: string, status: string,
        billingAmount: number | undefined, driverId: string | undefined,
        userName: string, userRole: string,
    ): void {
        const now = ts();
        this.orderRepo.updateStatus({ orderId, status, billingAmount, driverId, updatedAt: now });
        audit(this.auditRepo, userName, userRole, `STATUS_${status.toUpperCase().replace(' ', '_')}`, `Order ${orderId} → ${status}`);
    }

    uploadPod(orderId: string, photo: string): void {
        this.orderRepo.uploadPod(orderId, photo, ts());
    }

    unassignDriver(orderId: string, userName: string, userRole: string): void {
        this.orderRepo.unassignDriver(orderId, ts());
        audit(this.auditRepo, userName, userRole, 'UNASSIGN_DRIVER', `Driver unassigned from ${orderId}`);
    }

    cancel(orderId: string, reason: string, userName: string, userRole: string): void {
        const order = this.orderRepo.findById(orderId);
        if (!order) throw new Error(`Order ${orderId} not found`);
        if (['Delivered', 'Cancelled'].includes(order.status)) {
            throw new Error(`Cannot cancel an order with status "${order.status}"`);
        }
        this.orderRepo.cancel(orderId, reason, ts());
        audit(this.auditRepo, userName, userRole, 'CANCEL_ORDER', `Cancelled ${orderId}: ${reason}`);
    }

    setPriority(orderId: string, priority: string, userName: string, userRole: string): void {
        this.orderRepo.setPriority(orderId, priority, ts());
        audit(this.auditRepo, userName, userRole, 'SET_PRIORITY', `${orderId} priority → ${priority}`);
    }

    setNotes(orderId: string, notes: string, userName: string, userRole: string): void {
        this.orderRepo.setNotes(orderId, notes, ts());
        audit(this.auditRepo, userName, userRole, 'SET_NOTES', `Notes updated on ${orderId}`);
    }

    markTransit(orderId: string, userName: string, userRole: string): void {
        this.orderRepo.markTransit(orderId, ts());
        audit(this.auditRepo, userName, userRole, 'STATUS_IN_TRANSIT', `Order ${orderId} marked In Transit`);
    }

    setDeliveryNotes(orderId: string, notes: string, userName: string, userRole: string): void {
        this.orderRepo.setDeliveryNotes(orderId, notes, ts());
        audit(this.auditRepo, userName, userRole, 'DELIVERY_NOTES', `Delivery notes added for ${orderId}`);
    }

    setBilling(orderId: string, amount: number, userName: string, userRole: string): void {
        this.orderRepo.setBilling(orderId, amount, ts());
        audit(this.auditRepo, userName, userRole, 'SET_BILLING', `Billing Rs.${amount} set on ${orderId}`);
    }

    setPayment(orderId: string, status: string, userName: string, userRole: string): void {
        this.orderRepo.setPayment(orderId, status, ts());
        audit(this.auditRepo, userName, userRole, 'SET_PAYMENT', `Payment ${status} for ${orderId}`);
    }
}
