/**
 * tests/AppContext.test.tsx
 * Unit tests for the AppContext reducer — covers state transitions for
 * all key actions: LOGIN, LOGOUT, CREATE_ORDER, UPDATE_ORDER_STATUS,
 * ASSIGN_DRIVER, UPLOAD_POD, UPDATE_DRIVER_LOCATION.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
    AppProvider, useApp, DEMO_USERS,
    INITIAL_ORDERS, INITIAL_DRIVERS, INITIAL_WAREHOUSES, INITIAL_AUDIT,
} from '../context/AppContext';
import { MemoryRouter } from 'react-router-dom';

// ─── Seed data for tests ──────────────────────────────────────────────────────

const SEED = {
    orders: INITIAL_ORDERS,
    drivers: INITIAL_DRIVERS,
    warehouses: INITIAL_WAREHOUSES,
    audit: INITIAL_AUDIT,
};

// ─── Helper: minimal component to read state ──────────────────────────────────

function StateReader() {
    const { state } = useApp();
    return (
        <div>
            <span data-testid="order-count">{state.orders.length}</span>
            <span data-testid="user">{state.currentUser?.name ?? 'none'}</span>
            <span data-testid="audit-count">{state.audit.length}</span>
            <span data-testid="driver-count">{state.drivers.length}</span>
        </div>
    );
}

function renderWithProviders(ui: React.ReactNode) {
    return render(
        <MemoryRouter>
            <AppProvider seedData={SEED}>{ui}</AppProvider>
        </MemoryRouter>
    );
}

function ActionHarness() {
    const { state, dispatch } = useApp();
    const order3 = state.orders.find(o => o.id === 'ORD-003');
    const order2 = state.orders.find(o => o.id === 'ORD-002');
    const order4 = state.orders.find(o => o.id === 'ORD-004');
    const driver3 = state.drivers.find(d => d.id === 'd3');
    const driver1 = state.drivers.find(d => d.id === 'd1');
    const latestOrder = state.orders[0];
    const latestAudit = state.audit[0];

    return (
        <div>
            <button onClick={() => dispatch({ type: 'LOGIN', user: DEMO_USERS[0] })}>login-ops</button>
            <button onClick={() => dispatch({ type: 'LOGOUT' })}>logout</button>
            <button onClick={() => dispatch({
                type: 'CREATE_ORDER',
                order: {
                    clientName: 'Unit Test Client',
                    originWarehouse: 'Mohali Hub',
                    destination: 'Amritsar',
                    items: 'Paint Drums',
                    quantity: 2,
                    createdBy: 'Meera Nair',
                },
            })}>create-order</button>
            <button onClick={() => dispatch({
                type: 'UPDATE_ORDER_STATUS',
                orderId: 'ORD-003',
                status: 'Delivered',
                extra: { billingAmount: 25000 },
            })}>deliver-order-3</button>
            <button onClick={() => dispatch({
                type: 'ASSIGN_DRIVER',
                orderId: 'ORD-004',
                driverId: 'd3',
            })}>assign-driver-d3</button>
            <button onClick={() => dispatch({
                type: 'UPLOAD_POD',
                orderId: 'ORD-002',
                photo: 'data:image/png;base64,abc123',
            })}>upload-pod-order-2</button>
            <button onClick={() => dispatch({
                type: 'UPDATE_DRIVER_LOCATION',
                driverId: 'd1',
                lat: 30.9,
                lng: 76.9,
            })}>move-driver-d1</button>

            <span data-testid="current-role">{state.currentUser?.role ?? 'none'}</span>
            <span data-testid="order-count-live">{state.orders.length}</span>
            <span data-testid="order-3-status">{order3?.status ?? 'missing'}</span>
            <span data-testid="order-3-billing">{String(order3?.billingAmount ?? 0)}</span>
            <span data-testid="order-4-status">{order4?.status ?? 'missing'}</span>
            <span data-testid="order-4-driver">{order4?.driverId ?? 'none'}</span>
            <span data-testid="driver-3-available">{String(driver3?.available ?? true)}</span>
            <span data-testid="order-2-pod">{order2?.podPhoto ?? 'none'}</span>
            <span data-testid="driver-1-lat">{String(driver1?.lat ?? 0)}</span>
            <span data-testid="driver-1-lng">{String(driver1?.lng ?? 0)}</span>
            <span data-testid="latest-order-client">{latestOrder?.clientName ?? 'none'}</span>
            <span data-testid="latest-order-status">{latestOrder?.status ?? 'none'}</span>
            <span data-testid="latest-audit-user">{latestAudit?.userId ?? 'none'}</span>
            <span data-testid="latest-audit-action">{latestAudit?.action ?? 'none'}</span>
        </div>
    );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AppContext — initial state', () => {
    it('loads with pre-seeded orders', () => {
        renderWithProviders(<StateReader />);
        // 7 seed orders
        expect(+screen.getByTestId('order-count').textContent!).toBeGreaterThanOrEqual(7);
    });

    it('starts with no logged-in user', () => {
        renderWithProviders(<StateReader />);
        expect(screen.getByTestId('user').textContent).toBe('none');
    });

    it('has 5 drivers pre-seeded', () => {
        renderWithProviders(<StateReader />);
        expect(+screen.getByTestId('driver-count').textContent!).toBe(5);
    });
});

describe('DEMO_USERS', () => {
    it('has exactly 6 demo users, one per role', () => {
        const roles = DEMO_USERS.map(u => u.role);
        expect(roles).toContain('operations');
        expect(roles).toContain('warehouse');
        expect(roles).toContain('dispatcher');
        expect(roles).toContain('driver');
        expect(roles).toContain('finance');
        expect(roles).toContain('owner');
        expect(DEMO_USERS).toHaveLength(6);
    });

    it('driver user has a driverId set', () => {
        const driver = DEMO_USERS.find(u => u.role === 'driver');
        expect(driver?.driverId).toBeTruthy();
    });
});

describe('AppContext reducer actions', () => {
    it('handles login and logout', () => {
        render(<MemoryRouter><AppProvider seedData={SEED}><ActionHarness /></AppProvider></MemoryRouter>);
        fireEvent.click(screen.getByRole('button', { name: 'login-ops' }));
        expect(screen.getByTestId('current-role').textContent).toBe('operations');

        fireEvent.click(screen.getByRole('button', { name: 'logout' }));
        expect(screen.getByTestId('current-role').textContent).toBe('none');
    });

    it('creates a new order with Created status at the top', () => {
        render(<MemoryRouter><AppProvider seedData={SEED}><ActionHarness /></AppProvider></MemoryRouter>);
        const before = Number(screen.getByTestId('order-count-live').textContent);

        fireEvent.click(screen.getByRole('button', { name: 'create-order' }));

        const after = Number(screen.getByTestId('order-count-live').textContent);
        expect(after).toBe(before + 1);
        expect(screen.getByTestId('latest-order-client').textContent).toBe('Unit Test Client');
        expect(screen.getByTestId('latest-order-status').textContent).toBe('Created');
        expect(screen.getByTestId('latest-audit-action').textContent).toBe('CREATE_ORDER');
    });

    it('updates order status and uses System audit actor when no user is logged in', () => {
        render(<MemoryRouter><AppProvider seedData={SEED}><ActionHarness /></AppProvider></MemoryRouter>);

        fireEvent.click(screen.getByRole('button', { name: 'deliver-order-3' }));

        expect(screen.getByTestId('order-3-status').textContent).toBe('Delivered');
        expect(screen.getByTestId('order-3-billing').textContent).toBe('25000');
        expect(screen.getByTestId('latest-audit-user').textContent).toBe('System');
        expect(screen.getByTestId('latest-audit-action').textContent).toBe('STATUS_DELIVERED');
    });

    it('assigns a driver and marks that driver unavailable', () => {
        render(<MemoryRouter><AppProvider seedData={SEED}><ActionHarness /></AppProvider></MemoryRouter>);

        fireEvent.click(screen.getByRole('button', { name: 'assign-driver-d3' }));

        expect(screen.getByTestId('order-4-status').textContent).toBe('Dispatched');
        expect(screen.getByTestId('order-4-driver').textContent).toBe('d3');
        expect(screen.getByTestId('driver-3-available').textContent).toBe('false');
        expect(screen.getByTestId('latest-audit-action').textContent).toBe('ASSIGN_DRIVER');
    });

    it('uploads pod photo and updates driver location', () => {
        render(<MemoryRouter><AppProvider seedData={SEED}><ActionHarness /></AppProvider></MemoryRouter>);

        fireEvent.click(screen.getByRole('button', { name: 'upload-pod-order-2' }));
        expect(screen.getByTestId('order-2-pod').textContent).toBe('data:image/png;base64,abc123');

        fireEvent.click(screen.getByRole('button', { name: 'move-driver-d1' }));
        expect(screen.getByTestId('driver-1-lat').textContent).toBe('30.9');
        expect(screen.getByTestId('driver-1-lng').textContent).toBe('76.9');
    });
});
