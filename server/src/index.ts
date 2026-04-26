import express from 'express';
import cors from 'cors';

import { SERVER_CONFIG } from './config/server.config';
import db from './db/database';
import { seedIfEmpty } from './db/seed';

// Repositories
import { OrderRepository } from './repositories/OrderRepository';
import { DriverRepository } from './repositories/DriverRepository';
import { WarehouseRepository } from './repositories/WarehouseRepository';
import { AuditRepository } from './repositories/AuditRepository';
import { UserRepository } from './repositories/UserRepository';

// Services
import { OrderService } from './services/OrderService';
import { DriverService } from './services/DriverService';
import { WarehouseService } from './services/WarehouseService';
import { AuditService } from './services/AuditService';
import { AuthService } from './services/AuthService';

// Controllers
import { OrderController } from './controllers/OrderController';
import { DriverController } from './controllers/DriverController';
import { WarehouseController } from './controllers/WarehouseController';
import { AuditController } from './controllers/AuditController';
import { AuthController } from './controllers/AuthController';

// Routes
import { createOrderRouter } from './routes/orders';
import { createDriverRouter } from './routes/drivers';
import { createWarehouseRouter } from './routes/warehouses';
import { createAuditRouter } from './routes/audit';
import { createAuthRouter } from './routes/auth';

// Middleware
import { errorHandler } from './middleware/errorHandler';

// ─── Bootstrap ────────────────────────────────────────────────────────────────

seedIfEmpty(db);

// ─── Dependency Injection (manual composition root) ───────────────────────────

const orderRepo = new OrderRepository(db);
const driverRepo = new DriverRepository(db);
const warehouseRepo = new WarehouseRepository(db);
const auditRepo = new AuditRepository(db);
const userRepo = new UserRepository(db);

const orderService = new OrderService(orderRepo, auditRepo);
const driverService = new DriverService(driverRepo);
const warehouseService = new WarehouseService(warehouseRepo);
const auditService = new AuditService(auditRepo);
const authService = new AuthService(userRepo);

const orderController = new OrderController(orderService);
const driverController = new DriverController(driverService);
const warehouseController = new WarehouseController(warehouseService);
const auditController = new AuditController(auditService);
const authController = new AuthController(authService);

// ─── Express Application ──────────────────────────────────────────────────────

const app = express();

app.use(cors({ origin: SERVER_CONFIG.allowedOrigins }));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get(`${SERVER_CONFIG.apiPrefix}/health`, (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use(`${SERVER_CONFIG.apiPrefix}/auth`, createAuthRouter(authController));
app.use(`${SERVER_CONFIG.apiPrefix}/orders`, createOrderRouter(orderController));
app.use(`${SERVER_CONFIG.apiPrefix}/drivers`, createDriverRouter(driverController));
app.use(`${SERVER_CONFIG.apiPrefix}/warehouses`, createWarehouseRouter(warehouseController));
app.use(`${SERVER_CONFIG.apiPrefix}/audit`, createAuditRouter(auditController));

// Centralised error handling (must be last)
app.use(errorHandler);

app.listen(SERVER_CONFIG.port, () => {
    console.log(`[Server] Green Moon API listening on http://localhost:${SERVER_CONFIG.port}`);
    console.log(`[Server] Health: http://localhost:${SERVER_CONFIG.port}${SERVER_CONFIG.apiPrefix}/health`);
});
