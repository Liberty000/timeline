# My timeline project

## Setup

- Use `pnpm` only; use `pnpm.cmd` on Windows if needed.
- Install dependencies: `pnpm install`
- Start development server: `pnpm dev`

## Cloudflare integration

When deploying to Cloudflare:

- Build: `pnpm build`
- Deploy: `pnpm wrangler deploy`

## Style

- Use `tailwindcss`

## Code generation

- 有不确定的地方， 不要随便弄一个默认方式. 询问我采用什么方式，或者提供几个方案我来选择
- 代码必须按照最佳实践的规范来，尽量保持简洁，采用分模块的方式，单一职责，高内聚低耦合，可单元测试
- Follow rules defined in `tsconfig.json`, `.prettierrc`, and `eslint.config.ts`
- After modifying code, run `pnpm lint` to validate
