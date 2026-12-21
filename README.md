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
pay.html         在线付款（微信支付，目前是演示）
assets/
  site.css       全站样式
  pay.css / pay.js / qrcode.js  在线付款页（见下文）
  cases.js       案例页的卡片、交互演示和成本测算（样式用 Shadow DOM 隔离，纯本地运行）
  logo-white.svg 导航栏 logo
  acetoon-*.jpg  案例页里 ACETOON 三个版本的页面截图
  zhangqiu-*.jpg / shop-*.jpg  案例页里涨球Go 和商铺小程序的截图（已模糊个人信息）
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
  azure-zh/        只在 www.slothwatching.net（备案期间的境外中文版）上用的文件
```

```sh
node i18n/build.mjs            # 生成 dist/en/
node i18n/build.mjs --extract  # 把还没翻译的中文加进 en.json（值为空，等待填写）
node i18n/build.mjs --check    # 生成，并且在翻译表有多余条目时报错
```

改动流程：照常改中文页面；如果新增或改了文字，运行 `--extract`，在 `i18n/en.json` 里补上英文。只要还有中文没翻译，生成就会失败，GitHub Actions 也会在 PR 上报错，所以英文站不会悄悄落后。

发布：英文站托管在 Azure Static Web Apps。每次 `main` 分支有新提交，GitHub Actions（`.github/workflows/english-site.yml`）会运行 `scripts/assemble-en.sh` 生成 `dist/azure/` 并发布，也可以在 Actions 页面手动触发。发布需要仓库密钥 `AZURE_STATIC_WEB_APPS_API_TOKEN`（Azure 门户里该 Static Web App 的「管理部署令牌」），没有这个密钥时只生成、不发布。`i18n/azure/` 里是 Azure 专用的文件：旧网址跳转和安全响应头（`staticwebapp.config.json`）、404 页面、robots.txt。

### 备案期间的境外中文版（www.slothwatching.net）

slothwatching.cn 首次备案审核期间不能通过域名访问。这段时间由 <https://www.slothwatching.net> 顶替：它是 Azure 上另一个免费的 Static Web App，内容就是本仓库的中文页面，原样发布，和英文站在同一次 GitHub Actions 运行里随 `main` 自动发布（`scripts/assemble-en.sh` 生成 `dist/azure-zh/`）。发布需要仓库密钥 `AZURE_STATIC_WEB_APPS_API_TOKEN_ZH`（这个 Static Web App 的部署令牌），没有时只生成、不发布。英文站的「China site」这段时间也指向 www.slothwatching.net。slothwatching.cn 的域名解析不要指向 Azure。

同一段时间里，`scripts/deploy.sh` 部署到 slothwatching.cn 的页面不带导航里的「国际站」链接（部署时去掉，源文件不变）；www.slothwatching.net 上的中文页面保留这个链接，和英文站互相指向。

开关是 `i18n/en.config.mjs` 里的 `cnMirror`。备案通过、slothwatching.cn 恢复访问后，把它改成 `false` 并合并：「China site」重新指向 www.slothwatching.cn，www.slothwatching.net 上的每个网址都跳转到 www.slothwatching.cn 的对应页面，之后再部署的 slothwatching.cn 也会重新带上「国际站」链接。

中文站仍按下面的方式部署，部署脚本只打包根目录的 `.html` 和 `assets/`，不会带上 `i18n/`。注意两个站的发布时机不同：英文站在合并到 `main` 后自动发布，中文站要手动运行部署脚本。

两个站的导航里互相有链接（中文站写「国际站」，英文站写「China site」），每个页面也带有 `canonical` 和 `hreflang` 标记。新增页面时照着现有页面的 `<head>` 和导航写即可。

## 在线付款页（pay.html，演示）

`pay.html` 是微信支付的付款页：选择项目 → 微信支付（电脑上扫码，手机浏览器里跳转微信，微信里直接调起收银台）→ 完成。它只属于中文站，不生成英文版（`i18n/en.config.mjs` 的 `cnOnly`），导航里没有入口，也带了 `noindex`。

现在是演示模式：`assets/pay.js` 里的 `PAY_API` 为空，页面不联网、不会扣款，项目和价格是示例，底部有一条演示控制条可以切换三种场景、模拟付款成功和超时。真正收款需要一个后端（例如腾讯云函数）来保管商户密钥、向微信支付下单、接收支付结果通知，接口约定写在 `assets/pay.js` 开头。商户号、APIv3 密钥和证书只能放在后端，不要提交到本仓库。

`assets/qrcode.js` 是 Kazuhiko Arase 的 qrcode-generator 2.0.4（MIT 许可），用来在浏览器里画二维码。

## 本地预览

```sh
python3 -m http.server 8000
```

然后打开 <http://localhost:8000>。

## 部署

线上是 Nginx 直接提供静态文件，文件覆盖后立即生效，不需要重启服务。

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
