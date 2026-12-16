import { z } from 'zod';
export const safeUrl = z
  .url()
  .max(1500)
  .refine((value) => {
    const u = new URL(value);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[|0\.)/i.test(u.hostname)
    );
  }, 'URL phải là HTTPS công khai');
const localImage = z.string().regex(/^\/uploads\/[A-Za-z0-9._/-]+$/, 'Ảnh local phải nằm trong /uploads');
export const filtersSchema = z.object({
  q: z.string().trim().max(100).transform(v => v.replace(/\s+/g, ' ')).default(''),
  area: z.string().max(100).default(''),
  category: z.string().max(100).default(''),
  activity: z.string().max(100).optional(),
  activityId: z.string().max(100).optional(),
  budget: z.preprocess(
    value => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.coerce.number().int().min(0).max(100000000).optional(),
  ),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  indoor: z.preprocess(value => value === '' ? undefined : value, z.enum(['true', 'false']).optional()),
  exclude: z.array(z.string().max(100)).max(20).default([]),
  recent: z.array(z.string().max(100)).max(20).default([]),
});
export const placeInput = z
  .object({
    name: z.string().trim().min(2).max(150),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(120),
    description: z.string().min(10).max(5000),
    address: z.string().min(5).max(250),
    area: z.string().min(2).max(100),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    priceMin: z.number().int().min(0).max(100000000).nullable(),
    priceMax: z.number().int().min(0).max(100000000).nullable(),
    priceUnit: z.enum(['PERSON', 'COUPLE', 'VISIT', 'HOUR', 'NIGHT']),
    durationMinutes: z.number().int().min(15).max(1440),
    activityIds: z.array(z.string().min(1).max(100)).min(1).max(10),
    sourceUrl: safeUrl.optional(),
    licenseInformation: z
      .string()
      .max(1000)
      .default('Chờ kiểm tra quyền sử dụng'),
    imageUrl: z.union([safeUrl, localImage]).nullable().optional(),
    openingHours: z
      .record(
        z.string().regex(/^[0-6]$/),
        z
          .object({
            open: z.number().int().min(0).max(1439),
            close: z.number().int().min(1).max(2880),
          })
          .refine((v) => v.close > v.open),
      )
      .optional(),
  })
  .refine(
    (v) =>
      v.priceMin === null || v.priceMax === null || v.priceMax >= v.priceMin,
    'Khoảng giá không hợp lệ',
  )
  .refine(
    (v) => Boolean(v.sourceUrl || v.imageUrl),
    'Cần imageUrl hoặc sourceUrl để lưu nguồn dữ liệu',
  );
