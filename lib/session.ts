import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { scopedDb } from "@/lib/scoped-db";

/**
 * Contexto da requisição: quem está logado e a qual família pertence.
 *
 * REGRA DE OURO (multi-tenant): NENHUMA Server Action aceita `familiaId`
 * vindo do cliente. Ele é sempre resolvido aqui, a partir da sessão.
 * Toda query de domínio deve filtrar por `ctx.familiaId`.
 */
export type Ctx = { usuarioId: string; familiaId: string };

export async function getCtx(): Promise<Ctx> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const membership = await db.membership.findFirst({
    where: { usuarioId: session.user.id },
    select: { familiaId: true },
  });
  if (!membership) redirect("/login");

  return { usuarioId: session.user.id, familiaId: membership.familiaId };
}

/**
 * Como getCtx, mas já devolve um cliente Prisma com escopo da família.
 * Use `db` daqui nas queries de domínio — o familiaId é injetado sozinho.
 */
export async function getScope() {
  const ctx = await getCtx();
  return { ...ctx, db: scopedDb(ctx.familiaId) };
}
