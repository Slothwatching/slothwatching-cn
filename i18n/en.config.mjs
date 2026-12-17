// What differs on the English site (www.slothwatching.com) besides the translated text.
// Each patch must match, otherwise the build fails: if the Chinese source changes
// in one of these places, the patch needs a look too.
const html = /\.html$/;
export default {
  // Translations that are deliberately empty (the Chinese brand name next to the logo).
  emptyOk: ['思洛沃奇'],
  // Chinese that is allowed to stay in the English output: the link back to the Chinese site.
  allowed: />中文</g,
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
      name: 'language link', stage: 'after', match: html,
      find: /<a class="lang" href="https:\/\/www\.slothwatching\.com\/([^"]*)" lang="en" hreflang="en">English<\/a>/,
      replace: '<a class="lang" href="https://www.slothwatching.cn/$1" lang="zh-CN" hreflang="zh-CN">中文</a>',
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
    { name: 'English-only styles', stage: 'after', files: ['assets/site.css'], find: /$/, replace: '\n' + enCss() },
  ],
};

function enCss() {
  return `/* English site only (added by i18n/build.mjs): English runs longer than Chinese and sets tighter. */
h1, h2, h3 { letter-spacing: -0.022em; }
h1 { font-size: clamp(38px, 6.6vw, 72px); line-height: 1.06; }
h2 { font-size: clamp(28px, 4.2vw, 46px); line-height: 1.1; }
h3 { font-size: 21px; }
.tile.big h3 { font-size: clamp(24px, 2.8vw, 32px); }
.lede { max-width: 34em; }
.prose { max-width: 38em; }
.fact b { font-size: clamp(24px, 3.2vw, 36px); }
.brand span { display: none; }
.tile li { text-wrap: pretty; }
`;
}
