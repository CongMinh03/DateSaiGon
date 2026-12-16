import test from 'node:test';
import assert from 'node:assert/strict';
import { latest, publish } from '../admin/github.js';
const data = {
  city: 'HCM',
  places: [
    {
      slug: 'abc',
      name: 'ABC',
      area: 'Quận 1',
      priceMin: 5,
      priceMax: 10,
      links: [],
      sources: [{ sourceType: 'OSM' }],
      openingHours: { 1: { open: 420, close: 1200 } },
    },
    { slug: 'xyz', area: 'Quận 1', links: [] },
  ],
  collections: [{ placeSlugs: ['abc', 'xyz'] }],
};
const taxonomy = [{ activities: [{ slug: 'cafe' }] }];
const fields = {
  name: 'Quán mới',
  area: 'Quận 1',
  address: 'Đường ABC',
  description: 'Quán nhỏ',
  priceUnit: 'PERSON',
  price: 10,
  activitySlugs: ['cafe'],
  imageUrl: null,
  website: 'https://example.org',
};
test('fixed repository, branch and SHA; preserve fields and clean collections', async () => {
  let writes = 0;
  const client = async (path, o) => {
    assert.equal(
      path.split('?')[0],
      'repos/CongMinh03/DateSaiGon/contents/prisma/data/hcm-places.json',
    );
    if (o.method === 'GET') {
      assert.ok(path.endsWith('?ref=static-version'));
      return Response.json(data);
    }
    writes++;
    const body = JSON.parse(o.body);
    assert.equal(body.branch, 'static-version');
    assert.equal(body.sha, sha);
    const saved = JSON.parse(Buffer.from(body.content, 'base64').toString());
    assert.equal(saved.totalPlaces, 2);
    assert.equal(saved.places[0].slug, 'new');
    assert.equal(saved.places[1].priceMin, 5);
    assert.equal(saved.places[1].name, fields.name);
    assert.deepEqual(saved.places[1].sources, data.places[0].sources);
    assert.deepEqual(saved.places[1].openingHours, data.places[0].openingHours);
    assert.deepEqual(saved.collections[0].placeSlugs, ['abc']);
    return Response.json({
      content: { sha: 'c'.repeat(40) },
      commit: { sha: 'd'.repeat(40) },
    });
  };
  const { sha } = await latest(client);
  const changes = [
    { slug: 'abc', fields },
    { slug: 'new', fields },
    { slug: 'xyz', fields: null },
  ];
  await assert.rejects(
    publish(client, { sha: 'a'.repeat(40), changes }, taxonomy),
    { status: 409 },
  );
  for (const patch of [
    { website: 'javascript:alert(1)' },
    { area: 'invalid' },
    { activitySlugs: ['unknown'] },
    { price: -1 },
    { imageUrl: '/uploads/../test.jpg' },
  ]) {
    await assert.rejects(
      publish(
        client,
        { sha, changes: [{ slug: 'abc', fields: { ...fields, ...patch } }] },
        taxonomy,
      ),
      { status: 400 },
    );
  }
  assert.equal(writes, 0);
  await assert.rejects(
    publish(
      (path, o) =>
        o.method === 'GET'
          ? client(path, o)
          : new Response(null, { status: 409 }),
      { sha, changes },
      taxonomy,
    ),
    { status: 409 },
  );
  assert.equal(
    (await publish(client, { sha, changes }, taxonomy)).commit,
    'd'.repeat(40),
  );
  assert.equal(writes, 1);
});
