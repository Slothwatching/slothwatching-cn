'use strict';
// 腾讯云云函数（SCF，Web 函数，Node.js）：用函数 URL + 自定义域名提供 www.slothwatching.cn。
// 不用事件函数，是因为事件函数的函数 URL 不会解码 base64，图片发不出去。
// 站点文件由 scripts/build-scf.sh 放在同一个包的 site/ 里，冷启动时读进内存。
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, 'site');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const files = new Map();
(function load(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { load(full, `${prefix}${entry.name}/`); continue; }
    const ext = path.extname(entry.name).toLowerCase();
    if (!TYPES[ext]) continue;
    const raw = fs.readFileSync(full);
    files.set(prefix + entry.name, {
      raw,
      type: TYPES[ext],
      etag: `"${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20)}"`,
      // 文件名不带版本号，所以只短时间缓存，之后用 ETag 确认是否有更新。
      cache: ext === '.html' ? 'public, max-age=300' : 'public, max-age=3600',
    });
  }
})(ROOT, '/');

const NOT_FOUND = Buffer.from('<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>页面不存在</title><p>页面不存在。<a href="/">返回首页</a></p></html>');

// 申请 Let's Encrypt 证书时的域名验证（HTTP-01）。有两处会申请包含 www 的证书：
// - 备用服务器上的 certbot：验证文件在那台服务器上，先去那里取；
// - 自动续期函数 scf/cert-renew/：答案就是 token 加上它的账户指纹，直接算出来。
const ACME_THUMBPRINT = 'JwFNWpiFAyZPmRe1XHSAjuwrS4awxZtA2jbXgfpnOTE'; // 公开信息，不是密钥
async function acmeAnswer(token) {
  try {
    const res = await fetch(`https://slothwatching.cn/.well-known/acme-challenge/${token}`, { signal: AbortSignal.timeout(4000) });
    const text = (await res.text()).trim();
    if (res.ok && text.startsWith(`${token}.`)) return text;
  } catch (e) { /* 备用服务器连不上时，按自动续期处理 */ }
  return `${token}.${ACME_THUMBPRINT}`;
}

function handle(req, res) {
  const send = (status, headers, body) => {
    res.writeHead(status, { 'X-Content-Type-Options': 'nosniff', ...headers, ...(body && { 'Content-Length': body.length }) });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  const token = (req.url.match(/^\/\.well-known\/acme-challenge\/([\w-]+)$/) || [])[1];
  if (token) {
    acmeAnswer(token).then((answer) => send(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }, Buffer.from(answer)));
    return undefined;
  }
  // 网关用这个请求头说明访问者用的是 http 还是 https。
  if (req.headers['x-scf-request-proto'] === 'http' && req.url.startsWith('/')) {
    return send(301, { Location: 'https://www.slothwatching.cn' + req.url, 'Cache-Control': 'max-age=3600' });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { Allow: 'GET, HEAD' });

  let name;
  try { name = decodeURIComponent(req.url.split('?')[0]); } catch (e) { name = ''; }
  if (name === '/') name = '/index.html';
  const file = files.get(name);
  if (!file) return send(404, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' }, NOT_FOUND);

  const headers = { 'Content-Type': file.type, 'Cache-Control': file.cache, ETag: file.etag };
  const known = String(req.headers['if-none-match'] || '').split(',').map((t) => t.trim().replace(/^W\//, ''));
  if (known.includes(file.etag)) return send(304, headers);
  return send(200, headers, file.raw); // 不压缩：网关会把请求里的 Accept-Encoding 改成 identity
}

http.createServer(handle).listen(9000, '0.0.0.0'); // Web 函数固定监听 9000 端口
