import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const replacements: Record<string, string> = {
  'Quận 2': 'Thành phố Thủ Đức',
  'Quận 9': 'Thành phố Thủ Đức',
  'Bình Thạnh': 'Quận Bình Thạnh',
  'Thảo Điền (Quận 2)': 'Quận 2',
  'Thạnh Mỹ Lợi (Quận 2)': 'Quận 2',
  'Thủ Thiêm (Quận 2)': 'Quận 2',
  'An Lợi Đông / Sala (Quận 2)': 'Quận 2',
  'Bình Trưng Tây (Quận 2)': 'Quận 2',
  'An Phú (Quận 2)': 'Quận 2',
  'Khu vực Quận 1': 'Quận 1',
  'Cầu Ông Lãnh': 'Quận 1',
  'Bến Thành': 'Quận 1',
  'Xuân Hòa': 'Quận 1',
  'TP. Hồ Chí Minh': 'Chưa xác định',
  'Cần xác minh quận/huyện cũ': 'Chưa xác định',
};
const outsideHcm = [
  'Cần Đước',
  'Bến Lức',
  'Tân Trụ',
  'Tân An',
  'Thành phố Tân An',
  'Huyện Châu Thành',
  'Châu Thành',
  'Cần Giuộc',
  'Huyện Tân Thành',
  'Huyện Thủ Thừa',
  'Thị trấn Cần Đước',
];
async function main() {
  let normalized = 0;
  let archived = 0;
  for (const [from, to] of Object.entries(replacements))
    normalized += (
      await db.place.updateMany({ where: { area: from }, data: { area: to } })
    ).count;
  for (const area of outsideHcm)
    archived += (
      await db.place.updateMany({
        where: {
          area,
          verificationStatus: 'PENDING',
          sources: { some: { sourceType: 'OPENSTREETMAP' } },
        },
        data: { status: 'CLOSED' },
      })
    ).count;
  console.log(
    JSON.stringify({
      normalized,
      archived,
      note: 'HCM uses legacy district labels; outside-bbox candidates archived.',
    }),
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
