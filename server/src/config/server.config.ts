import path from 'path';

/**
 * Central server configuration.
 * All values read from environment variables with safe defaults.
 * No hardcoded constants outside this file.
 */
export const SERVER_CONFIG = {
    port: Number(process.env.PORT ?? 3001),
    dbPath: process.env.DB_PATH ?? path.resolve(__dirname, '../../data/greenmoon.db'),
    allowedOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(','),
    apiPrefix: '/api',
} as const;
