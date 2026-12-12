# Task 12: Security updates: simple-git, Electron, Fastify and axios

**Depends on:** Task 11 (git-helper-ui's image builds), since both edit the same Dockerfile. Step 1 waits for my-personal-skills 70 (house-style 1.9.0); the other steps don't.

**Builder:** Opus: two of these are major versions with a different API or platform behind them.

**Before you start:** run `brief-board guide`.

## Context

These projects run only on your own machine, but they hold the oldest packages of all. Any web page you have open can send requests to the diff viewer, which passes them to git through a library with a critical hole, and the password manager runs on an Electron out of support. This brief moves them and takes `npm audit` from 37 findings to zero.

It comes from an audit of every dependency in the estate on 2026-12-12. A package moves for one of three reasons: a known fault, the end of its support, or a fix this repo needs. A newer version alone is not a reason.

## What reaches the running app

- **git-helper-ui:** its server answers requests from any web page (`cors()` with no limits) and passes the branch names straight to git, so a name that starts with `--` is read as a git option. `git diff --output=<file>` alone can write a file. The library update doesn't close that, so step 4 does. `proxy-addr` (critical) needs Express's `trust proxy` setting, which is off.
- **pw-manager:** the whole app is Electron. Its window loads only a local file, with Node kept out of the page, which limits what the sandbox holes can do.
- **The todo app:** Fastify's request checks, and axios in the browser, where most of its advisories (Node's proxy code) don't apply.

## What changes

| Folder | `npm audit` today | After |
|---|---|---|
| `git-helper-ui/` | 11 (4 critical, 5 high, 1 moderate, 1 low) | 0 |
| `literally-a-todo-app/` | 10 (1 critical, 9 moderate) | 0 |
| `literally-a-todo-app/backend/` | 4 (3 high, 1 low) | 0 |
| `literally-a-todo-app/frontend/` | 7 (7 high) | 0 |
| `pw-manager/` | 5 (2 critical, 3 high) | 0 |

The After column was tested on a copy of each lockfile. On 2026-12-12 that lockfile also went through an install, the typecheck, the tests and a build in a container on Node 26.15.0; Task 13 has the result. No lint, no image build and no run on Node 24 yet; that is this brief's job.

| Package | Now | To | Where | Why |
|---|---|---|---|---|
| `vite` | 8.0.14 | 8.4.2 | `git-helper-ui/client/package.json` | the dev server could serve files outside its allowed folders and let another origin run script |
| `simple-git` | 3.36.0 | 4.3.0 | `git-helper-ui/server/package.json` | **critical**: commands can run past its guard against unsafe git options |
| `better-sqlite3` | 11.10.0 | 13.2.0 | `literally-a-todo-app/backend/package.json` | SQLite 3.54.1, prebuilt bindings (no install script needed), a fix for a start that can hang on a DNS lookup |
| `fastify` | 5.8.5 | 5.12.9 | `literally-a-todo-app/backend/package.json` | authentication bypass through malformed URLs, and request checks that can be skipped |
| `@types/better-sqlite3` | 7.6.13 | 9.6.0 | `literally-a-todo-app/backend/package.json` | goes with it |
| `axios` | 1.15.2 | 1.22.0 | `literally-a-todo-app/frontend/package.json` | proxy credentials leaked on a redirect, header injection, denial of service |
| `vite` | 8.0.10 | 8.4.2 | `literally-a-todo-app/frontend/package.json` | the dev server could serve files outside its allowed folders and let another origin run script |
| `better-sqlite3` | 12.10.0 | 13.2.0 | `pw-manager/package.json` | SQLite 3.54.1, prebuilt bindings (no install script needed), a fix for a start that can hang on a DNS lookup |
| `@types/better-sqlite3` | 7.6.13 | 9.6.0 | `pw-manager/package.json` | goes with it |
| `electron` | 41.7.0 | 45.7.0 | `pw-manager/package.json` | 41 and 42 are out of support; sandbox and permission bypasses |

Add to `overrides` in `pw-manager/package.json` (the block may not exist yet):

```json
{
  "tar": "^8.1.7"
}
```

- `tar`: 25 advisories, files written outside the target folder among them, under Electron's downloader

These follow inside the ranges the lockfile already allows: `body-parser` 2.4.0, `cross-spawn` 7.1.2, `fast-uri` 3.1.9, `find-my-way` 9.10.2, `follow-redirects` 1.16.3, `form-data` 4.0.7, `minimatch` 11.0.12, `nanoid` 3.3.20, `postcss` 8.5.35, `proxy-addr` 2.0.8, `qs` 6.17.2, `shell-quote` 1.12.0, `source-map-js` 1.3.0, `tar` 8.1.7, `undici` 6.29.2.

