import express from 'express';

// custom validators
// import { validateCreateProduct, validateUpdateProduct } from '../../validators/product.validator.js';

import {
    validate,
    validateQuery,
    validateParams
} from '../../middlewares/validate.middleware.js'
import {
    createProductSchema,
    updateProductSchema,
    getProductsQuerySchema,
    productIdSchema
} from './product.schema.js';

// controllers
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from "./product.controller.js";

const router = express.Router();


// routes
router.post('/',validate(createProductSchema), createProduct);
router.get('/',validateQuery(getProductsQuerySchema),getProducts);
router.get('/:id',validateParams(productIdSchema), getProductById);
router.patch('/:id',validateParams(productIdSchema),validate(updateProductSchema), updateProduct);
router.delete('/:id',validateParams(productIdSchema),deleteProduct)



export default router;