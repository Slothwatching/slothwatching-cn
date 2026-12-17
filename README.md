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
  acetoon-*.jpg  案例页里 ACETOON 三个版本的页面截图
  zhangqiu-*.jpg / shop-*.jpg  案例页里涨球Go 和商铺小程序的截图（已模糊个人信息）
  favicon.svg / favicon-32.png / apple-touch-icon.png
```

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
