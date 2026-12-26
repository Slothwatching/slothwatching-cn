'use strict';
// 腾讯云云函数（SCF，事件函数，Node.js，没有依赖）：给 www.slothwatching.cn 自动续证书。
// 定时触发器每天运行一次。线上证书剩余不到 30 天时，向 Let's Encrypt 申请新证书，
// 上传到腾讯云 SSL 证书，再换到云函数的自定义域名上，最后确认线上已经是新证书。
//
// 验证用 HTTP-01：网站函数（scf/index.js）用 acmeThumbprint 直接回答验证请求，
// 所以申请时不用改解析，也不用在两个函数之间传文件。
//
// 环境变量 ACME_ACCOUNT_KEY：Let's Encrypt 账户私钥（PKCS#8 PEM 再 base64），只存在函数配置里。
// 腾讯云的权限来自函数的运行角色（临时密钥，由平台放进环境变量）。
//
// 手动运行时的参数：{"staging": true} 只在测试环境走一遍申请，不换证书；{"force": true} 立即换新。
const crypto = require('crypto');
const tls = require('tls');

const DOMAIN = 'www.slothwatching.cn';
const REGION = 'ap-guangzhou';
const RENEW_DAYS = 30;
const DIRECTORY = 'https://acme-v02.api.letsencrypt.org/directory';
const STAGING = 'https://acme-staging-v02.api.letsencrypt.org/directory';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const b64u = (data) => Buffer.from(data).toString('base64url');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest();

// 国内到 Let's Encrypt 的连接偶尔超时，网络错误时重试。
async function request(url, options = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
      return { status: res.status, headers: res.headers, text: await res.text() };
    } catch (e) {
      if (attempt === 5) throw new Error(`请求 ${url} 失败：${(e.cause && e.cause.code) || e.message}`);
      await sleep(1000 * attempt);
    }
  }
}

// ---- 证书请求（CSR） ----

function der(tag, ...parts) {
  const body = Buffer.concat(parts);
  if (body.length < 128) return Buffer.concat([Buffer.from([tag, body.length]), body]);
  const hex = body.length.toString(16);
  const length = Buffer.from(hex.length % 2 ? `0${hex}` : hex, 'hex');
  return Buffer.concat([Buffer.from([tag, 0x80 | length.length]), length, body]);
}
const seq = (...parts) => der(0x30, ...parts);
const oid = (hex) => der(0x06, Buffer.from(hex, 'hex'));

function createCsr(domain, privateKey) {
  const name = seq(der(0x31, seq(oid('550403'), der(0x0c, Buffer.from(domain))))); // CN
  const san = seq(oid('551d11'), der(0x04, seq(der(0x82, Buffer.from(domain))))); // subjectAltName
  const attributes = der(0xa0, seq(oid('2a864886f70d01090e'), der(0x31, seq(san)))); // extensionRequest
  const spki = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'der' });
  const info = seq(der(0x02, Buffer.from([0])), name, spki, attributes);
  const signature = crypto.sign('sha256', info, privateKey);
  const algorithm = seq(oid('2a864886f70d01010b'), der(0x05)); // sha256WithRSAEncryption
  return seq(info, algorithm, der(0x03, Buffer.from([0]), signature));
}

// ---- ACME（RFC 8555） ----

function publicJwk(accountKey) {
  const { crv, kty, x, y } = crypto.createPublicKey(accountKey).export({ format: 'jwk' });
  return { crv, kty, x, y }; // 算指纹要求按字母顺序排列
}
const thumbprint = (accountKey) => b64u(sha256(JSON.stringify(publicJwk(accountKey))));

async function issue(directoryUrl, domain, accountKey) {
  const directory = JSON.parse((await request(directoryUrl)).text);
  let nonce = null;
  let kid = null;

  async function post(url, payload) {
    for (let attempt = 1; ; attempt++) {
      if (!nonce) nonce = (await request(directory.newNonce, { method: 'HEAD' })).headers.get('replay-nonce');
      const header = { alg: 'ES256', nonce, url, ...(kid ? { kid } : { jwk: publicJwk(accountKey) }) };
      nonce = null;
      const protectedPart = b64u(JSON.stringify(header));
      const payloadPart = payload === undefined ? '' : b64u(JSON.stringify(payload));
      const signature = crypto.sign('sha256', Buffer.from(`${protectedPart}.${payloadPart}`), { key: accountKey, dsaEncoding: 'ieee-p1363' });
      const res = await request(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/jose+json' },
        body: JSON.stringify({ protected: protectedPart, payload: payloadPart, signature: b64u(signature) }),
      });
      nonce = res.headers.get('replay-nonce');
      if (res.status < 400) return res;
      // 网络重试会重复使用 nonce，服务器要求换新的再发。
      if (res.text.includes(':badNonce') && attempt < 5) continue;
      throw new Error(`证书机构返回 ${res.status}：${res.text.slice(0, 500)}`);
    }
  }
  async function poll(url, done) {
    for (let i = 0; i < 40; i++) {
      const object = JSON.parse((await post(url)).text);
      if (object.status === 'invalid') throw new Error(`验证没有通过：${JSON.stringify(object).slice(0, 800)}`);
      if (done.includes(object.status)) return object;
      await sleep(3000);
    }
    throw new Error(`等待超时：${url}`);
  }

  kid = (await post(directory.newAccount, { termsOfServiceAgreed: true })).headers.get('location');
  const created = await post(directory.newOrder, { identifiers: [{ type: 'dns', value: domain }] });
  const orderUrl = created.headers.get('location');
  const order = JSON.parse(created.text);
  for (const url of order.authorizations) {
    const authorization = JSON.parse((await post(url)).text);
    if (authorization.status === 'valid') continue;
    await post(authorization.challenges.find((c) => c.type === 'http-01').url, {});
    await poll(url, ['valid']);
  }
  await poll(orderUrl, ['ready']);
  const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  await post(order.finalize, { csr: b64u(createCsr(domain, privateKey)) });
  const finished = await poll(orderUrl, ['valid']);
  const chain = (await post(finished.certificate)).text;
  const leaf = new crypto.X509Certificate(chain);
  if (!leaf.checkHost(domain) || !leaf.checkPrivateKey(privateKey)) throw new Error('签发的证书和域名或私钥不匹配');
  return { chain, leaf, key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
}

