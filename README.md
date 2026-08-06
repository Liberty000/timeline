# 🌸 apang-timeline (时间线记录工具)

一个设计精美、响应迅速的个人时间线记录与统计 Web 应用程序。它采用现代前后端分离架构，前端使用 React 与 Tailwind CSS v4 构建，后端使用 Hono 框架运行于 Cloudflare Workers，并无缝集成 Cloudflare D1 关系型数据库。

---

## ✨ 主要功能

1. **时间事件记录**：支持记录事件标题（不超过 20 字）、发生日期以及标签分类。
2. **标签智能识别与自定义**：
3. **时间差动态计算**：自动计算距离事件发生已过去的时间（或距离未来事件的倒计时），以“X年 X月 X天”的友好格式精确展示。
4. **检索与排序**：支持通过标题和标签进行实时搜索过滤，并可按“最新时间”或“最早时间”进行双向排序。
5. **极致视觉设计**：
   - 针对不同标签（如人生、旅行、工作、爱情、纪念日）展示独特的渐变色主题背景和动态 SVG 矢量背景图。
   - 丝滑微交互、精美毛玻璃模糊特效（Glassmorphism）和现代艺术字体配合。
6. **响应式适配**：完美适配移动端与桌面端（采用双栏式响应网格布局）。

---

## 🛠️ 技术栈

### 前端 (Frontend)

- **核心框架**：React 19 & TypeScript
- **样式方案**：Tailwind CSS v4 & CSS 自定义变量主题
- **路由管理**：React Router v7 (Hash Router 适配 SPA 静态托管)
- **构建工具**：Vite 8 & `@tailwindcss/vite`

### 后端 (Backend)

- **运行环境**：Cloudflare Workers (Serverless 边缘运行)
- **API 框架**：Hono v4 (超轻量高性能边缘 API 框架)
- **数据库**：Cloudflare D1 (基于 SQLite 的边缘分布式关系型数据库)
- **开发与部署**：Wrangler CLI v4 & `@cloudflare/vite-plugin`

---

## 📂 项目结构

- [package.json](./package.json) - 依赖项、Lint 脚本及开发/构建指令。
- [wrangler.jsonc](./wrangler.jsonc) - Cloudflare Workers 运行配置。
- [vite.config.ts](./vite.config.ts) - Vite 构建及 Cloudflare 插件配置。
- **src/** - 前端 React 应用主目录。
  - **components/** - 可复用的 UI 组件。
  - **pages/** - 页面层组件。
  - **utils/** - 各种共通函数
  - **types/** - 前端全局类型定义。

- **worker/** - 后端 Hono API 目录。
  - **api/** - 各个接口的处理handler

---

## 🚀 本地开发与环境准备

按照 [AGENTS.md](./AGENTS.md) 规则，本项目统一使用 `pnpm` 包管理工具。

### 1. 安装项目依赖

```bash
pnpm install
```

### 2. 数据库初始化 (D1 Local)

为了在本地开发时运行 API，推荐使用 D1 migrations 初始化或更新本地数据库：

```bash
# 应用尚未执行的本地迁移
pnpm db:migrate:local
```

如果需要重建本地数据库，可以执行本地 reset 脚本：

```bash
# 仅限本地开发，会删除并重建表
pnpm db:reset:local
```

> `database/schema.sql` 仅用于本地重置，禁止使用 `--remote` 执行。

### 3. 生成环境变量与绑定类型 (Wrangler Types)

为了避免 IDE 报错并获得完整的 D1 绑定类型提示，运行：

```bash
pnpm typegen
```

这将会在项目根目录下生成或更新 `worker-configuration.d.ts`。

### 4. 启动本地开发服务

```bash
pnpm dev
```

此命令将启动 Vite 开发服务器（同时集成 Cloudflare Worker 后端 API 代理），可在浏览器中实时调试完整的前后端逻辑。

### 5. 代码质量检查

格式化、ESLint 与 TypeScript 校验分别使用以下命令：

```bash
# 按 Prettier 规则格式化代码（会改写文件）
pnpm format

# 运行 ESLint
pnpm lint

# 运行 TypeScript 校验并构建项目
pnpm build
```

---

## 🗃️ 数据库迁移

数据库结构变更必须通过 `database/migrations/` 下的迁移脚本提交。迁移文件使用简单数字编号，例如 `0001.sql`、`0002.sql`、`0003.sql`。Wrangler 会按顺序执行，并记录在 D1 的迁移表中。

```bash
# 手动创建下一个编号的迁移文件，例如：
# database/migrations/0002.sql

# 本地应用迁移
pnpm db:migrate:local

# 线上应用迁移
pnpm db:migrate:remote
```

迁移脚本禁止包含 `DROP TABLE`、`TRUNCATE`、`DELETE FROM` 等破坏性 SQL。CI 会执行迁移检查，防止破坏性 SQL 进入 remote migration。

提交前应执行：

```bash
pnpm lint:migrations
```

添加数据库字段时，新建下一个编号的迁移文件并写入 `ALTER TABLE`。例如给 `events` 表添加 `location` 字段：

```sql
ALTER TABLE events ADD COLUMN location TEXT;
```

如果字段需要默认值，优先使用可兼容旧数据的写法：

```sql
ALTER TABLE events ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0;
```

迁移执行后，还需要同步更新 `database/schema.sql`，确保本地 reset 后得到最新结构；然后再更新后端 SQL、TypeScript 类型和前端表单/展示逻辑。

---

## 🌐 部署至 Cloudflare

### 1. 线上数据库迁移 (D1 Remote)

首次部署或数据库结构变更时，只能通过 D1 migrations 更新线上数据库：

```bash
# 应用尚未执行的线上迁移
pnpm db:migrate:remote
```

禁止对线上数据库执行 `pnpm wrangler d1 execute timeline_db --remote --file=./database/schema.sql`。

### 2. 构建并发布应用

```bash
# 构建前端及编译后端 Worker
pnpm build

# 发布到 Cloudflare Workers & Pages
pnpm deploy
```
