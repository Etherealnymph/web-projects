<div align="center">

![Hosting](https://img.shields.io/badge/Hosting-Server%20side-8b5cf6?style=flat-square) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Express%20%7C%20MongoDB-339933?style=flat-square)

# 博客平台

**自托管的 Express + MongoDB 博客：服务端 session、邀请码注册与超管后台。**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

[English](README_EN.md) · **简体中文** · [README 索引](README.md) · [全部项目](../README.md)



</div>

## 项目简介

博客平台是这个集合里唯一的服务端应用。它依赖 Node.js、Express 与 MongoDB，不能部署到 GitHub Pages，因为登录、邀请码校验和权限控制都在 Express 层执行。

## 功能

- 账号存放于 MongoDB，使用邮箱 / 密码注册登录和服务端 session。
- 仅限邀请码注册：只有 `role=superadmin` 账号能通过 `POST /admin/invites` 生成一次性邀请码。
- 超管后台可管理账号、邀请码与内容维护。
- 服务端渲染视图、静态资源与文件上传。
- 通过环境变量配置：`MONGODB_URI`、`SESSION_SECRET`、`NODE_ENV`。
- 执行 `npm ci && npm start` 即可启动，默认端口 12399。

## 网页入口

| 入口 | 链接 |
| --- | --- |
| 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| 在线页面 | *未部署到 GitHub Pages：它需要 Node.js + MongoDB 与服务端访问控制* |
| 本地 | 把 `.env.example` 复制为 `.env` 并填写真实值，然后执行 `npm ci && npm start`，打开 `http://localhost:12399/`。 |

## 项目结构

```text
blog-platform/
├─ server.js              # Express app: sessions, invites, uploads, admin routes
├─ package.json
├─ views/                 # server-rendered templates
├─ public/                # static CSS / JS / images
├─ scripts/               # maintenance and seeding scripts
├─ uploads/               # user uploads (keep out of production snapshots)
├─ README_ORIGINAL.md    # original deployment notes
└─ README.md / README_EN.md / README_CN.md
```

原详细说明：[README_ORIGINAL.md](README_ORIGINAL.md)。

## 边界与说明

- 不要提交 `.env`、`uploads/` 或日志。GitHub Pages 只会把文件原样公开，把这个目录部署上去等于在没有访问控制的情况下公开源码和数据。

## 其他项目

| 项目 | README | 网页 |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README.md) | [打开](https://etherealnymph.github.io/web-education/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README.md) | [打开](https://etherealnymph.github.io/web-education/bilingual-dictionary/) |
| **Circuit Lab** / 观澜电路 | [README](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README.md) | [打开](https://etherealnymph.github.io/web-education/circuit-lab/) |
| **Field Drift** / 场海 | [README](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | [打开](https://etherealnymph.github.io/web-education/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README.md) | [打开](https://etherealnymph.github.io/web-education/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README.md) | [打开](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README.md) | [打开](https://etherealnymph.github.io/web-education/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README.md) | [打开](https://etherealnymph.github.io/web-education/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README.md) | [打开](https://etherealnymph.github.io/web-games/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [打开](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README.md) | [打开](https://etherealnymph.github.io/web-education/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README.md) | [打开](https://etherealnymph.github.io/web-education/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README.md) | [打开](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(需服务端)* |


更多单页实验、游戏与工具见[仓库根 README](../README.md)。

## 作者

**Etherealnymph**

更多项目：[web-projects](https://github.com/Etherealnymph/web-projects) · [项目总入口](https://etherealnymph.github.io/web-projects/index.html#projects)
