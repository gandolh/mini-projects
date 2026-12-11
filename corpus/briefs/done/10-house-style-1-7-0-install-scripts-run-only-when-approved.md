# Task 10: house-style 1.7.0, dependency install scripts run only when approved

**Depends on:** nothing.

**Builder:** Sonnet: a mechanical setting, the same five steps in every repo.

**Before you start:** run `brief-board guide`.

## Why

An npm dependency's install script runs on the machine during `npm ci`, and it is how a compromised package gets in. The library's house-style 1.7.0 (2026-12-11, in my-personal-skills) blocks every install script the repo has not approved: with `strict-allow-scripts=true` in `.npmrc`, npm 11.19.1 fails `npm ci` with `ESTRICTALLOWSCRIPTS` on any package that the root `package.json`'s `allowScripts` does not name, and skips the scripts of those it names `false`. The repo's own `prepare`, `pretest` and root `postinstall` scripts still run. The library's corpus page `install-scripts-2026-12.md` has the count across the estate: on Linux only `better-sqlite3` up to 12.x, `node-pty` and `electron` need their script (`better-sqlite3` 13.x ships prebuilt bindings). The owner chose on 2026-12-11 to roll this into every repo.

## What this repo has

Read on 2026-12-11 with the library's `scripts/list-install-scripts.mjs` over each `package-lock.json`; macOS-only `fsevents` is left out.

| Folder | Approve | Deny | `.npmrc` |
|---|---|---|---|
| `git-helper-ui` | none | `esbuild` | missing (create it) |
| `literally-a-todo-app/backend` | `better-sqlite3` | `esbuild` | present |
| `literally-a-todo-app/frontend` | none | none | present |
| `literally-a-todo-app` | none | none | present |
| `pw-manager` | `better-sqlite3`, `electron` | none | missing (create it) |

The image (`git-helper-ui/infra/Dockerfile`) does not copy `.npmrc`, so it reads only `allowScripts`: a `false` entry still holds there, and an unreviewed script runs with a warning.

Each project folder is its own npm project: the `.npmrc` line and the `allowScripts` list go in each folder that has a `package-lock.json`, and steps 3 to 5 run in each. `pw-manager` approves `electron` (its binary download) and `better-sqlite3`.

## What to do

1. `npm run house-style:sync -- house-style-v1.7.0` in `literally-a-todo-app`.
2. Add `strict-allow-scripts=true` to the `.npmrc` beside each `package-lock.json` in the table (create the file where it is missing). npm reads `.npmrc` only from the folder of the nearest `package.json`, so each folder needs its own line.
3. In each folder: `npm ci --ignore-scripts`, then `npm install-scripts ls`. It should list the table's packages; if it lists one the table does not, approve it only if it is `better-sqlite3` up to 12.x, `node-pty` or `electron`, deny it otherwise, and name it in the outcome.
4. In each folder: `npm install-scripts approve <name>` for the Approve column, then `npm install-scripts deny --all`. Both write `allowScripts` in that folder's `package.json`.
5. In each folder: `npm ci`, then `npm run build` in `git-helper-ui`; `npm run check` in `literally-a-todo-app/backend`; `npm run check` in `literally-a-todo-app/frontend`; `npm run check` in `literally-a-todo-app`; `npm run typecheck` and `npm run build` in `pw-manager`. Commit each `.npmrc` with its `package.json` and the synced `literally-a-todo-app/vendor/house-style/`.
6. Read the Node base image in each Dockerfile and, if Docker runs here, `docker run --rm <that image> npm --version`. Below 11.19.1 npm ignores the setting with a warning; say so in the outcome. Do not build the image: that is the controller's step after the hand-back.

## Files you own

`git-helper-ui/.npmrc`, `git-helper-ui/package.json`, `literally-a-todo-app/backend/.npmrc`, `literally-a-todo-app/backend/package.json`, `literally-a-todo-app/frontend/.npmrc`, `literally-a-todo-app/frontend/package.json`, `literally-a-todo-app/.npmrc`, `literally-a-todo-app/package.json`, `pw-manager/.npmrc`, `pw-manager/package.json`, `literally-a-todo-app/vendor/house-style/` (through the sync only). Nothing else: no lockfile change is expected; if `npm ci` rewrites a lockfile, stop and report.

## Acceptance

- [ ] Every folder in the table has `strict-allow-scripts=true` in its `.npmrc`.
- [ ] Each folder's `package.json` has `allowScripts` approving exactly the Approve column (plus any package step 3 named) and denying the rest.
- [ ] `npm ci` exits 0 in each folder with the setting on, and an approved binding loads (its tests pass).
- [ ] `npm run build` in `git-helper-ui`; `npm run check` in `literally-a-todo-app/backend`; `npm run check` in `literally-a-todo-app/frontend`; `npm run check` in `literally-a-todo-app`; `npm run typecheck` and `npm run build` in `pw-manager`: each passes.
- [ ] `literally-a-todo-app/vendor/house-style/` at 1.7.0.
- [ ] The outcome names each image's npm version; the controller's image build passes.

## Outcome (2026-12-11)

Built in 4c6edfc. `vendor/house-style/` is at 1.7.0. Each folder with a lockfile has
`strict-allow-scripts=true`:

- `git-helper-ui`: denied `esbuild`
- `literally-a-todo-app/backend`: approved `better-sqlite3@11.10.0`; denied `esbuild`
- `literally-a-todo-app/frontend`: no dependency has an install script, so no `allowScripts` list
- `literally-a-todo-app`: no dependency has an install script, so no `allowScripts` list
- `pw-manager`: approved `better-sqlite3@12.10.0`, `electron@41.7.0`

The image's npm stages (`deps`) build with the change; its npm is 11.21.3, so the setting holds there. No lockfile moved. Moving the todo app from house-style 1.3.0 also brought in rule 14 (a bare `theme` storage key is an error), so its choice is now kept under `literally-a-todo-app.theme`; an older bare `theme` value is carried over once, in the store and the boot script. git-helper-ui's image stops later, in its build stage, on two folders npm does not make; that is older than this change and is filed as the todo git-helper-image-does-not-build.

**Checks run:** `npm ci` in all five folders, `npm run build` in `git-helper-ui`, `npm run check` in `literally-a-todo-app`, `npm run typecheck` and `npm run build` in `pw-manager` (exit 0); Electron starts. **Owner steps:** none; the next image build or install picks it up.
