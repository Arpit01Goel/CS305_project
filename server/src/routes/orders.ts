import { Router } from 'express';
import type { OrderController } from '../controllers/OrderController';

export function createOrderRouter(controller: OrderController): Router {
    const router = Router();
    router.get('/stats', controller.getStats);
    router.get('/', controller.getAll);
    router.post('/', controller.create);
    router.patch('/:orderId/status', controller.updateStatus);
    router.patch('/:orderId/pod', controller.uploadPod);
    router.patch('/:orderId/unassign', controller.unassignDriver);
    router.patch('/:orderId/cancel', controller.cancel);
    router.patch('/:orderId/priority', controller.setPriority);
    router.patch('/:orderId/notes', controller.setNotes);
    router.patch('/:orderId/transit', controller.markTransit);
    router.patch('/:orderId/delivery-notes', controller.setDeliveryNotes);
    router.patch('/:orderId/billing', controller.setBilling);
    router.patch('/:orderId/payment', controller.setPayment);
    return router;
}
