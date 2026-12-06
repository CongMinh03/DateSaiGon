import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname))
  throw new Error('Integration writes allowed only on local server');
const prefix = 'integration-' + randomUUID();
const users: string[] = [];
const placeIds: string[] = [];
const jobIds: string[] = [];
async function client(role: 'USER' | 'ADMIN') {
  const user = await db.user.create({
    data: {
      name: 'Integration fixture',
      email: `${prefix}-${role.toLowerCase()}@example.invalid`,
      role,
    },
  });
  users.push(user.id);
  const token = randomUUID();
  await db.session.create({
    data: {
      userId: user.id,
      sessionToken: token,
      expires: new Date(Date.now() + 3600000),
    },
  });
  return {
    id: user.id,
    request: async (path: string, method = 'GET', data?: unknown) => {
      const response = await fetch(base + path, {
        method,
        headers: {
          Cookie: `next-auth.session-token=${token}`,
          Origin: base,
          'Content-Type': 'application/json',
        },
        ...(data === undefined ? {} : { body: JSON.stringify(data) }),
      });
      return { status: response.status, json: await response.json() };
    },
  };
}
try {
  const user = await client('USER');
  const admin = await client('ADMIN');
  assert.equal(
    (await user.request('/api/admin/places')).status,
    403,
    'ordinary user must not access admin',
  );
  assert.equal(
    (await admin.request('/api/admin/places')).status,
    200,
    'admin must access catalog',
  );
  const place = await db.place.findFirstOrThrow({
    where: { isIllustrative: true },
  });
  assert.equal(
    (await user.request('/api/favorites', 'POST', { placeId: place.id }))
      .status,
    201,
  );
  assert.equal((await user.request('/api/favorites')).json.data.length, 1);
  assert.equal(
    (await admin.request('/api/favorites')).json.data.length,
    0,
    'favorites must be private',
  );
  assert.equal(
    (await user.request('/api/favorites/' + place.id, 'DELETE')).status,
    200,
  );
  const activity = await db.activity.findFirstOrThrow();
  const row = {
    name: prefix,
    slug: prefix,
    description: 'Integration-only fixture, removed after test.',
    address: 'Integration test address, not a real location',
    area: 'Integration test',
    priceMin: null,
    priceMax: null,
    priceUnit: 'COUPLE',
    durationMinutes: 60,
    activityIds: [activity.id],
    sourceUrl: 'https://example.com',
    licenseInformation: 'Test only',
  };
  const preview = await admin.request('/api/admin/import', 'POST', {
    preview: true,
    rows: [row],
  });
  assert.equal(preview.status, 200);
  assert.equal(preview.json.data.valid, 1);
  assert.equal(
    await db.place.count({ where: { slug: prefix } }),
    0,
    'preview must not write',
  );
  const commit = await admin.request('/api/admin/import', 'POST', {
    preview: false,
    rows: [row],
  });
  assert.equal(commit.status, 200);
  assert.equal(commit.json.data.committed, true);
  jobIds.push(commit.json.data.jobId);
  const imported = await db.place.findUniqueOrThrow({
    where: { slug: prefix },
  });
  placeIds.push(imported.id);
  assert.equal(imported.verificationStatus, 'PENDING');
  const duplicate = await admin.request('/api/admin/import', 'POST', {
    preview: false,
    rows: [row],
  });
  assert.equal(duplicate.json.data.committed, false);
  assert.equal(
    (
      await admin.request('/api/admin/places/' + imported.id, 'PATCH', {
        verificationStatus: 'VERIFIED',
      })
    ).status,
    200,
  );
  assert.equal(await db.auditLog.count({ where: { actorId: admin.id } }), 2);
  const edit = await admin.request('/api/admin/places/' + imported.id, 'PUT', {
    ...row,
    description: 'Updated integration fixture, not a real venue.',
  });
  assert.equal(edit.status, 200);
  assert.equal(
    edit.json.data.verificationStatus,
    'PENDING',
    'edits require re-verification',
  );
  assert.equal(
    (
      await admin.request('/api/admin/places/' + place.id, 'PATCH', {
        verificationStatus: 'VERIFIED',
      })
    ).status,
    400,
    'cannot publish illustrative fixtures',
  );
  assert.equal(
    (await admin.request('/api/admin/places/' + imported.id, 'DELETE')).status,
    200,
  );
  assert.equal(
    (await db.place.findUniqueOrThrow({ where: { id: imported.id } })).status,
    'CLOSED',
    'delete is soft archive',
  );
  assert.equal(
    (
      await admin.request('/api/admin/import', 'POST', {
        preview: true,
        rows: [{ ...row, description: 'x'.repeat(140000) }],
      })
    ).status,
    413,
    'bounded request bodies',
  );
  await db.session.updateMany({
    where: { userId: user.id },
    data: { expires: new Date(0) },
  });
  assert.equal(
    (await user.request('/api/favorites')).status,
    401,
    'expired sessions denied',
  );
  console.log(
    'PASS: MySQL sessions, RBAC, favorites ownership, import preview/commit/dedup/audit, session expiry, edit re-verification and soft archive.',
  );
} finally {
  await db.place.deleteMany({
    where: { OR: [{ id: { in: placeIds } }, { slug: prefix }] },
  });
  await db.auditLog.deleteMany({ where: { actorId: { in: users } } });
  await db.importJob.deleteMany({
    where: { OR: [{ id: { in: jobIds } }, { actorId: { in: users } }] },
  });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
}
