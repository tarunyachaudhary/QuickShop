
import { z } from 'zod';

export const createOrderSchema = z.object({
    products: z.array(
        z.object({
            product: z.string().trim().min(1, 'Product id is requied!'),
            quantity: z.number().int().min(1, 'Quantity must be at least 1')
        }).strict()
    ).min(1, 'Order must contain at least one product!')
}).strict();

