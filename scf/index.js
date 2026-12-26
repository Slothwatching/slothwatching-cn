'use strict';
// 腾讯云云函数（SCF，事件函数，Node.js）：用函数 URL + 自定义域名提供 www.slothwatching.cn。
// 站点文件由 scripts/build-scf.sh 放在同一个包的 site/ 里，冷启动时读进内存。
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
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
const TEXT = new Set(['.html', '.css', '.js', '.svg']);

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
      gzip: TEXT.has(ext) ? zlib.gzipSync(raw, { level: 9 }) : null,
      type: TYPES[ext],
      etag: `"${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20)}"`,
      // 文件名不带版本号，所以只短时间缓存，之后用 ETag 确认是否有更新。
      cache: ext === '.html' ? 'public, max-age=300' : 'public, max-age=3600',
    });
  }
})(ROOT, '/');

function header(headers, name) {
  for (const key of Object.keys(headers || {})) if (key.toLowerCase() === name) return String(headers[key]);
  return '';
}

function reply(statusCode, headers, body) {
  return {
    statusCode,
    headers: { 'X-Content-Type-Options': 'nosniff', ...headers },
    isBase64Encoded: Boolean(body && body.length),
    body: body && body.length ? body.toString('base64') : '',
  };
}

exports.main_handler = async (event) => {
  const method = (event.httpMethod || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') return reply(405, { Allow: 'GET, HEAD' });

  let name;
  try { name = decodeURIComponent((event.path || '/').split('?')[0]); } catch (e) { name = ''; }
  if (name === '/') name = '/index.html';
  const file = files.get(name);
  if (!file) {
    return reply(404, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' },
      Buffer.from('<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>页面不存在</title><p>页面不存在。<a href="/">返回首页</a></p></html>'));
  }

  const headers = { 'Content-Type': file.type, 'Cache-Control': file.cache, ETag: file.etag };
  if (file.gzip) headers.Vary = 'Accept-Encoding';
  if (header(event.headers, 'if-none-match').split(/\s*,\s*/).some((t) => t.replace(/^W\//, '') === file.etag)) {
    return reply(304, headers);
  }
  const gzip = file.gzip && /\bgzip\b/.test(header(event.headers, 'accept-encoding'));
  if (gzip) headers['Content-Encoding'] = 'gzip';
  return reply(200, headers, method === 'HEAD' ? null : gzip ? file.gzip : file.raw);
};
