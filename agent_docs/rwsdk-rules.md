# RWSDK Rules

Comprehensive patterns from the official RedwoodSDK LLM rules.

## React Server Components (RSC)

- All components are server components by default.
- Server components render on server as HTML, streamed to browser.
- Server components **cannot** use state, effects, or event handlers.
- Server components can be async and wrapped in Suspense.
- Only add `"use client"` when you need interactivity, browser APIs, or event listeners.
- Keep client components small — move logic to server components or server functions.

### Data Fetching in Server Components

```tsx
export async function TodoList({ ctx }) {
  const todos = await db.todo.findMany({ where: { userId: ctx.user.id } });
  return (
    <ol>
      {todos.map((todo) => <li key={todo.id}>{todo.title}</li>)}
    </ol>
  );
}
```

### Server Functions

- Mark with `"use server"` at top of file.
- Access request context via `requestInfo`:

```tsx
"use server";
import { requestInfo } from "rwsdk/worker";

export async function addTodo(formData: FormData) {
  const { ctx } = requestInfo;
  const title = formData.get("title");
  await db.todo.create({ data: { title, userId: ctx.user.id } });
}
```

## Routing

Routes matched in order. Trailing slashes normalized.

```tsx
// Static
route("/about", AboutPage)

// Dynamic params
route("/users/:id", ({ params }) => <>User {params.id}</>)

// Wildcard
route("/files/*", ({ params }) => <>File: {params.$0}</>)
```

### Co-located Routes

Create `src/app/pages/<section>/routes.ts`:

```tsx
import { route } from "rwsdk/router";
import { BlogPostPage } from './BlogPostPage';

export const routes = [
  route('/', BlogLandingPage),
  route('/post/:postId', BlogPostPage),
];
```

Import with `prefix()` in `worker.tsx`:

```tsx
import { prefix } from "rwsdk/router";
import { routes as blogRoutes } from '@/app/pages/blog/routes';

export default defineApp([
  render(Document, [
    route('/', HomePage),
    prefix('/blog', blogRoutes),
  ]),
]);
```

### Response Types

```tsx
// JSX (default — rendered as RSC)
route("/", () => <HomePage />)

// JSON
route("/api/users", () => Response.json({ users: [] }))

// Plain text
route("/health", () => new Response("OK", { status: 200 }))
```

## Interruptors

Middleware functions that run before route handlers. Can short-circuit with a Response or mutate `ctx`.

```tsx
async function myInterruptor({ request, params, ctx }) {
  // Mutate ctx
  ctx.someData = "value";
  // OR short-circuit
  // return new Response('Unauthorized', { status: 401 });
}
```

### Auth Interruptors

```tsx
export async function requireAuth({ request, ctx }) {
  if (!ctx.user) {
    return new Response(null, {
      status: 302,
      headers: { Location: "/user/login" },
    });
  }
}
```

### Role-Based Access

```tsx
export function hasRole(allowedRoles) {
  return async function ({ request, ctx }) {
    if (!ctx?.user || !allowedRoles.includes(ctx.user.role)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }
  };
}

export const isAdmin = hasRole(["ADMIN"]);
export const isEditor = hasRole(["ADMIN", "EDITOR"]);
```

### Composing Interruptors

```tsx
route("/api/users", [
  logRequests,
  requireAuth,
  validateUser,
  async ({ request, ctx }) => {
    const user = await db.user.create({ data: { ... } });
    return Response.json(user, { status: 201 });
  },
]);
```

## Middleware (App-Level)

Runs on every request in `defineApp`, before routes:

```tsx
export default defineApp([
  setCommonHeaders(),
  async ({ ctx, request, response }) => {
    // Setup DB, sessions, user context
    ctx.session = await sessions.load(request);
    if (ctx.session?.userId) {
      ctx.user = await db.user.findUnique({ where: { id: ctx.session.userId } });
    }
  },
  render(Document, [
    // routes
  ]),
]);
```

## General Guidelines

- Use Web APIs (fetch, Request/Response, URL, WebSockets) over node deps.
- Structure response data consistently with proper status codes.
- Handle errors gracefully with appropriate error responses.
- Create focused, single-responsibility interruptors.
- Organize interruptors in `src/app/interruptors.ts`.
