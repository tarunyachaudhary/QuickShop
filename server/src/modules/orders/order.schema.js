import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const createOrderSchema = z.object({
    products: z.array(
        z.object({
            product: z.string().regex(
                objectIdRegex,
                'Invalid product ID!'
            ),
            quantity: z.number().int().min(
                1,
                'Quantity must be at least 1'
            )
        }).strict()
    ).min(1, 'Order must contain at least one product!')
}).strict();

export const orderParamsSchema = z.object({
    id: z.string().regex(
        objectIdRegex,
        'Invalid order ID!'
    )
}).strict();

export const updateOrderStatusSchema = z.object({
    status: z.enum([
        'confirmed',
        'shipped',
        'delivered'
    ])
}).strict();

// order pagination schema 
export const orderPaginationSchema = z.object({
    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(50)
        .default(10)
}).strict();

// admin query validation schema
export const adminOrderQuerySchema = z.object({
    status: z.enum([
        'pending',
        'confirmed',
        'shipped',
        'delivered',
        'cancelled'
    ]).optional(),

    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),
    
    limit: z.coerce.number()
        .int()
        .min(1)
        .max(50)
        .default(20)
}).strict();
