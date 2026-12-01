import { serializerCompiler, validatorCompiler } from "@fastify/type-provider-zod";
import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import type { Config } from "./config.js";
import { openDb } from "./db/open.js";
import { errors } from "./plugins/errors.js";
import { todoRoutes } from "./features/todos/index.js";

type ServerOptions = Pick<FastifyServerOptions, "logger">;

export interface BuildAppOptions {
  server?: ServerOptions;
}

export async function buildApp(config: Config, options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify(options.server);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const db = openDb(config.databasePath);
  app.addHook("onClose", async () => {
    db.close();
  });

  await app.register(errors);

  await app.register(todoRoutes, { db });

  return app;
}
