import { z } from 'zod';

// user registration validation schema
export const userRegisterSchema = z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8),
}).strict();

// user login validation schema
export const userLoginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password:z.string()
}).strict();