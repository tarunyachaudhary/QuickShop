import { z } from 'zod';

// create product schema
export const createProductSchema = z.object({
    name: z.string().trim().min(1),
    price: z.number().min(1),
    stock: z.number().min(0),
    category: z.string().trim().min(1),
    description: z.string().trim().optional()
}).strict();

// update product schema
export const updateProductSchema = z.object({
    name: z.string().trim().min(1).optional(),
    price: z.number().min(1).optional(),
    stock: z.number().min(0).optional(),
    category: z.string().trim().min(1).optional(),
    description: z.string().trim().optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    {
        message:'At least one field is provided!'
    }
);

// get all or requried products schema 
export const getProductsQuerySchema = z.object({
    category: z.string().trim().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    sort: z.enum(['price_asc', 'price_desc']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
}).strict().refine(
    (data) =>
        data.minPrice === undefined ||
        data.maxPrice === undefined ||
        data.minPrice <= data.maxPrice,
    {
        message: 'Minimum price cannot exceed maximum price!',
        path: ['maxPrice']
    }
        
);
// validate product Id schema
export const productIdSchema = z.object({
    id: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        'invalid mongodb objectId!'
    )
}).strict();