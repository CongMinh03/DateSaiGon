import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import handler from '../api/admin.js';
import { spawn, spawnSync } from 'node:child_process';

const connected =
  spawnSync('gh', ['auth', 'status', '--active', '--hostname', 'github.com'], {
    stdio: 'ignore',
  }).status === 0;
function localGithub(endpoint, { method, headers, body }) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'gh',
      [
        'api',
        '--hostname',
        'github.com',
        '-X',
        method,
        '-H',
        'Accept: ' + headers.Accept,
        endpoint,
        ...(body ? ['--input', '-'] : []),
      ],
      { timeout: 30000 },
    );
    const chunks = [];
    let error = '';
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.stderr.on('data', (chunk) => (error += chunk));
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.stdin.end(body);
    child.on('close', (code) =>
      resolve(
        new Response(Buffer.concat(chunks), {
          status: code === 0 ? 200 : /HTTP (409|422)/.test(error) ? 409 : 502,
        }),
      ),
    );
  });
}

if (!process.env.ADMIN_ACCESS_KEY) {
  mkdirSync('.local', { recursive: true, mode: 0o700 });
  const path = '.local/admin-key';
  try {
    writeFileSync(path, randomBytes(32).toString('hex'), {
      flag: 'wx',
      mode: 0o600,
    });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  process.env.ADMIN_ACCESS_KEY = readFileSync(path, 'utf8').trim();
  console.log(
    'Mã quản trị nằm trong .local/admin-key. Không chia sẻ hoặc commit file này.',
  );
}
const routes = new Map([
  ['/admin', ''],
  ['/admin/login', 'login'],
  ['/admin/logout', 'logout'],
  ['/admin/catalog', 'catalog'],
  ['/admin/publish', 'publish'],
]);
createServer((req, res) => {
  const action = routes.get(req.url.split('?')[0]);
  if (action === undefined || req.headers.host !== '127.0.0.1:4174') {
    res.writeHead(404);
    res.end();
    return;
  }
  req.url = '/api/admin?action=' + action;
  if (connected) req.localGithub = localGithub;
  handler(req, res).catch(() => {
    res.writeHead(500);
    res.end();
  });
}).listen(4174, '127.0.0.1', () =>
  console.log('http://127.0.0.1:4174/admin/login'),
);
