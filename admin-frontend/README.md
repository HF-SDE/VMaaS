# VMaaS admin frontend

Next.js 16 (App Router) admin UI for VMaaS, built with shadcn/ui on Base UI and Tailwind CSS v4.

## Scripts

- `npm run dev` – starts the Next.js dev server (`next dev`).
- `npm run build` – builds the production bundle (`next build`).
- `npm run start` – serves the production build (`next start`).
- `npm run lint` – runs ESLint (`eslint`).
- `npm run typecheck` – type-checks the project without emitting (`tsc --noEmit`).
- `npm run test` – runs the Vitest suite once (`vitest run`).
- `npm run test:watch` – runs Vitest in watch mode (`vitest`).
- `npm run format` – formats all `.ts`/`.tsx` files with Prettier.

## Configuration

Environment variables are parsed in `lib/config.ts`; see `config/environment-variables/.env.admin-frontend.example` at the repo root. Under Docker the compose files in `docker/` set them; `NEXT_PUBLIC_BACKEND_URL` is inlined by Next at build time, so the production image takes it as a build argument.

## Adding components

To add a shadcn/ui component, run:

```bash
npx shadcn@latest add button
```

This places the component in `components/ui/` (the `aliases.ui` entry in `components.json`).

## Using components

Import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```
