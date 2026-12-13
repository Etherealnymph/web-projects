# Supabase 单校接入

本地演示不需要云账号。正式模式使用学校邮箱验证码、Supabase Auth 和 Supabase PostgreSQL。以下操作由有权限的项目管理员在单独的试点项目中执行。不要把项目密码、密钥或验证码发在聊天或提交到仓库。

## 1. 准备数据库

在 Supabase SQL Editor 执行 [schema.sql](schema.sql)。业务表存放在 `zhiji` 私有 schema 中，不要加入 Data API 公开列表，不要向 `anon` 或 `authenticated` 授予这些表的权限。浏览器只访问 Node 服务。数据库连接角色需要该 schema 的使用权、表的读写权限、序列使用权和执行事务锁的权限。

从 Dashboard 的 Connect 复制数据库 URL。长期运行的 Node 进程可用 Direct connection，在只有 IPv4 的环境可选 Session pooler。主机和用户名直接使用项目面板提供的值，具体见 [Supabase 数据库连接说明](https://supabase.com/docs/guides/database/connecting-to-postgres)。替换密码时对密码中的保留字符作 URL 编码。服务端强制验证 TLS 证书，不要在 URL 内添加 `sslmode` 等 SSL 参数。需要指定根证书时将 CA 文件绝对路径写入 `PG_CA_FILE`。

## 2. 开启学校邮箱验证码

启用 Email 登录和新用户注册。按 [Supabase 无密码邮件登录](https://supabase.com/docs/guides/auth/auth-email-passwordless) 将 Magic Link 邮件模板调整为展示验证码，例如以下片段。

```html
<p>你的知集登录验证码为 <strong>{{ .Token }}</strong>。请勿转发。</p>
```

面向真实学生发信之前配置 [自定义 SMTP](https://supabase.com/docs/guides/auth/auth-smtp)。默认邮件服务限制了可接收邮件的地址。配置发件人、发送频率、验证码有效期并在两种不同邮箱上试投递。

知集在发送和验证时精确匹配 `SCHOOL_DOMAINS`，验证返回的邮箱和确认状态。若需限制直接访问 Supabase Auth 的站外注册，可在 Supabase 侧同步配置 [Before User Created Hook](https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook)。邮箱验证仅能证明邮箱控制权，试点请选用仅面向在校生发放的域名。

## 3. 配置和启动

将 [.env.example](../.env.example) 复制到用户私有配置目录，改名为 `config.env` 并填写真实值。也可以通过托管环境的密钥配置注入变量。环境变量优先于配置文件。

Windows PowerShell 可在项目目录运行以下命令。若已有配置文件，请直接编辑原件。

```powershell
$folder = Join-Path $env:LOCALAPPDATA 'zhiji-market'
New-Item -ItemType Directory -Force -Path $folder
$target = Join-Path $folder 'config.env'
if (-not (Test-Path -LiteralPath $target)) {
  Copy-Item -LiteralPath '.env.example' -Destination $target
}
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

将最后一行生成的随机值安全保存为 `LOG_KEY`。不要在每次启动时生成新值，否则无法查看此前加密的命中原文。

| 设置 | 含义 |
| --- | --- |
| `CAMPUS_MODE=supabase` | 启用正式模式，缺失关键配置会停止启动。默认 `demo` 仅允许回环访问 |
| `SCHOOL_NAME`、`SCHOOL_DOMAINS` | 单校名称及其学生邮箱域名。域名不含 @，多个域名用英文逗号分隔，不接受通配符 |
| `SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY` | 项目 URL 及 Publishable Key。无需把 service_role 提供给前端 |
| `DATABASE_URL`、`LOG_KEY` | 服务端数据库连接与 32 字节随机密钥的 Base64 编码 |
| `ADMIN_IDS` | 管理员的 Supabase Auth 用户 UUID，多个用英文逗号分隔。首次可留空，用目标学校邮箱完成登录后在 Auth Users 查 UUID，再填入并重启。建议至少两名管理员，避免仲裁本人订单 |
| `PORT`、`HOST` | 默认 8317、127.0.0.1。与反向代理在同一主机可保持默认值 |
| `PUBLIC_ORIGIN` | 经 HTTPS 反向代理上线时填写外部源，如 `https://market.example.edu.cn`，结尾不加斜杠。代理需保留原始 Host，转发页面和 /api。正式外部站点使用 Secure Cookie |
| `FEE_BPS` | 默认 500 即 5%，范围 0～9900。只影响新订单，退款不收取 |
| `WELCOME`、`DAILY`、`TOPUP_LIMIT` | 注册赠送、签到奖励、每日模拟充值上限，单位为整币 |
| `PRODUCT_MAX`、`BOUNTY_MAX`、`LOG_DAYS` | 商品最高价、悬赏最高价和命中原文保留天数 |

```powershell
npm ci --omit=dev --ignore-scripts
npm start
```

检查控制台显示「Supabase」。若显示「本地演示」，请检查配置文件位置、进程运行用户与环境变量，避免对外开放演示账号。会话有效期为 12 小时，退出会移除服务端会话。正式登录使用邮件验证码，不使用演示账号切换。

## 4. 试点验收

- 使用非学校域名，确认拒绝发送。使用学生邮箱接收验证码，重新登录后余额不应重复增加。前台不应显示邮箱。
- 用 A 账号发布普通商品，B 账号购买，检查扣款、快照和申诉。独立管理员 C 处理仲裁，验证退款撤权及账本平衡。
- 分别验证悬赏超时、交付权限和管理员复核。检查管理员打开命中原文后是否出现查阅记录。
- 站点对外开放前确认 HTTPS、数据库备份与恢复、密钥保存、限流、投诉渠道和运营责任人。服务端的限流基于进程与连接地址，代理部署时应在网关另行限制客户端请求。
- 数据保留、隐私告知、学校授权和内容治理由试点方根据实际运营环境核实。模拟充值不收取任何款项。
