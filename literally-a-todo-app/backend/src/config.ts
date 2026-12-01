import { fileURLToPath } from "node:url";
import { z } from "zod";

const APP_ROOT = fileURLToPath(new URL("../../", import.meta.url));

export interface Config {
  host: string;
  port: number;
  databasePath: string;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

function unset(value: unknown): unknown {
  return value === "" ? undefined : value;
}

const envSchema = z.object({
  HOST: z.preprocess(unset, z.string().default("127.0.0.1")),
  PORT: z.preprocess(unset, z.coerce.number<string>().int().min(1).max(65535).default(3000)),
  DATABASE_PATH: z.preprocess(unset, z.string().default(`${APP_ROOT}todos.db`)),
});

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) throw new ConfigError(z.prettifyError(parsed.error));
  const { HOST, PORT, DATABASE_PATH } = parsed.data;
  return { host: HOST, port: PORT, databasePath: DATABASE_PATH };
}
