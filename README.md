# 🌸 apang-timeline (时间线记录工具)

一个设计精美、响应迅速的个人时间线记录与统计 Web 应用程序。它采用现代前后端分离架构，前端使用 React 与 Tailwind CSS v4 构建，后端使用 Hono 框架运行于 Cloudflare Workers，并无缝集成 Cloudflare D1 关系型数据库。

---

## ✨ 主要功能

1. **时间事件记录**：支持记录事件标题（不超过 20 字）、发生日期以及标签分类。
2. **标签智能识别与自定义**：
   - 智能识别标题中的关键词（如 “毕业” -> `#人生`，“旅行” -> `#旅行`，“上班” -> `#工作`，“在一起” -> `#爱情`，“生日” -> `#纪念日`）。
   - 支持动态创建和保存自定义标签。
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

为了在本地开发时运行 API，需要使用 Wrangler 将数据库 schema 初始化到本地 D1 模拟器：

```bash
# 执行表结构创建
pnpm wrangler d1 execute timeline_db --local --file=./database/schema.sql

# 导入初始化演示数据 (可选)
pnpm wrangler d1 execute timeline_db --local --file=./database/seed.sql
```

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

根据 ESLint、TypeScript 和 Prettier 规则校验代码：

```bash
pnpm format
pnpm lint
```

---

## 🌐 部署至 Cloudflare

### 1. 线上数据库初始化 (D1 Remote)

在首次部署或数据库结构变更时，需要将 schema 运行至线上 D1 数据库：

```bash
# 执行线上表结构创建
pnpm wrangler d1 execute timeline_db --remote --file=./database/schema.sql
```

### 2. 构建并发布应用

```bash
# 构建前端及编译后端 Worker
pnpm build

# 发布到 Cloudflare Workers & Pages
pnpm deploy
```
