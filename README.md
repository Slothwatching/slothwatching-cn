# slothwatching-cn

思洛沃奇（Slothwatching）中文官网 <https://www.slothwatching.cn> 的源文件。

纯静态网站：五个 HTML 页面加一份样式表，没有构建步骤，没有外部依赖，使用系统字体。

## 结构

```
index.html       首页
products.html    产品
cases.html       案例（七个可交互的脱敏客户案例和成本测算）
about.html       关于我们
contact.html     联系我们
assets/
  site.css       全站样式
  cases.js       案例页的卡片、交互演示和成本测算（样式用 Shadow DOM 隔离，纯本地运行）
  logo-white.svg 导航栏 logo
  acetoon-*.webp 案例页里 ACETOON 三个版本的页面截图
  zhangqiu-*.webp / shop-*.webp  案例页里涨球Go 和商铺小程序的截图（已模糊个人信息）
  favicon.svg / favicon-32.png / apple-touch-icon.png
```

## 英文站（www.slothwatching.com）

英文站没有单独的源文件，它由本仓库的中文页面自动生成，所以两个站的结构、演示和以后的改动始终一致。

```
i18n/
  build.mjs        生成脚本（只用 Node，没有依赖）
  en.json          翻译表：中文原文 → 英文
  en.config.mjs    英文站和中文站不同的地方（邮箱、语言链接、英文排版样式等）
  en-assets/       英文站专用的文件：英文界面截图（替换 assets/ 里的同名文件）和自托管的英文字体
  azure/           只在英文站（Azure）上用的文件
```

```sh
node i18n/build.mjs            # 生成 dist/en/
node i18n/build.mjs --extract  # 把还没翻译的中文加进 en.json（值为空，等待填写）
node i18n/build.mjs --check    # 生成，并且在翻译表有多余条目时报错
```

改动流程：照常改中文页面；如果新增或改了文字，运行 `--extract`，在 `i18n/en.json` 里补上英文。只要还有中文没翻译，生成就会失败，GitHub Actions 也会在 PR 上报错，所以英文站不会悄悄落后。

发布：英文站托管在 Azure Static Web Apps。每次 `main` 分支有新提交，GitHub Actions（`.github/workflows/english-site.yml`）会运行 `scripts/assemble-en.sh` 生成 `dist/azure/` 并发布，也可以在 Actions 页面手动触发。发布需要仓库密钥 `AZURE_STATIC_WEB_APPS_API_TOKEN`（Azure 门户里该 Static Web App 的「管理部署令牌」），没有这个密钥时只生成、不发布。`i18n/azure/` 里是 Azure 专用的文件：旧网址跳转和安全响应头（`staticwebapp.config.json`）、404 页面、robots.txt。

### 备案

slothwatching.cn 的 ICP 备案已于 2026-12-26 通过。每个页面的页脚都要显示网站备案号，并链接到 <https://beian.miit.gov.cn/>；英文站生成时会自动去掉这一项。公安备案已于 2026-12-31 通过，页脚同样要显示警徽图标（`assets/gongan.png`，来自公安备案平台）和公安备案号「粤公网安备44060402003651号」，并链接到 <https://beian.mps.gov.cn/#/query/webSearch?code=44060402003651>，英文站也会自动去掉。ICP 备案要求 www.slothwatching.cn 一直指向腾讯云国内的服务，不要改到 Azure 或境外服务器。

中文站按下面的方式部署，部署脚本只打包根目录的 `.html` 和 `assets/`，不会带上 `i18n/`。注意两个站的发布时机不同：英文站在合并到 `main` 后自动发布，中文站要手动运行部署脚本。

两个站的导航里互相有链接（中文站写「国际站」，英文站写「China site」），每个页面也带有 `canonical` 和 `hreflang` 标记。新增页面时照着现有页面的 `<head>` 和导航写即可。

## 本地预览

```sh
python3 -m http.server 8000
```

然后打开 <http://localhost:8000>。

## 部署

www.slothwatching.cn 由腾讯云的云函数提供（SCF，广州，Web 函数 `slothwatching-cn`），程序在 `scf/`，站点文件和它打在同一个包里。更新网站：

```sh
pip install tccli
export TENCENTCLOUD_SECRET_ID=...      # 腾讯云 API 密钥，不要写进仓库
export TENCENTCLOUD_SECRET_KEY=...
scripts/deploy-scf.sh deploy           # 发布 HEAD（也可以指定提交或分支），再核对线上内容
scripts/deploy-scf.sh verify           # 只核对
```

- HTTPS 证书自动续期：定时函数 `slothwatching-cert-renew`（`scf/cert-renew/`）每天检查线上证书，剩余不到 30 天时向 Let's Encrypt 申请新证书并换上。它的运行角色只能上传证书、查看和更换云函数域名的证书；Let's Encrypt 账户私钥只存在函数的环境变量里。改了它的代码后运行 `scripts/deploy-scf.sh cert-renew`。在云函数控制台用 `{"staging": true}` 运行可以试走一遍申请，不会换证书。
- `robots.txt`、`sitemap.xml`、`favicon.ico` 和 404 页面由 `scf/index.js` 生成，新增页面会自动进 sitemap；样式、脚本和 SVG 由它压缩后发出（用 curl 查看时要加 `--compressed`）。
- 函数的预留并发限制了同时处理的请求数，避免恶意访问带来过高的费用；国内流量按量计费。

### 备用服务器

不带 www 的 slothwatching.cn 指向新加坡的一台服务器，它把访问者跳转到 www，同时放着一份备用的页面。它的 Let's Encrypt 证书由 certbot 用 webroot 方式自动续期；www 的验证请求由云函数转回这台服务器。

服务器上是 Nginx 直接提供静态文件，文件覆盖后立即生效，不需要重启服务。

部署不走 SSH，而是用腾讯云自动化助手（TAT）远程执行，由 `scripts/deploy.sh` 完成：把某个提交里的站点文件（所有 `.html` 加 `assets/`）打成 zip，分片传到服务器，解压到站点根目录并设好权限，然后在服务器上和本机各检查一遍。

准备：

```sh
pip install tccli
export TENCENTCLOUD_SECRET_ID=...      # 腾讯云 API 密钥，不要写进仓库
export TENCENTCLOUD_SECRET_KEY=...
export SLOTH_INSTANCE_ID=lhins-...     # 轻量服务器实例 ID
export SLOTH_SERVER_IP=...             # 可选，本机核对时直连服务器
```

使用：

```sh
scripts/deploy.sh check          # 只读检查：列出线上文件，请求各页面
scripts/deploy.sh deploy         # 部署 HEAD（也可以指定提交或分支）
scripts/deploy.sh verify         # 只核对线上内容是否与 HEAD 一致
scripts/deploy.sh build          # 只在本地打包并打印清单，不联网
```

部署只覆盖和新增文件，不会删除服务器上已有的其他文件。

## 许可

代码以 MIT 许可开源，见 [LICENSE](LICENSE)。「Slothwatching」「思洛沃奇」名称和 logo 是公司品牌标识，不在 MIT 许可范围内。
