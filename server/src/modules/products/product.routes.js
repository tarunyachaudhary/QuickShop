import express from 'express';
import restrictTo from '../../middlewares/authorize.middleware.js';
import authUser from '../../middlewares/auth.middleware.js';

// middlewares import
import {
    validate,
    validateQuery,
    validateParams
} from '../../middlewares/validate.middleware.js'

// schemas imports
import {
    createProductSchema,
    updateProductSchema,
    getProductsQuerySchema,
    productIdSchema
} from './product.schema.js';

// controllers imports
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from "./product.controller.js";
import authLimiter from '../../middlewares/authRateLimit.middleware.js';

const router = express.Router();

// create product route
router.post(
    '/',
    authLimiter,
    authUser,
    restrictTo('admin'),
    validate(createProductSchema),
    createProduct
);
// get products route
router.get(
    '/',
    validateQuery(getProductsQuerySchema),
    getProducts
);
// get product by id route
router.get(
    '/:id',
    validateParams(productIdSchema),
    getProductById
);
// update product by id
router.patch(
    '/:id',
    authUser,
    restrictTo('admin'),
    validateParams(productIdSchema),
    validate(updateProductSchema),
    updateProduct
);
// delete product by id
router.delete(
    '/:id',
    authUser,
    restrictTo('admin'),
    validateParams(productIdSchema),
    deleteProduct
);

export default router;