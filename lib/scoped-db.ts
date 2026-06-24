import { db } from "@/lib/db";

// Modelos que pertencem a uma família (carregam familiaId).
// Conforme novas entidades de domínio surgirem (Lancamento, Fatura...),
// basta adicioná-las aqui.
const TENANT_MODELS = new Set([
  "Pessoa",
  "Categoria",
  "Conta",
  "Cartao",
  "Lancamento",
  "Recorrencia",
  "Parcelamento",
  "Acerto",
  "Fatura",
  "Previsao",
  "Meta",
  "Ativo",
  "Provento",
]);

// Operações cujo `where` deve ser filtrado por família.
const WHERE_OPS = new Set([
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "updateMany",
  "deleteMany",
  "count",
  "aggregate",
  "groupBy",
]);

/**
 * Cliente Prisma "amarrado" a uma família: injeta `familiaId` no `where`
 * de toda leitura/atualização/remoção dos modelos de tenant. Torna
 * impossível esquecer o filtro e vazar dados entre famílias.
 *
 * Cobre apenas operações com `where` (findMany, updateMany, deleteMany,
 * count...). Os `create`/`createMany` ficam de fora de propósito: o tipo
 * do Prisma já **exige** `familiaId` no insert, então o compilador garante
 * que ninguém esqueça. Não cobre findUnique/update/delete por chave única —
 * por isso o padrão do projeto é findMany/updateMany/deleteMany.
 */
export function scopedDb(familiaId: string) {
  return db.$extends({
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }) {
          if (TENANT_MODELS.has(model) && WHERE_OPS.has(operation)) {
            const a = args as { where?: Record<string, unknown> };
            a.where = { ...a.where, familiaId };
          }
          return query(args);
        },
      },
    },
  });
}

export type ScopedDb = ReturnType<typeof scopedDb>;
