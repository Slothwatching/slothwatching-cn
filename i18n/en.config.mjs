// What differs on the English site (www.slothwatching.com) besides the translated text.
// Each patch must match, otherwise the build fails: if the Chinese source changes
// in one of these places, the patch needs a look too.
const html = /\.html$/;

// 备案期间的开关。首次备案审核期间 slothwatching.cn 不能通过域名访问，所以这段时间
// 中文页面原样发布在 www.slothwatching.net（Azure 上另一个免费的 Static Web App），
// 英文站的「China site」也指向那里。
// 备案通过、slothwatching.cn 恢复访问后，把它改成 false 并合并到 main：
// 「China site」重新指向 www.slothwatching.cn，www.slothwatching.net 上的网址也会跳转过去。
export const cnMirror = true;
const CN_SITE = cnMirror ? 'https://www.slothwatching.net/' : 'https://www.slothwatching.cn/';

// Typography of the English site: a serif close to the logo's wordmark for headings and a
// soft sans for text. The fonts are in i18n/en-assets/ and are served from the site itself.
const SERIF = "'Newsreader', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
const SANS = "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

export default {
  // 只属于中文站的文件，不会出现在英文站上：在线付款页（微信支付，人民币）。
  cnOnly: ['pay.html', 'assets/pay.js', 'assets/pay.css', 'assets/qrcode.js'],
  // Translations that are deliberately empty (the Chinese brand name next to the logo).
  emptyOk: ['思洛沃奇'],
  // Chinese that is allowed to stay in the English output (nothing at the moment).
  allowed: /$^/g,
  patches: [
    {
      name: 'file comment', stage: 'before', files: ['assets/cases.js'],
      find: /^\/\*[\s\S]*?\*\//,
      replace: '/* AI employee cases: cards, interactive demos and cost estimates. Mounts on the element right before this script; styles are isolated with Shadow DOM.\n   Every demo runs locally in the browser on preset rules. No network, no model calls. */',
    },
    {
      name: 'claim keywords', stage: 'before', files: ['assets/cases.js'],
      find: '抑菌|杀菌|灭菌|除菌|抗菌|细菌|病毒|杀灭|消毒|无毒|零刺激|永久有效|百分之百|\\d+(?:\\.\\d+)?\\s*[%％]|',
      replace: '\\d+(?:\\.\\d+)?\\s*%|',
    },
    { name: 'ideographic spaces', stage: 'after', files: ['assets/cases.js'], find: /\u3000/g, replace: ' ' },
    { name: 'page language', stage: 'after', match: html, find: '<html lang="zh-CN">', replace: '<html lang="en">' },
    { name: 'demo language', stage: 'after', files: ['cases.html'], find: '<section lang="zh-CN"', replace: '<section lang="en"' },
    {
      name: 'canonical address', stage: 'after', match: html,
      find: '<link rel="canonical" href="https://www.slothwatching.cn/', replace: '<link rel="canonical" href="https://www.slothwatching.com/',
    },
    {
      // 中文站的「国际站」链接，在英文站上换成指向中文站的「China site」。
      name: 'language link', stage: 'before', match: html,
      find: /<a class="lang" href="https:\/\/www\.slothwatching\.com\/([^"]*)" hreflang="en">国际站<\/a>/,
      replace: `<a class="lang" href="${CN_SITE}$1" hreflang="zh-CN">China site</a>`,
    },
    {
      name: 'contact email', stage: 'after', files: ['contact.html'],
      find: /victorwu@slothwatching\.cn/g, replace: 'victorwu@slothwatching.com',
    },
    {
      name: 'ACETOON English pages', stage: 'after', files: ['cases.html'],
      find: /https:\/\/acetoon\.win\/zh\//g, replace: 'https://acetoon.win/en/',
    },
    {
      name: 'ACETOON screenshot size', stage: 'after', files: ['cases.html'],
      find: /(<img src="assets\/acetoon-[a-z]+\.jpg" alt="[^"]*") width="622" height="1170"/g, replace: '$1 width="520" height="879"',
    },
    {
      name: 'demo typography', stage: 'after', files: ['assets/cases.js'],
      find: '</style>', replace: enDemoCss() + '</style>',
    },
    { name: 'English-only styles', stage: 'after', files: ['assets/site.css'], find: /$/, replace: '\n' + enCss() },
  ],
};

function enCss() {
  return `/* English site only (added by i18n/build.mjs): English runs longer than Chinese and sets tighter. */
@font-face { font-family: 'Newsreader'; src: url(newsreader.woff2) format('woff2'); font-weight: 200 800; font-style: normal; font-display: swap; }
@font-face { font-family: 'DM Sans'; src: url(dm-sans.woff2) format('woff2'); font-weight: 100 1000; font-style: normal; font-display: swap; }
:root { --font: ${SANS}; --serif: ${SERIF}; }
h1, h2, h3, .fact b, .contact-mail { font-family: var(--serif); font-optical-sizing: auto; }
h1, h2 { font-weight: 500; letter-spacing: -0.02em; }
h3, .fact b, .contact-mail { font-weight: 500; letter-spacing: -0.012em; }
h1 { font-size: clamp(42px, 7vw, 78px); line-height: 1.04; }
h2 { font-size: clamp(31px, 4.5vw, 50px); line-height: 1.08; }
h3 { font-size: 24px; line-height: 1.2; }
.tile.big h3 { font-size: clamp(27px, 3vw, 35px); }
.lede { max-width: 34em; }
.prose { max-width: 38em; }
.fact b { font-size: clamp(27px, 3.4vw, 40px); }
.eyebrow, .tile .tag { letter-spacing: 0.01em; }
.brand span { display: none; }
.tile li { text-wrap: pretty; }
@media (max-width: 640px) {
  .nav ul { gap: 4px 11px; }
  .nav li a { font-size: 13px; }
}
`;
}

// The same typography inside the case demos, whose styles live in a shadow root.
function enDemoCss() {
  return `:host{font-family:${SANS}}` +
    `.hero h1,.lead h2,.case h3,.method h3,.snav h2,.ph h3,.poster h2,.outstat b{font-family:${SERIF};font-weight:500;letter-spacing:-.015em}` +
    `.lead h2{letter-spacing:-.02em}.case h3,.method h3{font-size:clamp(25px,2.2vw,33px);line-height:1.15}.snav h2{font-weight:500}`;
}
