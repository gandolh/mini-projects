import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import { loadConfig } from "../config.js";

export async function buildTestApp(): Promise<FastifyInstance> {
  return buildApp(loadConfig({ DATABASE_PATH: ":memory:" }));
}
