# Nuxt Boilerplate

A server-rendered Nuxt 4 starter with Vue 3, strict TypeScript, Pinia and an example REST client. English, Uzbek and Russian pages share the same routes. Two Nitro endpoints run locally; **authentication requires your own backend**.

## Run locally

Use Node.js 24 LTS (24.15 or newer in the 24.x line) and npm 11. The lockfile is committed. Run these commands from the repository root:

```sh
git clone https://github.com/ExcuseMeBro/nuxt-boilerplate.git
cd nuxt-boilerplate
nvm install
nvm use
cp .env.example .env
npm ci
npm run dev
```

If you don't use nvm, install Node directly and skip the two nvm commands. Open [localhost:3000](http://localhost:3000). Click **REST API demo** to call the local hello endpoint. No database or credentials are needed for this example.

| URL               | What to expect                                                                   |
| ----------------- | -------------------------------------------------------------------------------- |
| `/`, `/uz`, `/ru` | Localized landing page with a VueUse Motion entrance and REST example            |
| `/users`          | Two local example records rendered by `UserList`, not a backend directory        |
| `/login`          | Email/password form; pending and failure states until an API accepts the request |
| `/api/v1/hello`   | GET → `{"message":"Hello from REST API."}`                                       |
| `/api/v1/health`  | GET → status, service name and ISO timestamp; not a dependency readiness check   |

Page paths also accept the Uzbek and Russian prefixes (for example `/uz/users`). The API paths do not. An unknown page returns a localized HTTP 404.

## Configuration

Use `.env` for local development. The values below are public: never put credentials or signing keys in them. Restart the development server after changes.

| Variable                        | Example                        | Purpose                                       |
| ------------------------------- | ------------------------------ | --------------------------------------------- |
| `NUXT_PUBLIC_SITE_URL`          | `http://localhost:3000`        | Origin for i18n metadata; set before building |
| `NUXT_PUBLIC_API_BASE_URL`      | `http://localhost:3000/api/v1` | REST base; defaults to `/api/v1` if unset     |
| `NUXT_PUBLIC_AUTH_LOGIN_PATH`   | `/auth/login`                  | Sign in                                       |
| `NUXT_PUBLIC_AUTH_REFRESH_PATH` | `/auth/refresh`                | Exchange a refresh token                      |
| `NUXT_PUBLIC_AUTH_ME_PATH`      | `/auth/me`                     | Current user                                  |
| `NUXT_PUBLIC_AUTH_LOGOUT_PATH`  | `/auth/logout`                 | End the session                               |

The base URL applies to **all** client calls, including the hello demo. If you change it to an external service, implement `/hello` there or adapt `src/pages/index.vue`. For SSR, the server and browser must both be able to reach the URL. Prefer a same-origin reverse proxy; `localhost` inside a container is the container itself.

## Making requests

`src/composables/useApi.ts` exposes `request`, `get`, `post`, `put`, `patch` and `delete`. Pass fetch options as the second argument, including a `body` for writes. For example, in a page's setup:

```ts
const api = useApi()
const { data, error, status } = await useAsyncData('hello', () =>
  api.get<{ message: string }>('/hello', { skipAuth: true })
)
```

Render pending, error and empty states before reading `data.value`. The helper sends JSON accept and language headers. By default the first request uses the session token unless you provide an authorization header. A 401 can trigger one refresh and replay with the new session token, replacing that header. Use `skipAuth: true` when supplying separate credentials, or `retryOnAuth: false` to disable replay only. Use trusted API paths only; never pass an untrusted absolute URL to an authenticated request.

## Connecting authentication

The Pinia store in `src/stores/auth.ts` expects the following contract. Paths are relative to the API base and can be changed above.

| Method | Path            | Contract                                                           |
| ------ | --------------- | ------------------------------------------------------------------ |
| POST   | `/auth/login`   | Send `email` and `password`; return tokens and optionally a user   |
| POST   | `/auth/refresh` | Sends both `refreshToken` and `refresh_token`; return fresh tokens |
| GET    | `/auth/me`      | Return the user object directly                                    |
| POST   | `/auth/logout`  | End the session. Local state is also cleared if the call fails.    |

Example login response (replace the placeholders with actual JWTs):

