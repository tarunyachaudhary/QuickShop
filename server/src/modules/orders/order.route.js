import express from 'express';

import {
    createOrder,
    getOrderById
}
    from '../orders/order.conroller.js'
import { validate } from '../../middlewares/validate.middleware.js';
import authUser from '../../middlewares/auth.middleware.js';
import { createOrderSchema } from './order.schema.js';

const router = express.Router();

router.post(
    '/',
    authUser,
    validate(createOrderSchema),
    createOrder
)