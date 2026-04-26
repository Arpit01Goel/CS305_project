import type { Role, OrderStatus } from '../types';

/**
 * app.config.ts — Single source of truth for all frontend constants.
 * No hardcoding anywhere else in the application.
 */

export const APP_CONFIG = {
    name: 'Green Moon',
    tagline: 'Delivery Workflow Portal',
    pdfFilenamePrefix: 'green-moon',
    /** Base URL for API calls. In development, Vite proxies /api to the backend. */
    apiBase: import.meta.env.VITE_API_BASE ?? '',
    /** Location simulation center (Chandigarh area) */
    locationSeed: { lat: 30.72, lng: 76.78, jitter: 0.04 },
    locationIntervalMs: 3000,
} as const;

export const ROLE_LABELS: Record<Role, string> = {
    operations: 'Operations',
    warehouse: 'Warehouse',
    dispatcher: 'Dispatcher',
    driver: 'Truck Driver',
    finance: 'Finance',
    owner: 'Owner',
};

export const ROLE_PATHS: Record<Role, string> = {
    operations: '/operations',
    warehouse: '/warehouse',
    dispatcher: '/dispatcher',
    driver: '/driver',
    finance: '/finance',
    owner: '/owner',
};

export const ROLE_DEMO_USERNAMES: Record<Role, string> = {
    operations: 'meera',
    warehouse: 'vinod',
    dispatcher: 'ramesh',
    driver: 'rajan',
    finance: 'priya',
    owner: 'arjun',
};

export const DEMO_PASSWORD = 'demo123';

export const ORDER_STATUSES: OrderStatus[] = [
    'Created',
    'Waitlisted',
    'Processing',
    'Dispatched',
    'Delivered',
];

export const PENDING_STATUSES: OrderStatus[] = ['Created', 'Waitlisted', 'Processing'];

export const BILLING_AMOUNT_MIN = 15000;
export const BILLING_AMOUNT_RANGE = 30000;

/** Sidebar navigation config per role */
export const ROLE_NAV_CONFIG: Record<Role, { label: string; path: string }[]> = {
    operations: [
        { label: 'Dashboard', path: '/operations' },
        { label: 'All Orders', path: '/operations/orders' },
    ],
    warehouse: [
        { label: 'Dashboard', path: '/warehouse' },
        { label: 'Incoming Orders', path: '/warehouse/orders' },
    ],
    dispatcher: [
        { label: 'Dashboard', path: '/dispatcher' },
        { label: 'Driver Directory', path: '/dispatcher/drivers' },
    ],
    driver: [
        { label: 'My Deliveries', path: '/driver' },
    ],
    finance: [
        { label: 'Dashboard', path: '/finance' },
        { label: 'Order Summary', path: '/finance/orders' },
    ],
    owner: [
        { label: 'Dashboard', path: '/owner' },
        { label: 'Audit Trail', path: '/owner/audit' },
    ],
};

export const MONTHLY_CHART_DATA: { month: string; deliveries: number }[] = [
    { month: 'Oct', deliveries: 95 },
    { month: 'Nov', deliveries: 118 },
    { month: 'Dec', deliveries: 142 },
    { month: 'Jan', deliveries: 107 },
    { month: 'Feb', deliveries: 130 },
    { month: 'Mar', deliveries: 156 },
];

export const THEME_STORAGE_KEY = 'gm_theme';