```json
{
  "accessToken": "<access JWT>",
  "refreshToken": "<refresh JWT>",
  "user": { "id": "1", "email": "person@example.org" }
}
```

The store also accepts `access_token`, `refresh_token` and `token_type`. Bearer is the default scheme. To require a session on a new page, add this to its script setup:

```ts
definePageMeta({ middleware: ['auth'] })
```

The middleware checks expiry, attempts refresh if possible and otherwise redirects to login with the original path. It does **not** verify signatures or authorize backend operations. The sample uses JavaScript-readable cookies (SameSite=Lax, Secure in production), with a 30-day refresh cookie. Use HTTPS, enforce permissions and token validity on the server, and consider server-managed HttpOnly sessions for sensitive deployments.

## Project map

| Location                                             | Change here to…                                                                   |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `nuxt.config.ts`                                     | Adjust runtime defaults, modules, language routing, headers and asset compression |
| `src/app.vue`, `src/layouts/`                        | Change page metadata, navigation or the empty error layout                        |
| `src/pages/`, `src/components/`                      | Add file-based routes and reusable UI                                             |
| `src/locales/{en,uz,ru}.json`                        | Add matching message keys in all languages                                        |
| `src/server/api/v1/`                                 | Add Nitro endpoints such as `items.get.ts` → `GET /api/v1/items`                  |
| `src/composables/`, `src/stores/`, `src/middleware/` | Adapt HTTP and session behavior                                                   |
| `src/types/`, `src/utils/jwt.ts`                     | Change data contracts and the client expiry check                                 |
| `tests/`                                             | Add Vitest unit tests                                                             |

Use `t('nav.home')` from `useI18n()` for text and `useLocalePath()` for internal links. English has no prefix. Browser detection runs on the root route and stores the selection in `i18n_redirected`.

## Checks and scripts

| Command                                                | Purpose                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| `npm run dev`                                          | Start Nuxt with hot reload                                     |
| `npm run check`                                        | Type-check, run Biome and run Vitest once                      |
| `npm run typecheck`                                    | Check TypeScript and Vue templates                             |
| `npm run lint` / `npm run lint:fix`                    | Check or apply Biome fixes                                     |
| `npm run format`                                       | Rewrite formatting                                             |
| `npm test` / `npm test -- --run`                       | Watch locally or run once                                      |
| `npm run audit`                                        | Check the dependency tree; fail at moderate severity or higher |
| `npm run build` / `npm run preview`                    | Build the Node server or preview the last build                |
| `npm run generate`                                     | Prerender static files; no running Nitro API on a static host  |
| `npm run devtools:enable` / `npm run devtools:disable` | Toggle Nuxt DevTools                                           |

`npm ci` runs Nuxt prepare and configures Husky. The pre-commit hook checks staged files. Use `HUSKY=0` in non-Git builds. The lockfile overrides `tar` for node-pre-gyp and `minimatch` for readdir-glob; review these pins when updating the parent packages.

## Deployment

For SSR, supply the real public origin when building. Start the server with runtime environment variables; the production Node entry point does not load your local `.env` automatically.

```sh
npm run check
npm run audit
NUXT_PUBLIC_SITE_URL=https://example.org npm run build
NUXT_PUBLIC_API_BASE_URL=/api/v1 PORT=3000 node .output/server/index.mjs
```

In another shell, check `curl -fsS http://localhost:3000/api/v1/health`. Deploy the **whole** `.output/` directory. Terminate TLS at the proxy and forward the public host and scheme.

### Docker

The multi-stage Dockerfile runs the production server as a non-root user. The Compose files expose port 3000; development also exposes 24678 and mounts `src/`. Stop any local server using the same port first.

```sh
make dev-up
make dev-down
make prod-up
make prod-down
```

These targets wrap Docker Compose. The default services use built-in settings; Compose's project `.env` is not automatically passed to the app. To set your own origin and runtime configuration:

```sh
docker build --build-arg NUXT_PUBLIC_SITE_URL=https://example.org -t nuxt-boilerplate .
docker run --rm -p 3000:3000 -e NUXT_PUBLIC_API_BASE_URL=/api/v1 nuxt-boilerplate
```

If login returns 404 but health works, the local Nitro server is running without an auth backend. If a new component or page has missing types, run `npm run postinstall` to regenerate `.nuxt/` and restart the editor's Vue language service.