// ---- 腾讯云 API（TC3-HMAC-SHA256 签名） ----

async function tencent(service, version, action, params, region) {
  const { TENCENTCLOUD_SECRETID: id, TENCENTCLOUD_SECRETKEY: secret, TENCENTCLOUD_SESSIONTOKEN: token } = process.env;
  if (!id || !secret || !token) throw new Error('没有拿到临时密钥，请检查函数的运行角色');
  const host = `${service}.tencentcloudapi.com`;
  const body = JSON.stringify(params);
  const timestamp = Math.floor(Date.now() / 1000);
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10);
  const hmac = (key, text) => crypto.createHmac('sha256', key).update(text).digest();
  const canonical = `POST\n/\n\ncontent-type:application/json\nhost:${host}\n\ncontent-type;host\n${sha256(body).toString('hex')}`;
  const scope = `${date}/${service}/tc3_request`;
  const toSign = `TC3-HMAC-SHA256\n${timestamp}\n${scope}\n${sha256(canonical).toString('hex')}`;
  const signature = hmac(hmac(hmac(hmac(`TC3${secret}`, date), service), 'tc3_request'), toSign).toString('hex');
  const res = await request(`https://${host}/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `TC3-HMAC-SHA256 Credential=${id}/${scope}, SignedHeaders=content-type;host, Signature=${signature}`,
      'X-TC-Action': action,
      'X-TC-Version': version,
      'X-TC-Timestamp': String(timestamp),
      'X-TC-Token': token,
      ...(region && { 'X-TC-Region': region }),
    },
    body,
  });
  const { Response: response } = JSON.parse(res.text);
  if (response.Error) throw new Error(`${action}：${response.Error.Code} ${response.Error.Message}`);
  return response;
}

async function install(chain, key) {
  const { CertificateId } = await tencent('ssl', '2019-12-05', 'UploadCertificate', {
    CertificatePublicKey: chain, CertificatePrivateKey: key, CertificateType: 'SVR', Alias: `${DOMAIN} 自动续期`,
  });
  const current = await tencent('scf', '2018-04-16', 'GetCustomDomain', { Domain: DOMAIN }, REGION);
  await tencent('scf', '2018-04-16', 'UpdateCustomDomain', {
    Domain: DOMAIN, Protocol: current.Protocol, EndpointsConfig: current.EndpointsConfig, CertConfig: { CertificateId },
  }, REGION);
  return CertificateId;
}

// ---- 线上证书 ----

function liveCertificate(domain) {
  return new Promise((resolve, reject) => {
    // 过期的证书也要能读出来，这样过期后仍能自动换新，所以这里不校验。
    const socket = tls.connect({ host: domain, port: 443, servername: domain, rejectUnauthorized: false, timeout: 10000 }, () => {
      const certificate = socket.getPeerCertificate();
      socket.destroy();
      resolve({ serial: BigInt(`0x${certificate.serialNumber}`), expires: new Date(certificate.valid_to) });
    });
    socket.on('timeout', () => socket.destroy(new Error('连接超时')));
    socket.on('error', reject);
  });
}

async function run(options) {
  const accountKey = crypto.createPrivateKey(Buffer.from(process.env.ACME_ACCOUNT_KEY, 'base64'));
  if (options.staging) {
    const { leaf } = await issue(STAGING, DOMAIN, accountKey);
    return `测试环境申请成功：${leaf.issuer.replace(/\n/g, ' ')}，到期 ${leaf.validTo}。没有更换线上证书`;
  }
  const live = await liveCertificate(DOMAIN);
  const days = Math.floor((live.expires - Date.now()) / 86400000);
  if (days >= RENEW_DAYS && !options.force) return `线上证书还有 ${days} 天，不用更换`;

  const { chain, leaf, key } = await issue(DIRECTORY, DOMAIN, accountKey);
  const id = await install(chain, key);
  const serial = BigInt(`0x${leaf.serialNumber}`);
  for (let i = 0; i < 24; i++) {
    await sleep(5000);
    const now = await liveCertificate(DOMAIN).catch(() => null);
    if (now && now.serial === serial) return `已换上新证书 ${id}，到期 ${leaf.validTo}`;
  }
  throw new Error(`新证书 ${id} 已上传并绑定，但两分钟内线上还不是它`);
}

exports.main_handler = async (event) => {
  const result = await run(event || {});
  console.log(result);
  return result;
};
Object.assign(exports, { createCsr, issue, liveCertificate, thumbprint });
