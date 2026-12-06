import { z } from 'zod';
export const reviewInput = z
  .object({
    authorName: z
      .string()
      .trim()
      .min(2, 'Tên hiển thị cần ít nhất 2 ký tự')
      .max(40),
    rating: z.number().int().min(1).max(5),
    content: z.string().trim().min(10, 'Hãy viết ít nhất 10 ký tự').max(2000),
    consent: z.literal(true, { error: 'Bạn cần đồng ý công khai đánh giá' }),
  })
  .strict();
export const reviewEditInput = reviewInput.extend({
  version: z.number().int().positive(),
});
export type ReviewItem = {
  _count?: { likes: number };
  id: string;
  authorName: string;
  rating: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  published: boolean;
};
export type ReviewSnapshot = {
  revision: number;
  total: number;
  average: number | null;
  distribution: { rating: number; count: number }[];
  items: ReviewItem[];
};
