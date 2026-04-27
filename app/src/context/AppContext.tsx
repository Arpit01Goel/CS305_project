import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { Order, Driver, WarehouseStock, AuditEntry, User, OrderStatus } from '../types';
import { ordersApi, driversApi, warehousesApi, auditApi } from '../api';

// ─── DEMO_USERS kept for tests ────────────────────────────────────────────────

export const DEMO_USERS: User[] = [
    { id: 'u1', name: 'Meera Nair', role: 'operations' },
    { id: 'u2', name: 'Vinod Kapoor', role: 'warehouse' },
    { id: 'u3', name: 'Ramesh Tiwari', role: 'dispatcher' },
    { id: 'u4', name: 'Rajan Verma', role: 'driver', driverId: 'd1' },
    { id: 'u5', name: 'Priya Desai', role: 'finance' },
    { id: 'u6', name: 'Arjun Malhotra', role: 'owner' },
];

// ─── Seed data exported for tests ────────────────────────────────────────────

export const INITIAL_DRIVERS: Driver[] = [
    { id: 'd1', name: 'Rajan Verma', phone: '9812345678', vehicleNo: 'PB-01-AB-1234', available: true, lat: 30.735, lng: 76.788 },
    { id: 'd2', name: 'Suresh Kumar', phone: '9876543210', vehicleNo: 'HR-26-CD-5678', available: false, lat: 30.752, lng: 76.801 },
    { id: 'd3', name: 'Mahesh Singh', phone: '9823456789', vehicleNo: 'UP-78-EF-9012', available: true, lat: 30.718, lng: 76.775 },
    { id: 'd4', name: 'Arvind Patel', phone: '9834567890', vehicleNo: 'DL-08-GH-3456', available: true, lat: 30.760, lng: 76.820 },
    { id: 'd5', name: 'Deepak Yadav', phone: '9845678901', vehicleNo: 'RJ-14-KL-7890', available: false, lat: 30.729, lng: 76.795 },
];

export const INITIAL_WAREHOUSES: WarehouseStock[] = [
    {
        warehouseId: 'wh1', name: 'Chandigarh Central', location: 'Sector 28, Chandigarh',
        items: [
            { name: 'Steel Rods', qty: 450, unit: 'tonnes' },
            { name: 'Cement Bags', qty: 2800, unit: 'bags' },
            { name: 'Sand', qty: 300, unit: 'cubic ft' },
            { name: 'Bricks', qty: 15000, unit: 'pcs' },
        ]
    },
    {
        warehouseId: 'wh2', name: 'Mohali Hub', location: 'Phase 8, Mohali',
        items: [
            { name: 'Paint Drums', qty: 120, unit: 'drums' },
            { name: 'PVC Pipes', qty: 650, unit: 'pcs' },
            { name: 'Wire Bundles', qty: 80, unit: 'rolls' },
        ]
    },
    {
        warehouseId: 'wh3', name: 'Panchkula Store', location: 'Sector 5, Panchkula',
        items: [
            { name: 'Tiles (Ceramic)', qty: 4200, unit: 'sqft' },
            { name: 'Plywood Sheets', qty: 300, unit: 'sheets' },
            { name: 'Door Frames', qty: 75, unit: 'units' },
        ]
    },
];

