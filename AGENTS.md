# rumrumeat

Restaurant discovery app built with RWSDK (RedwoodSDK) on Cloudflare Workers.

## Stack

- **RWSDK** (rwsdk@beta) — React Server Components on Cloudflare Workers
- **React 19** — RSC by default, `"use client"` only when needed
- **TypeScript**, **Vite**, **pnpm**
- **Cloudflare Workers** — deployed via `wrangler`
- Secrets via `wrangler secret put`; vars in `wrangler.jsonc`

## Project Structure

```
src/
  worker.tsx          # App entrypoint: defineApp, routes, middleware
  client.tsx          # Client-side hydration
  app/
    document.tsx      # HTML document shell
    headers.ts        # Common response headers
    pages/            # Page components (co-locate routes.ts per section)
    shared/           # Shared utils (links, etc)
  places/             # Google Places API client + types
```

## Dev Commands

```bash
pnpm dev              # Start dev server
pnpm build            # Production build
pnpm check            # Generate types + typecheck
pnpm release          # Build + deploy to Cloudflare
```

## RWSDK Patterns

Detailed rules in `agent_docs/rwsdk-rules.md` (if present). Key points:

- **RSC by default**. Only add `"use client"` for interactivity/browser APIs.
- **Server functions** use `"use server"` directive, access ctx via `requestInfo`.
- **Routes**: `route(path, handler)` or `route(path, [interruptors..., handler])`.
- **Co-locate routes**: `src/app/pages/<section>/routes.ts`, import with `prefix()`.
- **Interruptors**: middleware fns that short-circuit with `Response` or mutate `ctx`.
- **Web APIs first**: fetch, Request/Response, URL, WebSockets — avoid node deps.

## Beads (bd) Issue Tracking

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --status in_progress
bd close <id>
bd sync               # Sync with git
```

## Session Completion

When ending a session with code changes:

1. File issues for remaining work (`bd`)
2. Run `pnpm check` if code changed
3. Update issue status
4. **Push**: `git pull --rebase && bd sync && git push`
5. Verify `git status` shows up to date