| Image | Now | To | Why |
|---|---|---|---|
| Node, in `git-helper-ui/infra/Dockerfile` | `node:24-alpine` | `node:24.24.0-alpine` | two security releases (2026-11-10 and 2026-12-07): faults in the HTTP parser, HTTP/2 and TLS that a request can reach |

## Decisions

All settled. None is open.

- **Electron goes to 45**, the newest line. It carries Node 24 inside and needs glibc 2.41 (Debian 13 or Ubuntu 25.04 and later) for `better-sqlite3`'s prebuilt binding; on an older system, rebuild the binding from source and say so in the README.
- **`simple-git` 4:** read its 4.0.0 notes first. Only `git-helper-ui/server/src/index.ts` uses it.
- **House-style is vendored only in the todo app**, so step 1 runs there.
- **Node 26 comes next, in Task 13.** 24.24.0 is the safe stop on the way, and the fallback. Built in one run, the two need one image build, after Task 13.
- **If one new version breaks something a small change can't fix, leave that one at its old version**, finish the rest, and say so in the outcome and in a todo. Nothing here is worth a rewrite.
- **Never `npm audit fix --force`.** What it offers here are downgrades.

## What to do

1. House-style first in `literally-a-todo-app/`, as its own commit: `npm run house-style:sync -- house-style-v1.9.0`, then `eslint` 10.17.0 and `typescript-eslint` 8.75.0 in the `package.json` beside it. Fix what the newer lint finds without lowering a rule.
2. Set the versions and the overrides above in each folder of the first table. Then `npm install --ignore-scripts`, and `npm update --ignore-scripts minimatch tar`, because a plain install keeps the old copies the lockfile already holds. Then `npm audit fix --ignore-scripts`.
3. Install scripts: `npm install-scripts ls`, then `npm install-scripts deny better-sqlite3`. Version 13 ships its binding, so it needs no approval; delete an old `better-sqlite3@...: true` line from `allowScripts`. Then `npm ci`, which has to pass with `strict-allow-scripts=true`.
4. In `git-helper-ui/`, close the gap the library leaves. The server answers 400 to a branch name that starts with `-`, and puts `--end-of-options` before the range in its three `git diff` calls. Remove the `cors` package: the page calls `/api` on its own address, in development through Vite's proxy. The server listens on `127.0.0.1` unless `HOST` is set; the image sets `HOST=0.0.0.0` and the compose file publishes `127.0.0.1:3020:3020`. Tests first, if the folder has a test runner; a small script in the outcome otherwise.
5. In `pw-manager/`, approve only Electron's install script (it downloads the app's runtime): `npm install-scripts approve electron`, and deny the rest.
6. The image, as its own commit: the new Node in the files named above. Then `grep -rn '24\.22\.1\|bookworm' --include='*.md' docs corpus/wiki README.md`: change the lines that say what runs today, and leave the dated ones.
7. Run `npm run check` in `literally-a-todo-app/`, `npm run build` in the other two folders.

## Files you OWN

- `package.json` and `package-lock.json` in the folders above
- `literally-a-todo-app/vendor/house-style/`, through the sync only
- `git-helper-ui/infra/Dockerfile`
- `git-helper-ui/server/src/index.ts` and `git-helper-ui/infra/docker-compose.yml`, for step 4 only
- `corpus/wiki/status.md`, the pages that name a version, `corpus/log.md`

## Files you must NOT touch

- The app's source, except where a new version's types or lint force a change. Name each one in the outcome.
- The lint rules and the compiler's flags, and any `.env`

## Acceptance

- `npm audit` reports 0 in every folder of the first table, and `npm ci` passes with install scripts still blocked.
- The checks of the last step all exit 0.
- git-helper-ui compares two branches of a demo repo and shows a file's diff. A branch name of `--output=/tmp/x` gets a 400 and no file appears. A request with another site's `Origin` gets no CORS headers.
- pw-manager unlocks a vault made by the old version, adds an entry, locks and unlocks again. If this machine can't open a window, say so and leave it as an owner step.
- The todo app adds, reorders and deletes a task.
- `docker build -f infra/Dockerfile .` in `git-helper-ui/` passes, and the page answers on port 3020. The test image and container are removed after.
- `bash corpus/lint.sh` is clean.