export const INITIAL_ORDERS: Order[] = [
    { id: 'ORD-001', clientName: 'Sharma Constructions', originWarehouse: 'Chandigarh Central', destination: 'Ludhiana', items: 'Steel Rods, Cement Bags', quantity: 5, status: 'Delivered', driverId: 'd2', createdBy: 'Meera Nair', createdAt: '10 Mar 2026, 09:00:00', updatedAt: '11 Mar 2026, 14:30:00', billingAmount: 42500 },
    { id: 'ORD-002', clientName: 'Kumar Infra Ltd', originWarehouse: 'Mohali Hub', destination: 'Ambala', items: 'PVC Pipes, Wire Bundles', quantity: 3, status: 'Dispatched', driverId: 'd5', createdBy: 'Meera Nair', createdAt: '12 Mar 2026, 10:00:00', updatedAt: '13 Mar 2026, 08:00:00', billingAmount: 18000 },
    { id: 'ORD-003', clientName: 'Patel Builders', originWarehouse: 'Panchkula Store', destination: 'Ropar', items: 'Tiles, Plywood', quantity: 4, status: 'Processing', createdBy: 'Ankit Sharma', createdAt: '13 Mar 2026, 11:00:00', updatedAt: '14 Mar 2026, 09:00:00' },
    { id: 'ORD-004', clientName: 'Singh & Sons', originWarehouse: 'Chandigarh Central', destination: 'Patiala', items: 'Bricks, Sand', quantity: 8, status: 'Created', createdBy: 'Meera Nair', createdAt: '14 Mar 2026, 15:00:00', updatedAt: '14 Mar 2026, 15:00:00' },
    { id: 'ORD-005', clientName: 'Greenfield Developers', originWarehouse: 'Mohali Hub', destination: 'Fatehgarh Sahib', items: 'Paint Drums', quantity: 2, status: 'Waitlisted', createdBy: 'Ankit Sharma', createdAt: '14 Mar 2026, 16:00:00', updatedAt: '14 Mar 2026, 17:00:00' },
    { id: 'ORD-006', clientName: 'Metro Ready Mix', originWarehouse: 'Chandigarh Central', destination: 'Morinda', items: 'Cement Bags, Steel Rods', quantity: 6, status: 'Delivered', driverId: 'd1', createdBy: 'Meera Nair', createdAt: '08 Mar 2026, 08:00:00', updatedAt: '09 Mar 2026, 16:00:00', billingAmount: 55000 },
    { id: 'ORD-007', clientName: 'Royal Tiles Company', originWarehouse: 'Panchkula Store', destination: 'Chandimandir', items: 'Door Frames, Tiles', quantity: 3, status: 'Created', createdBy: 'Ankit Sharma', createdAt: '15 Mar 2026, 09:00:00', updatedAt: '15 Mar 2026, 09:00:00' },
];

export const INITIAL_AUDIT: AuditEntry[] = [
    { id: 'a1', userId: 'Meera Nair', role: 'operations', action: 'CREATE_ORDER', details: 'Created ORD-001 for Sharma Constructions', timestamp: '10 Mar 2026, 09:00:00' },
    { id: 'a2', userId: 'Vinod Kapoor', role: 'warehouse', action: 'ACCEPT_ORDER', details: 'Accepted ORD-001 → Processing', timestamp: '10 Mar 2026, 11:30:00' },
    { id: 'a3', userId: 'Ramesh Tiwari', role: 'dispatcher', action: 'ASSIGN_DRIVER', details: 'Assigned d2 (Suresh Kumar) to ORD-001', timestamp: '10 Mar 2026, 13:00:00' },
    { id: 'a4', userId: 'Suresh Kumar', role: 'driver', action: 'MARK_DELIVERED', details: 'ORD-001 marked as Delivered with POD', timestamp: '11 Mar 2026, 14:30:00' },
    { id: 'a5', userId: 'Meera Nair', role: 'operations', action: 'CREATE_ORDER', details: 'Created ORD-002 for Kumar Infra Ltd', timestamp: '12 Mar 2026, 10:00:00' },
    { id: 'a6', userId: 'Vinod Kapoor', role: 'warehouse', action: 'ACCEPT_ORDER', details: 'Accepted ORD-002 → Processing', timestamp: '12 Mar 2026, 14:00:00' },
    { id: 'a7', userId: 'Ramesh Tiwari', role: 'dispatcher', action: 'ASSIGN_DRIVER', details: 'Assigned d5 (Deepak Yadav) to ORD-002', timestamp: '13 Mar 2026, 08:00:00' },
];

// ─── State & Actions ──────────────────────────────────────────────────────────

type State = {
    orders: Order[];
    drivers: Driver[];
    warehouses: WarehouseStock[];
    audit: AuditEntry[];
    currentUser: User | null;
    loading: boolean;
    error: string | null;
};

