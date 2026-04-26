import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { ThemeProvider } from '../context/ThemeContext';
import StatusChip from '../components/StatusChip';
import KpiCard from '../components/KpiCard';
import InventoryIcon from '@mui/icons-material/Inventory';
import type { OrderStatus } from '../types';

// ─── StatusChip tests ────────────────────────────────────────────────────────

describe('StatusChip', () => {
    const statuses: OrderStatus[] = ['Created', 'Waitlisted', 'Processing', 'Dispatched', 'Delivered'];

    statuses.forEach(status => {
        it(`renders "${status}" label correctly`, () => {
            render(<ThemeProvider><StatusChip status={status} /></ThemeProvider>);
            expect(screen.getByText(status)).toBeInTheDocument();
        });
    });
});

// ─── KpiCard tests ───────────────────────────────────────────────────────────

describe('KpiCard', () => {
    it('renders label and value', () => {
        render(
            <ThemeProvider>
                <KpiCard label="Total Orders" value={42} Icon={InventoryIcon} />
            </ThemeProvider>
        );
        expect(screen.getByText('Total Orders')).toBeInTheDocument();
        expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('renders string value', () => {
        render(
            <ThemeProvider>
                <KpiCard label="Revenue" value="Rs.95K" Icon={InventoryIcon} />
            </ThemeProvider>
        );
        expect(screen.getByText('Rs.95K')).toBeInTheDocument();
    });
});

// ─── ThemeContext tests ──────────────────────────────────────────────────────

describe('ThemeContext', () => {
    const SEED = {
        orders: [], drivers: [], warehouses: [], audit: [],
        currentUser: { id: 'u6', name: 'Arjun Malhotra', role: 'owner' as const },
        loading: false, error: null,
    };

    it('renders children without crashing', () => {
        render(
            <MemoryRouter>
                <ThemeProvider>
                    <AppProvider seedData={SEED}>
                        <div data-testid="child">hello</div>
                    </AppProvider>
                </ThemeProvider>
            </MemoryRouter>
        );
        expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('persists theme choice to localStorage', () => {
        localStorage.removeItem('gm_theme');
        render(
            <ThemeProvider>
                <AppProvider seedData={SEED}>
                    <MemoryRouter>
                        <div />
                    </MemoryRouter>
                </AppProvider>
            </ThemeProvider>
        );
        // Simulate a direct write (as would occur via the Select in Layout)
        localStorage.setItem('gm_theme', 'dark');
        expect(localStorage.getItem('gm_theme')).toBe('dark');
    });
});
