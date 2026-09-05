# My timeline project

## Setup

- Use `pnpm` only; use `pnpm.cmd` on Windows if needed.
- Start development server: `pnpm dev`

## Cloudflare integration

When deploying to Cloudflare: 提示用户执行以下命令，不要自己执行！

- Build: `pnpm build`
- Deploy: `pnpm wrangler deploy`

## Style

- Use `tailwindcss`

## Code generation

- 不要执行数据库迁移命令，需要时提示用户
- 不要随便修改环境配置，如果有修改需求，必须经过我的允许
- 不要直接修改依赖安装状态、pnpm store 或触发依赖安装；如果代码需要新增依赖，先通知我手动添加依赖
- 有不确定的地方， 不要随便弄一个默认方式. 询问我采用什么方式，或者提供几个方案我来选择
- 代码必须按照最佳实践的规范来，尽量保持简洁，采用分模块的方式，单一职责，高内聚低耦合，可单元测试
- 新增或修改前后端 API 时，必须优先在共享契约模块统一定义 Schema，并从 Schema 推导 TypeScript 类型；
  前端响应解析和后端请求校验都应复用同一份契约，避免手写重复类型或直接 `as` 断言 API 数据
- typescript and react component use function instead of const箭头函数
- Follow rules defined in `tsconfig.json`, `.prettierrc`, and `eslint.config.ts`
- After modifying code, run `pnpm lint` to validate
