import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
const email = z.email().parse(process.argv[2]);
const db = new PrismaClient();
try {
  const user = await db.user.findUnique({ where: { email } });
  if (!user)
    throw new Error('User must sign in through Google before promotion.');
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
    await tx.auditLog.create({
      data: {
        actorId: 'trusted-operator-cli',
        action: 'PROMOTE_ADMIN',
        entityId: user.id,
        metadata: { previousRole: user.role },
      },
    });
  });
  console.log('Admin role assigned to the existing account.');
} finally {
  await db.$disconnect();
}
