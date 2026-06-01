import { z } from 'zod';

export const RegisterSchema = z.object({
    username: z.string().min(3).max(20),
    email: z.string().email(),
    gender: z.enum(['male', 'female', 'other']).optional(),
    birth_date: z.string().optional(),
    password: z.string().min(8),
});

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export type RegisterDTO = z.infer<typeof RegisterSchema>;
export type LoginDTO = z.infer<typeof LoginSchema>;