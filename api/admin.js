import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  githubClient,
  latest,
  publish,
  PublishError,
} from '../admin/github.js';

const read = (file) =>
  JSON.parse(readFileSync(join(process.cwd(), 'prisma', 'data', file), 'utf8'));
async function jsonBody(req) {
  const chunks = [];
  let size = 0;
  if (req.body !== undefined) {
    const raw =
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > 512000)
      throw new PublishError(413, 'Hãy lưu ít thay đổi hơn mỗi lần.');
    return JSON.parse(raw);
  }
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 512000)
      throw new PublishError(413, 'Hãy lưu ít thay đổi hơn mỗi lần.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

const lifetime = 3600;
function equal(a, b) {
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
function signature(key, host, expiry) {
  return createHmac('sha256', key)
    .update('admin:' + host + ':' + expiry)
    .digest('hex');
}
function authorized(req, key, name) {
  const cookie = (req.headers.cookie || '')
    .split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(name + '='));
  const token = cookie
    ?.slice(name.length + 1)
    .match(/^(\d{10})\.([a-f0-9]{64})$/);
  return (
    token &&
    Number(token[1]) > Date.now() / 1000 &&
    equal(token[2], signature(key, req.headers.host, token[1]))
  );
}

export default async function handler(req, res) {
  const key = process.env.ADMIN_ACCESS_KEY || '';
  const local =
    !process.env.VERCEL &&
    req.headers.host === '127.0.0.1:4174' &&
    req.socket.remoteAddress === '127.0.0.1';
  const name = local ? 'hen_admin' : '__Host-hen_admin';
  const action =
    new URL(req.url, 'http://localhost').searchParams.get('action') || '';
  const nonce = randomBytes(18).toString('hex');
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; script-src 'nonce-" +
      nonce +
      "'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  );
  function reply(status, body, type = 'text/plain') {
    res.statusCode = status;
    res.setHeader('Content-Type', type + '; charset=utf-8');
    res.end(body);
  }
  function page(file) {
    reply(
      200,
      readFileSync(join(process.cwd(), 'admin', file), 'utf8').replaceAll(
        '__NONCE__',
        nonce,
      ),
      'text/html',
    );
  }
  function redirect(path, token, ttl) {
    res.setHeader(
      'Set-Cookie',
      name +
        '=' +
        token +
        '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
        ttl +
        (local ? '' : '; Secure'),
    );
    res.setHeader('Location', path);
    res.statusCode = 303;
    res.end();
  }
  if (!/^[a-f0-9]{64}$/.test(key)) return reply(404, 'Not found');
  const client = githubClient() || (local && req.localGithub);
  function failure(error) {
    if (error instanceof SyntaxError)
      return reply(400, 'Dữ liệu JSON không hợp lệ.');
    if (error instanceof PublishError)
      return reply(error.status, error.message);
    return reply(
      502,
      'Không thể xác nhận kết quả từ GitHub. Kiểm tra kết nối và lịch sử commit trước khi thử lại.',
    );
  }
  if (req.method === 'POST') {
    const origin = (local ? 'http://' : 'https://') + req.headers.host;
    if (req.headers.origin !== origin)
      return reply(403, 'Nguồn yêu cầu không hợp lệ');
    if (action === 'logout') return redirect('/admin/login', '', 0);
    if (action === 'publish') {
      if (!authorized(req, key, name))
        return reply(
          401,
          'Phiên đã hết hạn. Đăng nhập lại trong tab khác rồi lưu lại.',
        );
      if (!client) return reply(503, 'Chưa cấu hình kết nối GitHub.');
      if (req.headers['content-type']?.split(';')[0] !== 'application/json')
        return reply(415, 'Sai định dạng');
      try {
        const input = await jsonBody(req);
        return reply(
          200,
          JSON.stringify(await publish(client, input, read('activities.json'))),
          'application/json',
        );
      } catch (error) {
        return failure(error);
      }
    }
    if (action !== 'login') return reply(404, 'Not found');
    if (
      req.headers['content-type']?.split(';')[0] !==
      'application/x-www-form-urlencoded'
    )
      return reply(415, 'Sai định dạng');
    if (Number(req.headers['content-length']) > 512)
      return reply(413, 'Dữ liệu quá dài');
    let input = '';
    if (req.body && typeof req.body === 'object') input = req.body.key;
    else {
      let raw = req.body || '';
      if (!raw)
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 512) return reply(413, 'Dữ liệu quá dài');
        }
      if (Buffer.byteLength(raw) > 512) return reply(413, 'Dữ liệu quá dài');
      input = new URLSearchParams(raw).get('key');
    }
    if (typeof input !== 'string' || input.length !== 64 || !equal(input, key))
      return reply(401, 'Mã quản trị không đúng. Quay lại để thử lại.');
    const expiry = Math.floor(Date.now() / 1000) + lifetime;
    return redirect(
      '/admin',
      expiry + '.' + signature(key, req.headers.host, expiry),
      lifetime,
    );
  }
  if (req.method !== 'GET') return reply(405, 'Method not allowed');
  if (action === 'login') return page('login.html');
  if (!authorized(req, key, name)) return reply(404, 'Not found');
  if (action === 'catalog') {
    let data;
    try {
      data = client
        ? await latest(client)
        : { catalog: read('hcm-places.json'), sha: null };
    } catch (error) {
      return failure(error);
    }
    return reply(
      200,
      JSON.stringify({
        ...data,
        taxonomy: read('activities.json'),
      }),
      'application/json',
    );
  }
  if (action) return reply(404, 'Not found');
  return page('dashboard.html');
}
