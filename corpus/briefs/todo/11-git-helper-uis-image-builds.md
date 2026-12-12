# Task 11: git-helper-ui's image builds

**Depends on:** nothing.

**Builder:** Sonnet: two lines of a Dockerfile.

**Before you start:** run `brief-board guide`.

## Context

The diff viewer's Docker setup, which its README offers as the one-port way to run it, doesn't build. It copies two folders that npm no longer makes. Taking those two lines out fixes it.

## What is there (checked 2026-12-12)

`git-helper-ui/infra/Dockerfile` copies `client/node_modules` and `server/node_modules` from its first stage. `npm ci` now puts every package in the root `node_modules`, so neither folder exists and the build stops. With the two lines removed, the image built and its page answered 200.

## Decisions

All settled. None is open.

- **Remove the two `COPY --from=deps` lines** for `client/node_modules` and `server/node_modules`. Nothing else in the image changes.

## Files you OWN

- `git-helper-ui/infra/Dockerfile`
- `corpus/todos/git-helper-image-does-not-build.md`, `corpus/wiki/status.md` (its "Docker not tried"), `corpus/log.md`

## Files you must NOT touch

- The app's code, the other projects

## Acceptance

- From `git-helper-ui/`, `docker build -f infra/Dockerfile .` exits 0.
- The container answers 200 on port 3020, and a diff of a mounted demo repo shows its files.
- The test image and container are removed after.