type Action =
    | { type: 'LOGIN'; user: User }
    | { type: 'LOGOUT' }
    | { type: 'SET_ORDERS'; orders: Order[] }
    | { type: 'SET_DRIVERS'; drivers: Driver[] }
    | { type: 'SET_WAREHOUSES'; warehouses: WarehouseStock[] }
    | { type: 'SET_AUDIT'; audit: AuditEntry[] }
    | { type: 'CREATE_ORDER'; order: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'> }
    | { type: 'UPDATE_ORDER_STATUS'; orderId: string; status: OrderStatus; extra?: Partial<Order> }
    | { type: 'ASSIGN_DRIVER'; orderId: string; driverId: string }
    | { type: 'UPLOAD_POD'; orderId: string; photo: string }
    | { type: 'UPDATE_DRIVER_LOCATION'; driverId: string; lat: number; lng: number }
    | { type: 'UPSERT_ORDER'; order: Order }
    | { type: 'UPSERT_DRIVER'; driver: Driver }
    | { type: 'SET_LOADING'; loading: boolean }
    | { type: 'SET_ERROR'; error: string | null };

const initialState: State = {
    orders: [],
    drivers: [],
    warehouses: [],
    audit: [],
    currentUser: null,
    loading: false,
    error: null,
};

function makeInitialState(seed?: Partial<State>): State {
    return { ...initialState, ...seed };
}

// Helper to generate a quick local timestamp (for optimistic updates)
const ts = () => new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).replace(',', '');
const uid = () => Math.random().toString(36).slice(2, 9).toUpperCase();

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'LOGIN':
            return { ...state, currentUser: action.user };
        case 'LOGOUT':
            return { ...state, currentUser: null };

        case 'SET_ORDERS':
            return { ...state, orders: action.orders };
        case 'SET_DRIVERS':
            return { ...state, drivers: action.drivers };
        case 'SET_WAREHOUSES':
            return { ...state, warehouses: action.warehouses };
        case 'SET_AUDIT':
            return { ...state, audit: action.audit };
        case 'SET_LOADING':
            return { ...state, loading: action.loading };
        case 'SET_ERROR':
            return { ...state, error: action.error };

        // Optimistic local update — replaced by server data on next sync
        case 'UPSERT_ORDER': {
            const exists = state.orders.some(o => o.id === action.order.id);
            return {
                ...state,
                orders: exists
                    ? state.orders.map(o => o.id === action.order.id ? action.order : o)
                    : [action.order, ...state.orders],
            };
        }
        case 'UPSERT_DRIVER':
            return {
                ...state,
                drivers: state.drivers.map(d => d.id === action.driver.id ? action.driver : d),
            };

        // Legacy optimistic actions (still used by tests via the reducer directly)
        case 'CREATE_ORDER': {
            const now = ts();
            const order: Order = {
                ...action.order,
                id: `ORD-${uid()}`,
                status: 'Created',
                createdAt: now,
                updatedAt: now,
            };
            const auditEntry: AuditEntry = {
                id: uid(),
                userId: action.order.createdBy,
                role: 'operations',
                action: 'CREATE_ORDER',
                details: `Created ${order.id} for ${order.clientName}`,
                timestamp: now,
            };
            return { ...state, orders: [order, ...state.orders], audit: [auditEntry, ...state.audit] };
        }
        case 'UPDATE_ORDER_STATUS': {
            const orders = state.orders.map(o =>
                o.id === action.orderId
                    ? { ...o, status: action.status, updatedAt: ts(), ...(action.extra || {}) }
                    : o
            );
            const user = state.currentUser;
            const auditEntry: AuditEntry = {
                id: uid(),
                userId: user?.name ?? 'System',
                role: user?.role ?? 'operations',
                action: `STATUS_${action.status.toUpperCase()}`,
                details: `Order ${action.orderId} → ${action.status}`,
                timestamp: ts(),
            };
            return { ...state, orders, audit: [auditEntry, ...state.audit] };
        }
        case 'ASSIGN_DRIVER': {
            const orders = state.orders.map(o =>
                o.id === action.orderId
                    ? { ...o, driverId: action.driverId, status: 'Dispatched' as OrderStatus, updatedAt: ts() }
                    : o
            );
            const drivers = state.drivers.map(d =>
                d.id === action.driverId ? { ...d, available: false } : d
            );
            const driver = state.drivers.find(d => d.id === action.driverId);
            const user = state.currentUser;
            const auditEntry: AuditEntry = {
                id: uid(),
                userId: user?.name ?? 'System',
                role: user?.role ?? 'dispatcher',
                action: 'ASSIGN_DRIVER',
                details: `Assigned ${driver?.name ?? action.driverId} to ${action.orderId} → Dispatched`,
                timestamp: ts(),
            };
            return { ...state, orders, drivers, audit: [auditEntry, ...state.audit] };
        }
        case 'UPLOAD_POD': {
            const orders = state.orders.map(o =>
                o.id === action.orderId ? { ...o, podPhoto: action.photo } : o
            );
            return { ...state, orders };
        }
        case 'UPDATE_DRIVER_LOCATION': {
            const drivers = state.drivers.map(d =>
                d.id === action.driverId ? { ...d, lat: action.lat, lng: action.lng } : d
            );
            return { ...state, drivers };
        }

        default:
            return state;
    }
}

