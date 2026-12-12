---
title: git-helper-ui's image doesn't build, because it copies two folders npm no longer makes
created: 2026-12-11
status: promoted
tags: [git-helper-ui, docker]
---

# git-helper-ui's image doesn't build, because it copies two folders npm no longer makes

**Promoted on 2026-12-12 to [brief 11](../briefs/todo/11-git-helper-uis-image-builds.md).**

Found on 2026-12-11 while closing brief 10, whose change didn't cause it.

## Context

- [infra/Dockerfile](../../git-helper-ui/infra/Dockerfile) copies `client/node_modules` and `server/node_modules` out of its `deps` stage. `npm ci` hoists every package to the root `node_modules` with today's lockfile, so neither folder exists and the `build` stage stops with "not found".
- The `deps` stage itself passes, and `npm run build` on the laptop passes.

## Acceptance

`docker build -f infra/Dockerfile .` in `git-helper-ui/` exits 0, for example with the two `COPY` lines removed.
