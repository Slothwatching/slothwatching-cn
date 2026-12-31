'use strict';
// 腾讯云云函数（SCF，Web 函数，Node.js）：用函数 URL + 自定义域名提供 www.slothwatching.cn。
// 不用事件函数，是因为事件函数的函数 URL 不会解码 base64，图片发不出去。
// 站点文件由 scripts/build-scf.sh 放在同一个包的 site/ 里，冷启动时读进内存。
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const ROOT = path.join(__dirname, 'site');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

// 网关会把请求里的 Accept-Encoding 改成 identity，看不出访问者是否支持压缩。
// 样式、脚本和 SVG 只有浏览器会用，浏览器都支持 gzip，所以总是压缩；
// HTML 搜索引擎也会来取，保持不压缩。
const GZIP = new Set(['.css', '.js', '.svg']);

const files = new Map();
(function load(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { load(full, `${prefix}${entry.name}/`); continue; }
    const ext = path.extname(entry.name).toLowerCase();
    if (!TYPES[ext]) continue;
    const raw = fs.readFileSync(full);
    files.set(prefix + entry.name, {
      body: GZIP.has(ext) ? zlib.gzipSync(raw, { level: 9 }) : raw,
      gzip: GZIP.has(ext),
      type: TYPES[ext],
      etag: `"${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20)}"`,
      // 文件名不带版本号，所以只短时间缓存，之后用 ETag 确认是否有更新。
      cache: ext === '.html' ? 'public, max-age=300' : 'public, max-age=3600',
    });
  }
})(ROOT, '/');

// 这几个地址没有对应的源文件，由现有页面生成。
const SITE = 'https://www.slothwatching.cn';
const pages = [...files.keys()].filter((name) => /^\/[^/]+\.html$/.test(name));
function addGenerated(name, type, body) {
  files.set(name, { body, type, etag: `"${crypto.createHash('sha256').update(body).digest('hex').slice(0, 20)}"`, cache: 'public, max-age=3600' });
}
addGenerated('/robots.txt', 'text/plain; charset=utf-8', Buffer.from(`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`));
addGenerated('/sitemap.xml', 'application/xml; charset=utf-8', Buffer.from(
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + pages.map((name) => `  <url><loc>${SITE}${name === '/index.html' ? '/' : name}</loc></url>\n`).join('') + '</urlset>\n'));
const icon = files.get('/assets/favicon-32.png');
if (icon) files.set('/favicon.ico', icon);

const NOT_FOUND = Buffer.from(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>页面不存在 | 思洛沃奇 Slothwatching</title>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<header class="nav"><div class="wrap"><a class="brand" href="/"><img src="/assets/logo-white.svg" alt="Slothwatching" width="165" height="26"><span>思洛沃奇</span></a></div></header>
<main><section class="band night hero center" style="min-height:calc(100vh - 48px)"><div class="wrap">
<p class="eyebrow">404</p>
<h1>页面不存在</h1>
<p class="lede">这个地址没有内容，可能是链接写错了。</p>
<div class="actions"><a class="btn" href="/">返回首页</a><a class="more" href="/cases.html">看看案例</a></div>
</div></section></main>
</body>
</html>
`);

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
    return send(301, { Location: SITE + req.url, 'Cache-Control': 'max-age=3600' });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { Allow: 'GET, HEAD' });

  let name;
  try { name = decodeURIComponent(req.url.split('?')[0]); } catch (e) { name = ''; }
  if (name === '/') name = '/index.html';
  const file = files.get(name);
  // 少写了 .html 的地址（例如 /products）跳到对应页面。
  const page = `${name.replace(/\/$/, '')}.html`;
  if (!file && pages.includes(page)) return send(301, { Location: page, 'Cache-Control': 'max-age=3600' });
  if (!file) return send(404, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' }, NOT_FOUND);

  const headers = { 'Content-Type': file.type, 'Cache-Control': file.cache, ETag: file.etag, ...(file.gzip && { 'Content-Encoding': 'gzip' }) };
  const known = String(req.headers['if-none-match'] || '').split(',').map((t) => t.trim().replace(/^W\//, ''));
  if (known.includes(file.etag)) return send(304, headers);
  return send(200, headers, file.body);
}

http.createServer(handle).listen(9000, '0.0.0.0'); // Web 函数固定监听 9000 端口
