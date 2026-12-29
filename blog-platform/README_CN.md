<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="../.github/readme/guanlan.svg" alt="博客平台" width="106"></a>
</p>

<h1 align="center">博客平台</h1>

<p align="center">
  <strong>用一个本地博客试验邀请注册、文章发布和账号管理。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="../.github/readme/setup-cn.svg" alt="启动说明"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Node.js-067998" alt="Node.js"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/blog-platform) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

## 从这里开始

准备 Node.js 24 与 MongoDB，按启动指南配置 .env。先打开本机首页，再核对邀请注册与管理界面。

[原项目说明](#reference)

在工程目录中运行

```sh
npm ci
node --env-file=.env server.js
```

<details>
<summary>详细说明、操作与工程结构</summary>

## 项目简介

博客平台是这个集合里唯一的服务端应用。它依赖 Node.js、Express 与 MongoDB，不能部署到 GitHub Pages，因为登录、邀请码校验和权限控制都在 Express 层执行。

## 功能

- 账号存放于 MongoDB，使用邮箱 / 密码注册登录和服务端 session。
- 仅限邀请码注册：只有 `role=superadmin` 账号能通过 `POST /admin/invites` 生成一次性邀请码。
- 超管后台可管理账号、邀请码与内容维护。
- 服务端渲染视图、静态资源与文件上传。
- 通过环境变量配置：`MONGODB_URI`、`SESSION_SECRET`、`NODE_ENV`。
- 执行 `npm ci && npm start` 即可启动，默认端口 12399。

## 项目结构

```text
blog-platform/
├─ server.js              # Express app: sessions, invites, uploads, admin routes
├─ package.json
├─ views/                 # server-rendered templates
├─ public/                # static CSS / JS / images
├─ scripts/               # maintenance and seeding scripts
├─ uploads/               # user uploads (keep out of production snapshots)
└─ README_CN.md / README_EN.md / README_CN.md
```

原详细说明：[工程参考 · Implementation notes](#reference)。

## 边界与说明

- 不要提交 `.env`、`uploads/` 或日志。GitHub Pages 只会把文件原样公开，把这个目录部署上去等于在没有访问控制的情况下公开源码和数据。

</details>

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **Blog Platform · 工程工具<br>`scripts`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](scripts/README_cn.md) · [EN](scripts/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/blog-platform/scripts) |
| **博客平台 · 博客交互<br>`public/js`** | 查看文章操作、标签切换和主题设置对应的脚本。 | [中文](public/js/README_cn.md) · [EN](public/js/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform) |

<a name="reference"></a>

<details>
<summary>工程参考与历史实现 · Implementation notes</summary>

# blog-platform 部署与安全（原 Blog2.0）

本项目依赖 Node.js、Express、MongoDB 和服务端 session，不能直接部署到 GitHub Pages。
GitHub Pages 是公开静态文件托管，无法执行登录、邀请码或权限校验。请把后端部署到支持服务端
访问控制的主机；如需使用 `github.io` 作为入口，必须在前置身份网关后转发到后端。

复制 `.env.example` 为 `.env` 并填写真实值：

```text
MONGODB_URI=...
SESSION_SECRET=至少32位随机字符串
NODE_ENV=production
```

邀请码注册已强制启用。只有数据库中 `role=superadmin` 的账号可以调用
`POST /admin/invites` 生成一次性邀请码。邀请码不会自动在启动时生成，也不会写入公开目录。

## 本地运行

```powershell
npm ci
npm start
```

不要提交 `node_modules/`、`.env`、`uploads/` 或日志文件。

## 网络配置
server.js:
```
const HOST = process.env.HOST || '0.0.0.0'
const PORT = process.env.PORT || 12399
app.listen(PORT, HOST, () => {
  console.log(`✅ Server listening on http://${HOST}:${PORT}`)
})
```

查看localhost的值
```
hostname -I
//或者：
getent hosts
```

查看eth0
```
ip addr show
```

查看 12399 端口有没有被监听
```
ss -tulpn | grep 12399
```

配置 Windows 端口转发
```
# 把 Windows 的 12399 端口转发到 WSL 的 12399 端口
netsh interface portproxy add v4tov4 listenport=12399 listenaddress=0.0.0.0 connectport=12399 connectaddress=172.24.38.184
#其中 172.24.38.184 是你 WSL 的 IP，用 hostname -I 可以查到
```

关闭 Windows 防火墙拦截
```
# 放行 12399 端口
New-NetFirewallRule -DisplayName "Allow Port 12399" -Direction Inbound -LocalPort 12399 -Protocol TCP -Action Allow
```

查看局域网ip
```
ipconfig
```

邀请码获取
```
export INVITE_RECIPIENT=you@example.com
export SMTP_HOST=smtp.example.com
export SMTP_USER=smtp-user@example.com
export SMTP_PASS=your-smtp-pass
export SMTP_FROM="no-reply@example.com"
npm start
```

</details>

<a name="stars"></a>

## ⭐ Star 趋势与认可

如果这个项目对你有用，欢迎[⭐ 给 web-projects 点 Star](https://github.com/Etherealnymph/web-projects)。

下图和头像来自主站 web-projects，统计范围为整个仓库。

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="主站仓库 Star 历史">
    </picture>
  </a>
</p>

### 感谢贡献者

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="观澜主站贡献者"></a>
</p>

[贡献记录](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [提交反馈](https://github.com/Etherealnymph/web-projects/issues) · [项目维护者](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 许可证

本目录未声明统一的开源许可证。复用前请核对各文件的授权，未注明的部分请先联系作者。

[↑ 回到顶部](#top)
