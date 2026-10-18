# Roadwise Web - Agent Guidelines

Follow the [root guidelines](../../AGENTS.md) as well as these web-specific conventions.

## Commands & verification

Run these from `apps/web`:

- `bun run dev`: Start the Next.js development server with Turbopack on port 3000.
- `bun run typecheck`: Run TypeScript without emitting files.
- `bun run lint`: Run Biome checks for this workspace.
- `bun run test`: Run the database and HTTP API tests with Bun.

Don't run builds unless explicitly asked. Tests use temporary SQLite databases from `tests/database.ts` and inject a user lookup for authentication tests. They don't need live Turso or Clerk credentials. Preserve that isolation when adding tests.

## Application structure

- `src/app`: App Router pages, layouts, and route handlers. Public product pages live under `/app/[slug]`, management pages under `/dashboard`, and API routes under `/api/v1`.
- `src/actions`: Server actions for dashboard and public page mutations.
- `src/components`: Feature components; shared shadcn primitives live in `src/components/ui`.
- `src/server/http`: Effect HTTP API handlers, authentication middleware, and API assembly. Shared contracts come from `@roadwise/contracts`; Scalar serves API documentation at `/docs/api`.
- `src/db`: Drizzle schema, queries, and database logic. SQL migrations live in `migrations`.
- `src/lib/validations`: Zod schemas for forms and server actions.

## Code style & conventions

- **Imports**: Use `@/` for web `src` imports and workspace package names for shared code. Let Biome organize imports.
- **Components**: Follow the existing React 19 component patterns. Keep client components limited to code that needs browser APIs or interaction.
- **Server actions**: Use `"use server"`, validate input on the server, and verify app ownership through Clerk before accessing owner-only data.
- **API handlers**: Use the shared Effect contracts and API-key authentication layer. Keep response schemas, status codes, and errors consistent with the SDK and CLI.
- **Forms**: Use React Hook Form and Zod with the existing Base UI/shadcn components.
- **Errors**: Match the action's existing return shape, show useful feedback, and keep internal errors out of public responses. Preserve Next.js redirect and not-found behavior.
- **Database**: Import schemas from `@/db/schema`. Scope queries and mutations to the correct app and owner, preserve constraints, and avoid unnecessary round trips.
- **Styling**: Use Tailwind, theme tokens, and `cn()`. Handle loading, empty, and error states without adding continuous animations.

## Database & environment safety

- Runtime database configuration lives in `.env.local`. Migration and Studio commands use separate `.env.db.*` files, with `.env.db.example` as a template.
- Check the actual database target before running database commands. Keep local, staging, and production environments separate; never bypass migration safeguards or change live databases without explicit instructions.
- Generate new migrations for schema changes. Never edit an already applied migration.
- Keep secrets out of source, logs, test fixtures, and documentation.

## Biome configuration

The root `biome.json` controls formatting and linting. It disables both for `apps/web/src/components/ui/**`. Preserve that existing scope; don't add exclusions or suppressions to hide errors elsewhere.

