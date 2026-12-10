
import express from 'express';

// Controllers
import {
    createOrder,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    getMyOrders,
    getAllOrders
} from './order.controller.js';

// Middlewares
import {
    validate,
    validateParams,
    validateQuery
} from '../../middlewares/validate.middleware.js';

import authUser from '../../middlewares/auth.middleware.js';
import restrictTo from '../../middlewares/authorize.middleware.js';

// Schemas
import {
    createOrderSchema,
    orderParamsSchema,
    updateOrderStatusSchema,
    orderPaginationSchema,
    adminOrderQuerySchema
} from './order.schema.js';
import authLimiter from '../../middlewares/authRateLimit.middleware.js';

const router = express.Router();

// Create order
router.post(
    '/',
    authLimiter,
    authUser,
    validate(createOrderSchema),
    createOrder
);

// fet all the order details (admin only)
router.get(
    '/admin',
    authUser,
    restrictTo('admin'),
    validateQuery(adminOrderQuerySchema),
    getAllOrders

);

// Get order by ID
router.get(
    '/:id',
    authUser,
    validateParams(orderParamsSchema),
    getOrderById
);

// Cancel order
router.patch(
    '/:id/cancel',
    authUser,
    validateParams(orderParamsSchema),
    cancelOrder
);

// Update order status (admin only)
router.patch(
    '/:id/status',
    authUser,
    restrictTo('admin'),
    validateParams(orderParamsSchema),
    validate(updateOrderStatusSchema),
    updateOrderStatus
);

// get my order 
router.get(
    '/',
    authUser,
    validateQuery(orderPaginationSchema),
    getMyOrders
)



export default router;
