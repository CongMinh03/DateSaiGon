import { createHash } from 'node:crypto';
import { db } from '@/lib/prisma';
import { placeInput } from '@/lib/validation';
import { normalize } from '@/features/engine';
import { z } from 'zod';
export function fingerprint(name: string, address: string) {
  return createHash('sha256')
    .update(normalize(name) + ':' + normalize(address))
    .digest('hex');
}
const importRows = z.preprocess(
  (value) =>
    Array.isArray(value) && value.length === 1 && Array.isArray(value[0])
      ? value[0]
      : value,
  z.array(z.unknown()).min(1).max(100),
);
export const importInput = z.object({
  preview: z.boolean().default(true),
  rows: importRows,
});
export async function importPlaces(
  input: z.infer<typeof importInput>,
  actorId: string,
) {
  const seen = new Set<string>();
  const rows = await Promise.all(
    input.rows.map(async (row, index) => {
      const parsed = placeInput.safeParse(row);
      if (!parsed.success)
        return {
          row: index + 1,
          error: parsed.error.issues.map((i) => i.message).join('; '),
        };
      const key = fingerprint(parsed.data.name, parsed.data.address);
      if (seen.has(key))
        return { row: index + 1, error: 'Trùng tên và địa chỉ trong tệp' };
      seen.add(key);
      const [existing, activities] = await Promise.all([
        db.place.findFirst({
          where: { OR: [{ fingerprint: key }, { slug: parsed.data.slug }] },
          select: { id: true },
        }),
        db.activity.count({
          where: { id: { in: [...new Set(parsed.data.activityIds)] } },
        }),
      ]);
      if (existing)
        return {
          row: index + 1,
          error: 'Địa điểm hoặc slug đã tồn tại; không ghi đè',
        };
      if (activities !== new Set(parsed.data.activityIds).size)
        return { row: index + 1, error: 'Hoạt động không tồn tại' };
      return { row: index + 1, data: parsed.data, key };
    }),
  );
  const valid = rows.filter((r) => r.data);
  if (input.preview || rows.some((r) => r.error))
    return { committed: false, rows, valid: valid.length };
  const job = await db.$transaction(async (tx) => {
    for (const row of valid) {
      const { activityIds, sourceUrl, imageUrl, licenseInformation, ...data } =
        row.data!;
      await tx.place.create({
        data: {
          ...data,
          imageUrl: imageUrl || null,
          fingerprint: row.key!,
          activities: {
            create: [...new Set(activityIds)].map((activityId) => ({
              activityId,
            })),
          },
          sources: {
            create: {
              sourceType: 'MANUAL_IMPORT',
              sourceUrl: sourceUrl || imageUrl!,
              licenseInformation,
            },
          },
        },
      });
    }
    const job = await tx.importJob.create({
      data: { actorId, count: valid.length, status: 'COMPLETED' },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'IMPORT_PLACES',
        entityId: job.id,
        metadata: { count: valid.length },
      },
    });
    return job;
  });
  return { committed: true, jobId: job.id, count: valid.length };
}
