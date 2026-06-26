import { Prisma, PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

function isConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return ["P1001", "P1002", "P1008", "P1017"].includes(error.code);
  }
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return msg.includes("closed") || msg.includes("connection terminated");
  }
  return false;
}

function createPrismaClient() {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  // Neon/PgBouncer pode fechar conexões ociosas; reconecta uma vez e repete a query.
  return client.$extends({
    query: {
      $allOperations({ args, query }) {
        return query(args).catch(async (error: unknown) => {
          if (!isConnectionError(error)) throw error;
          await client.$disconnect();
          await client.$connect();
          return query(args);
        });
      },
    },
  });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
