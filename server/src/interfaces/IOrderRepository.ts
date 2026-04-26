export interface OrderRow {
    id: string;
    client_name: string;
    origin_warehouse: string;
    destination: string;
    items: string;
    quantity: number;
    status: string;
    driver_id: string | null;
    created_by: string;
    created_at: string;
    updated_at: string;
    billing_amount: number | null;
    pod_photo: string | null;
    priority: string;
    notes: string | null;
    delivery_notes: string | null;
    payment_status: string;
    cancel_reason: string | null;
    cancelled_at: string | null;
}

export interface CreateOrderDto {
    id: string;
    clientName: string;
    originWarehouse: string;
    destination: string;
    items: string;
    quantity: number;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    priority?: string;
}

export interface UpdateStatusDto {
    orderId: string;
    status: string;
    billingAmount?: number;
    driverId?: string;
    updatedAt: string;
}

export interface OrderStats {
    total: number;
    created: number;
    processing: number;
    inTransit: number;
    dispatched: number;
    delivered: number;
    cancelled: number;
    totalRevenue: number;
    paidRevenue: number;
}

export interface IOrderRepository {
    findAll(): OrderRow[];
    findById(id: string): OrderRow | undefined;
    create(dto: CreateOrderDto): OrderRow;
    updateStatus(dto: UpdateStatusDto): void;
    uploadPod(orderId: string, photo: string, updatedAt: string): void;
    unassignDriver(orderId: string, updatedAt: string): void;
    cancel(orderId: string, reason: string, updatedAt: string): void;
    setPriority(orderId: string, priority: string, updatedAt: string): void;
    setNotes(orderId: string, notes: string, updatedAt: string): void;
    markTransit(orderId: string, updatedAt: string): void;
    setDeliveryNotes(orderId: string, notes: string, updatedAt: string): void;
    setBilling(orderId: string, amount: number, updatedAt: string): void;
    setPayment(orderId: string, status: string, updatedAt: string): void;
    getStats(): OrderStats;
}
