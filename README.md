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

把仓库里的文件原样放到 Web 服务器的站点根目录即可（线上用的是 Nginx）。文件覆盖后立即生效，不需要重启服务。

## 许可

代码以 MIT 许可开源，见 [LICENSE](LICENSE)。「Slothwatching」「思洛沃奇」名称和 logo 是公司品牌标识，不在 MIT 许可范围内。
