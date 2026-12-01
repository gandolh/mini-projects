import { hasZodFastifySchemaValidationErrors, ResponseSerializationError } from "@fastify/type-provider-zod";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

function statusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return undefined;
  return typeof error.statusCode === "number" ? error.statusCode : undefined;
}

const errorHandling: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((error: unknown, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply.code(400).send({ error: error.validation[0]?.message ?? "invalid request" });
    }

    const status = statusOf(error);
    if (status !== undefined && status >= 400 && status < 500) {
      return reply.code(status).send({ error: error instanceof Error ? error.message : "invalid request" });
    }

    if (error instanceof ResponseSerializationError) {
      request.log.error(
        { err: error, issues: error.cause.issues },
        `${error.method} ${error.url}: the reply doesn't match its schema`,
      );
    } else {
      request.log.error({ err: error }, "unhandled error");
    }
    return reply.code(500).send({ error: "internal error" });
  });

  app.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: "not found" }));
};

export const errors = fp(errorHandling, { name: "errors" });
