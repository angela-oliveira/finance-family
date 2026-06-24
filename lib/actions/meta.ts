"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { metaSchema } from "@/lib/validations/meta";

export type SaveState = { ok?: boolean; error?: string };

export async function salvarMeta(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = metaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, nome, valorAlvo, valorAtual, prazo, contaId } = parsed.data;

  const alvo = parseReaisToCents(valorAlvo);
  if (alvo === null || alvo <= 0) return { error: "Valor alvo inválido (use 0,00)." };

  const atual = valorAtual ? parseReaisToCents(valorAtual) : 0;
  if (atual === null || atual < 0) return { error: "Valor atual inválido." };

  const dados = {
    nome,
    valorAlvo: alvo,
    valorAtual: atual,
    prazo: prazo ?? null,
    contaId: contaId ?? null,
  };

  if (id) {
    await db.meta.updateMany({ where: { id }, data: dados });
  } else {
    await db.meta.create({ data: { familiaId, ...dados } });
  }
  revalidatePath("/metas");
  return { ok: true };
}

export async function removerMeta(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.meta.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/metas");
}
