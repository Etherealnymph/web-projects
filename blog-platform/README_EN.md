<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="../.github/readme/guanlan.svg" alt="Blog Platform" width="106"></a>
</p>

<h1 align="center">Blog Platform</h1>

<p align="center">
  <strong>Explore invitation-based accounts, publishing and moderation in a local blog.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="../.github/readme/setup-en.svg" alt="Setup guide"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform"><img src="https://img.shields.io/badge/Platform-Node.js-067998" alt="Node.js"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/blog-platform) &nbsp;·&nbsp; [Subprojects](#children) · [⭐ Star](#stars)

</div>

## Start here

Set up Node.js 24 and MongoDB, then configure .env using the setup guide. Open the local homepage before exploring invitations and account administration.

[Project notes](README_CN.md#reference)

Run from this project directory

```sh
npm ci
node --env-file=.env server.js
```

<details>
<summary>Detailed guide and project structure</summary>

## Overview

Blog Platform is the only server-side application in this collection. It needs Node.js, Express and MongoDB, and cannot run on GitHub Pages, because login, invite checks and role permissions are enforced in the Express layer.

## Features

- Email/password accounts stored in MongoDB, with server-side sessions.
- Invite-only registration: only a `role=superadmin` account can mint one-time invite codes through `POST /admin/invites`.
- Admin console for accounts, invites and content maintenance.
- Server-rendered views, static assets and file uploads.
- Environment-driven configuration: `MONGODB_URI`, `SESSION_SECRET`, `NODE_ENV`.
- One-command start with `npm ci && npm start`; the default port is 12399.

## Project structure

```text
blog-platform/
├─ server.js              # Express app: sessions, invites, uploads, admin routes
├─ package.json
├─ views/                 # server-rendered templates
├─ public/                # static CSS / JS / images
├─ scripts/               # maintenance and seeding scripts
├─ uploads/               # user uploads (keep out of production snapshots)
└─ README_EN.md / README_EN.md / README_CN.md
```

Original detailed notes (Chinese): [工程参考 · Implementation notes](README_CN.md#reference).

## Boundaries and notes

- Never commit `.env`, `uploads/` or logs. GitHub Pages only publishes files, so deploying this folder there would expose the source and data without access control.

</details>

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Blog Platform · Project tools<br>`scripts`** | Locate the scripts for resource preparation, builds and checks. Review input and output paths before running them. | [中文](scripts/README_cn.md) · [EN](scripts/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/blog-platform/scripts) |
| **Blog Platform · Blog controls<br>`public/js`** | Locate the scripts for post actions, tab changes and theme settings. | [中文](public/js/README_cn.md) · [EN](public/js/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform) |

<a name="stars"></a>

## ⭐ Star history & acknowledgements

If this project helped you, [⭐ Star web-projects on GitHub](https://github.com/Etherealnymph/web-projects).

The chart and portraits below cover the main web-projects repository.

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="Star history of the main repository">
    </picture>
  </a>
</p>

### Thanks to the contributors

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="Guanlan contributors"></a>
</p>

[Contributors](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [Report an issue](https://github.com/Etherealnymph/web-projects/issues) · [Maintainer](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 License

This directory has no blanket open-source license. Check individual file notices and ask the author before reusing material without stated terms.

[↑ Back to top](#top)
