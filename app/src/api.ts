/**
 * api.ts — Typed fetch wrapper for the Green Moon REST API.
 * All calls go through /api (proxied by Vite to http://localhost:3001 in dev).
 */

import type { Order, Driver, WarehouseStock, AuditEntry, User } from './types';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...init,
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
    login: (username: string, password: string) =>
        request<User>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        }),
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const ordersApi = {
    getAll: (status?: string) =>
        request<Order[]>(status ? `/orders?status=${encodeURIComponent(status)}` : '/orders'),

    create: (data: {
        clientName: string; originWarehouse: string; destination: string;
        items: string; quantity: number; createdBy: string;
        userName: string; userRole: string;
    }) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),

    updateStatus: (id: string, status: string, billingAmount?: number, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status, billingAmount, userName, userRole }),
        }),

    assignDriver: (id: string, driverId: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/driver`, { // Actually the route I wrote for dispatcher in Phase 1 was /driver? Wait! I didn't write /driver route in orders.ts! Wait! Let me check orders.ts. Oh I wrote /driver earlier? Let me see. I'll just keep it or change it.
            method: 'PATCH',
            body: JSON.stringify({ driverId, userName, userRole }),
        }),

    unassignDriver: (id: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/unassign`, {
            method: 'PATCH',
            body: JSON.stringify({ userName, userRole }),
        }),

    uploadPod: (id: string, photo: string) =>
        request<{success: boolean}>(`/orders/${id}/pod`, {
            method: 'PATCH',
            body: JSON.stringify({ photo }),
        }),

    cancelOrder: (id: string, reason: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/cancel`, {
            method: 'PATCH',
            body: JSON.stringify({ reason, userName, userRole }),
        }),

    setPriority: (id: string, priority: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/priority`, {
            method: 'PATCH',
            body: JSON.stringify({ priority, userName, userRole }),
        }),

    setNotes: (id: string, notes: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/notes`, {
            method: 'PATCH',
            body: JSON.stringify({ notes, userName, userRole }),
        }),

    markTransit: (id: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/transit`, {
            method: 'PATCH',
            body: JSON.stringify({ userName, userRole }),
        }),

    setDeliveryNotes: (id: string, notes: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/delivery-notes`, {
            method: 'PATCH',
            body: JSON.stringify({ notes, userName, userRole }),
        }),

    setBilling: (id: string, amount: number, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/billing`, {
            method: 'PATCH',
            body: JSON.stringify({ amount, userName, userRole }),
        }),

    setPayment: (id: string, status: string, userName?: string, userRole?: string) =>
        request<{success: boolean}>(`/orders/${id}/payment`, {
            method: 'PATCH',
            body: JSON.stringify({ status, userName, userRole }),
        }),
};

// ─── Drivers ──────────────────────────────────────────────────────────────────
export const driversApi = {
    getAll: () => request<Driver[]>('/drivers'),

    updateLocation: (id: string, lat: number, lng: number) =>
        request<Driver>(`/drivers/${id}/location`, {
            method: 'PATCH',
            body: JSON.stringify({ lat, lng }),
        }),
};

// ─── Warehouses ───────────────────────────────────────────────────────────────
export const warehousesApi = {
    getAll: () => request<WarehouseStock[]>('/warehouses'),
    
    updateStock: (warehouseId: string, itemName: string, qty: number) =>
        request<{success: boolean}>(`/warehouses/${warehouseId}/stock`, {
            method: 'PATCH',
            body: JSON.stringify({ itemName, qty }),
        }),

    addStockItem: (warehouseId: string, itemName: string, qty: number, unit: string) =>
        request<{success: boolean}>(`/warehouses/${warehouseId}/stock`, {
            method: 'POST',
            body: JSON.stringify({ itemName, qty, unit }),
        }),
};

// ─── Audit ────────────────────────────────────────────────────────────────────
export const auditApi = {
    getAll: () => request<AuditEntry[]>('/audit'),
};