// ─── Context ──────────────────────────────────────────────────────────────────

type CtxType = {
    state: State;
    dispatch: React.Dispatch<Action>;
    apiCreateOrder: (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void>;
    apiUpdateStatus: (orderId: string, status: OrderStatus, billingAmount?: number) => Promise<void>;
    apiAssignDriver: (orderId: string, driverId: string) => Promise<void>;
    apiUploadPod: (orderId: string, photo: string) => Promise<void>;
    apiUpdateDriverLocation: (driverId: string, lat: number, lng: number) => Promise<void>;
    apiCancelOrder: (orderId: string, reason: string) => Promise<void>;
    apiSetPriority: (orderId: string, priority: string) => Promise<void>;
    apiSetNotes: (orderId: string, notes: string) => Promise<void>;
    apiUnassignDriver: (orderId: string) => Promise<void>;
    apiMarkTransit: (orderId: string) => Promise<void>;
    apiSetDeliveryNotes: (orderId: string, notes: string) => Promise<void>;
    apiSetBilling: (orderId: string, amount: number) => Promise<void>;
    apiSetPayment: (orderId: string, paymentStatus: string) => Promise<void>;
    apiUpdateStock: (warehouseId: string, itemName: string, qty: number) => Promise<void>;
    apiAddStockItem: (warehouseId: string, itemName: string, qty: number, unit: string) => Promise<void>;
    refreshAll: () => Promise<void>;
};

const AppContext = createContext<CtxType | null>(null);

/** seedData: pre-populated state for unit tests (avoids live API calls in jsdom) */
export function AppProvider({ children, seedData }: { children: ReactNode; seedData?: Partial<State> }) {
    const [state, dispatch] = useReducer(reducer, makeInitialState(seedData));
    const isTest = !!seedData; // skip API fetch when seed data is injected

    const refreshAll = async () => {
        if (isTest) return;
        try {
            const [orders, drivers, warehouses, audit] = await Promise.all([
                ordersApi.getAll(),
                driversApi.getAll(),
                warehousesApi.getAll(),
                auditApi.getAll(),
            ]);
            dispatch({ type: 'SET_ORDERS', orders });
            dispatch({ type: 'SET_DRIVERS', drivers });
            dispatch({ type: 'SET_WAREHOUSES', warehouses });
            dispatch({ type: 'SET_AUDIT', audit });
        } catch {
            // Backend not available — silently keep empty state
        }
    };

    // Load data on mount
    useEffect(() => {
        refreshAll();
    }, []);

    // ─── Async API helpers ────────────────────────────────────────────────────

    const apiCreateOrder = async (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
        if (isTest) {
            dispatch({ type: 'CREATE_ORDER', order: data as any });
            return;
        }
        await ordersApi.create({
            ...data,
            userName: state.currentUser?.name ?? data.createdBy,
            userRole: state.currentUser?.role ?? 'operations',
        });
        await refreshAll();
    };

    const apiUpdateStatus = async (orderId: string, status: OrderStatus, billingAmount?: number) => {
        if (isTest) {
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { billingAmount } });
            return;
        }
        await ordersApi.updateStatus(orderId, status, billingAmount, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiAssignDriver = async (orderId: string, driverId: string) => {
        if (isTest) {
            dispatch({ type: 'ASSIGN_DRIVER', orderId, driverId });
            return;
        }
        await ordersApi.assignDriver(orderId, driverId, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiUploadPod = async (orderId: string, photo: string) => {
        if (isTest) {
            dispatch({ type: 'UPLOAD_POD', orderId, photo });
            return;
        }
        await ordersApi.uploadPod(orderId, photo);
        await refreshAll();
    };

    const apiUpdateDriverLocation = async (driverId: string, lat: number, lng: number) => {
        if (isTest) {
            dispatch({ type: 'UPDATE_DRIVER_LOCATION', driverId, lat, lng });
            return;
        }
        await driversApi.updateLocation(driverId, lat, lng);
        await refreshAll();
    };

    // New Operations endpoints
    const apiCancelOrder = async (orderId: string, reason: string) => {
        if (isTest) {
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status: 'Cancelled', extra: { cancelReason: reason } });
            return;
        }
        await ordersApi.cancelOrder(orderId, reason, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiSetPriority = async (orderId: string, priority: string) => {
        if (isTest) {
            const status = state.orders.find(o => o.id === orderId)?.status || 'Created';
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { priority } });
            return;
        }
        await ordersApi.setPriority(orderId, priority, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiSetNotes = async (orderId: string, notes: string) => {
        if (isTest) {
            const status = state.orders.find(o => o.id === orderId)?.status || 'Created';
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { notes } });
            return;
        }
        await ordersApi.setNotes(orderId, notes, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    // New Dispatcher endpoints
    const apiUnassignDriver = async (orderId: string) => {
        if (isTest) {
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status: 'Processing', extra: { driverId: undefined } });
            return;
        }
        await ordersApi.unassignDriver(orderId, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    // New Driver endpoints
    const apiMarkTransit = async (orderId: string) => {
        if (isTest) {
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status: 'In Transit' });
            return;
        }
        await ordersApi.markTransit(orderId, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiSetDeliveryNotes = async (orderId: string, notes: string) => {
        if (isTest) {
            const status = state.orders.find(o => o.id === orderId)?.status || 'Created';
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { deliveryNotes: notes } });
            return;
        }
        await ordersApi.setDeliveryNotes(orderId, notes, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    // New Finance endpoints
    const apiSetBilling = async (orderId: string, amount: number) => {
        if (isTest) {
            const status = state.orders.find(o => o.id === orderId)?.status || 'Created';
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { billingAmount: amount } });
            return;
        }
        await ordersApi.setBilling(orderId, amount, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    const apiSetPayment = async (orderId: string, paymentStatus: string) => {
        if (isTest) {
            const status = state.orders.find(o => o.id === orderId)?.status || 'Created';
            dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status, extra: { paymentStatus } });
            return;
        }
        await ordersApi.setPayment(orderId, paymentStatus, state.currentUser?.name, state.currentUser?.role);
        await refreshAll();
    };

    // New Warehouse endpoints
    const apiUpdateStock = async (warehouseId: string, itemName: string, qty: number) => {
        if (isTest) return;
        await warehousesApi.updateStock(warehouseId, itemName, qty);
        await refreshAll();
    };

    const apiAddStockItem = async (warehouseId: string, itemName: string, qty: number, unit: string) => {
        if (isTest) return;
        await warehousesApi.addStockItem(warehouseId, itemName, qty, unit);
        await refreshAll();
    };

    return (
        <AppContext.Provider value={{
            state, dispatch,
            apiCreateOrder, apiUpdateStatus, apiAssignDriver,
            apiUploadPod, apiUpdateDriverLocation, refreshAll,
            apiCancelOrder, apiSetPriority, apiSetNotes, apiUnassignDriver,
            apiMarkTransit, apiSetDeliveryNotes, apiSetBilling, apiSetPayment,
            apiUpdateStock, apiAddStockItem,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be inside AppProvider');
    return ctx;
}
