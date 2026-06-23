import { db } from "@/lib/db";

/**
 * Contexto da requisição: quem está logado e a qual família pertence.
 *
 * REGRA DE OURO (multi-tenant): NENHUMA Server Action aceita `familiaId`
 * vindo do cliente. Ele é sempre resolvido aqui, a partir da sessão.
 * Toda query de domínio deve filtrar por `ctx.familiaId`.
 *
 * TODO (Fase 1 · tarefa 3 — Auth): substituir o stub abaixo pela leitura
 * real da sessão do Auth.js:
 *
 *   import { auth } from "@/lib/auth";
 *   const session = await auth();
 *   if (!session?.user?.id) redirect("/login");
 *   const membership = await db.membership.findFirst({
 *     where: { usuarioId: session.user.id },
 *   });
 *   return { usuarioId: session.user.id, familiaId: membership!.familiaId };
 */
export type Ctx = { usuarioId: string; familiaId: string };

export async function getCtx(): Promise<Ctx> {
  // Placeholder até a Auth ser implementada (tarefa 3).
  void db;
  throw new Error("Auth não configurada — implementar getCtx na Fase 1, tarefa 3.");
}
