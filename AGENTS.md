# Roadwise - Agent Guidelines

## Project overview

Roadwise is an open-source feedback tool for developers, licensed under MIT. Users can submit feature requests, vote, and leave comments. Developers have a dashboard for managing their apps, feedback boards, public page appearance, and product news.

The web app is the main product today. The API, TypeScript SDK, and CLI are early: they support looking up the authenticated user and listing apps, with login and configuration commands in the CLI. Feedback management through these tools, a Raycast extension, and MCP support are planned. Check the implementation before describing a feature as available; landing page demos include planned workflows.

## Repository layout

- `apps/web`: Next.js App Router application, dashboard, public pages, and API. Uses React, Tailwind CSS, shadcn/ui with Base UI, Clerk, and Drizzle with Turso/libSQL.
- `apps/cli`: Bun CLI built with Effect's CLI APIs. Uses the SDK to talk to Roadwise.
- `packages/contracts`: Shared Effect schemas, HTTP API definitions, and authentication contracts.
- `packages/sdk`: Typed API client with both Effect and Promise interfaces.

Read [apps/web/AGENTS.md](apps/web/AGENTS.md) before working on the web app. Workspace scripts live in each package's `package.json`; root scripts coordinate them.

## Communication & interaction

- **Be direct and honest**: Explain trade-offs and point out simpler solutions. Don't dress up a bad idea.
- **Questions are read-only**: Answer questions without editing files. An obvious, trivial fix still needs a request to make the change.
- **Analyze before coding**: Read the relevant code and understand the current behavior before implementing.
- **Stop on ambiguity**: Ask when requirements conflict or an implementation decision would materially change the scope. Discuss large refactors before starting them.
- **No unprompted documentation**: Don't create walkthroughs, reports, or documentation files unless asked.
- **Suggest guideline updates**: If updating an `AGENTS.md` would help future work, suggest the specific change and explain why. Get approval before making an unrequested documentation change.

## Workflow, Git & safety

- **Keep changes focused**: Solve the requested problem with the simplest approach that fits the existing code. Clean up imports and obsolete code when replacing an implementation.
- **Do not commit unless asked**: When asked, use lowercase conventional commit messages. Add a body only when the reasoning needs explanation.
- **Protect live environments**: Don't change production, live databases, or daily-driver build/preview channels without explicit instructions. Name the environment and action before touching them.
- **Check database targets**: A command named `local` can still point at a remote database. Verify the target before database work and never bypass migration safeguards.
- **Match ceremony to the task**: Use one agent for routine work. If parallel agent work is requested, assign file ownership before starting.

## Commands & execution

Run these from the repository root:

- `bun run dev`: Start the web development server on port 3000.
- `bun run typecheck`: Run workspace typecheck scripts.
- `bun run lint`: Run Biome checks across the repository.
- `bun run test`: Run workspace test scripts; currently runs the web tests.
- `bun test packages/sdk/src/index.test.ts`: Run the SDK tests, which have no package test script yet.
- `bun run apps/cli/src/index.ts --help`: Inspect CLI commands without calling the API.

- **Builds**: Don't run build commands unless explicitly asked. Use lightweight checks appropriate to the change.
- **Bun first**: Use `bun` and `bunx`. Don't use npm or yarn, or add dependencies without confirmation.
- **Scripting**: Prefer Bun/TypeScript or Nushell. Use Python only when it is clearly the best fit or specifically requested.
- **Local CLI work**: Use `--dev` or an explicit `--url` for commands that contact a server. The default URL is the hosted Roadwise service.

## Architecture & code quality

- **Shared API contracts**: Define endpoints, schemas, and API errors in `packages/contracts`. Implement handlers in `apps/web/src/server/http` and consume them through the SDK. Avoid duplicating request and response types across clients.
- **Compatibility**: Consider the web API, SDK, and CLI together when changing a contract. Preserve supported configuration aliases and response behavior unless a breaking change is explicitly intended.
- **Strict TypeScript**: Prefer inference and idiomatic TypeScript. Avoid `any`, broad casts, and helpers that only hide a type assertion.
- **No suppression**: Don't use `@ts-ignore`, `@ts-expect-error`, or lint disables to silence errors. Fix the cause.
- **Naming & formatting**: Prefer kebab-case files, camelCase values, and PascalCase components and types. Follow the root Biome configuration for formatting and imports.
- **Keep things simple**: Avoid speculative abstractions and dependencies. Comments should explain behavior or intent that the code doesn't make clear.
- **Verification**: Check the changed behavior and affected clients. Database and API tests use isolated SQLite fixtures; keep tests independent of live credentials and databases.

## UI & product copy

- **Minimal & intentional**: Follow the existing Tailwind/shadcn theme, use `lucide-react` icons, and keep layouts readable. Don't force a true black background unless asked.
- **Empty & error states**: Handle loading, empty data, and failures. Use Sonner for toast feedback where appropriate.
- **Performance**: Keep queries and client work efficient. Avoid continuous pulse, shimmer, blur, or spinner animations that keep repainting.
- **Copy**: Use short, plain language. Avoid hype, decorative clutter, and em dashes. Describe shipped behavior accurately and label planned features.

## Research & knowledge retrieval

- Use Context7 for library documentation when available, then official documentation or web search as needed.
- Check installed versions before applying examples. The API and CLI use Effect 4; don't assume examples for older versions apply.
