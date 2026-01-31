# Repository Guidelines

## Project Structure & Module Organization
- `src/`: Application code. Key folders: `components/`, `modules/` (feature modules), `router/`, `store/`, `locales/` (i18n), `styles/`, `utils/`, `widgets/`, `assets/`.
- `__tests__/`: Unit tests (Vitest + Vue Test Utils).
- `public/`: Static assets served as‑is.
- Config: `vite.config.ts`, `eslint.config.js`, `.stylelintrc.cjs`, `uno.config.ts`.
- Aliases: `@` → `src/` (see `vite.config.ts`).

## Build, Test, and Development Commands
- `pnpm dev`: Start Vite dev server (with host exposure).
- `pnpm build`: Production build.
- `pnpm preview`: Preview production build locally.
- `pnpm test`: Run unit tests with Vitest (jsdom env).
- `pnpm test:coverage`: Run tests with coverage.
- `pnpm lint` / `pnpm lint:fix`: ESLint check/fix.
- `pnpm stylelint` / `pnpm stylelint:fix`: Stylelint check/fix for SCSS/Vue styles.

## Coding Style & Naming Conventions
- Language: TypeScript + Vue 3 SFCs.
- ESLint: v9 with Vue/TS plugins and Stylistic. Defaults: 2‑space indent, single quotes, no semicolons, spaced object braces, no trailing spaces.
- CSS/SCSS: Stylelint with BEM‑like class pattern (e.g., `.button`, `.button__icon`, `.button--primary`). Avoid vendor prefixes; use SCSS where needed.
- Components: PascalCase for Vue components (`UserCard.vue`). Files live in `components/` or feature `modules/<Feature>/`.
- Imports: Prefer auto‑imports where configured; otherwise use `@/...` alias.

## Testing Guidelines
- Framework: Vitest + `@vue/test-utils` in `__tests__/` (e.g., `__tests__/HelloWorld.spec.ts`).
- Environment: jsdom (configured in `vite.config.ts`).
- Run: `pnpm test` locally; add focused tests for new features and fixes. Use `pnpm test:coverage` before PRs when feasible.

## Commit & Pull Request Guidelines
- Branching: Do not commit directly to protected branches (`main`, `master`, `dev`, `release`). Create feature branches (e.g., `feat/user-login`) and open PRs.
- Commits: Use concise, imperative messages. Conventional types are common here (e.g., `feat:`, `fix:`, `chore:`), emojis optional.
- Pre‑commit: Husky + lint‑staged auto‑fix staged `*.{js,ts,vue}`; ensure a non‑empty staged diff.
- PRs: Include what/why, linked issues, and screenshots/GIFs for UI changes. Ensure `pnpm lint` and `pnpm test` pass.

## Security & Configuration Tips
- Environment: `.env.development`, `.env.prod`. `VITE_ROUTER_MODE=hash` is used for GitHub Pages; update as needed.
- Engines: Node >= 22.x, pnpm >= 9.x. Install with `pnpm i`.

## Documentation
- Product Requirement Document：The document that describes the requirements of the project, including the architecture, design, and implementation of the project. The path file is `.project/requirements.md`.
- Task List: The document that describes the tasks of the project, including the task name, task description, task priority, task status, task remarks, etc. After feature implementation, you need to update the task status and remarks, you can also add new tasks if necessary. The path file is `.project/task_list.md`.
- Interface Document: The document that describes the interface of the project, represents as the format of OpenAPI, and the path file is `../interface.md`, shared by the front-end and back-end systems. before every feature implementation, you need to confirm or finish the interface definition. If one interface is defined, you need to use msw to mock the interface default.
- Prompt Record: The document that records the prompts used in the project, including the prompt content, prompt status, etc. The path file is `.project/prompts.md`.
- Others:
1. if requirement、tasks、prototype、design prompt、mockup、test case that files related to system are changed, you need to update the corresponding document.

## Theme & UI System
- Visual Direction: Modern, calm, data-centric UI with soft surfaces, clear hierarchy, and focused accents.
- Typography: Prefer `Manrope`, `Space Grotesk`, or `IBM Plex Sans` if available; fallback to system sans. Headings 20–32px, body 13–14px, labels 12px.
- Color Tokens:
  - Brand: #3A5AE0 (primary), #1F2A44 (deep ink), #F0F3FF (tint)
  - Neutrals: #FFFFFF (surface), #F5F7FB (panel), #E6EAF2 (border), #9AA3B2 (muted text)
  - Status: #2DBE87 (success), #F2B84B (warning), #E24A4A (danger), #6C7A93 (info)
  - Background: gradient-free light base; use subtle panel elevation to separate layers.
- Spacing & Radius: 8px grid; 12px/16px common paddings; radius 10–14px for cards, 6–8px for inputs.
- Elevation: soft shadows only (e.g., 0 6px 24px rgba(18, 24, 40, 0.08)).
- Components: Use Element Plus defaults first; override only for spacing, typography, and subtle surfaces.
- Motion: 120–200ms ease-out for hover/press; avoid heavy animations.
