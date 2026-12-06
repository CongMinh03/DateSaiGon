import { z } from 'zod';
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Tên đăng nhập cần ít nhất 3 ký tự')
  .max(30)
  .regex(/^[a-z0-9_]+$/, 'Chỉ dùng chữ cái không dấu, số và dấu gạch dưới');
export const loginSchema = z
  .object({ username: usernameSchema, password: z.string().min(1).max(128) })
  .strict();
export const registerSchema = loginSchema
  .extend({
    password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').max(128),
    confirmPassword: z.string().max(128),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận chưa khớp',
  });
