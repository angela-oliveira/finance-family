"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { acertoSchema } from "@/lib/validations/acerto";

export type SaveState = { ok?: boolean; error?: string };

export async function registrarAcerto(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = acertoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { dePessoaId, valor, data, observacao } = parsed.data;

  const cents = parseReaisToCents(valor);
  if (cents === null || cents <= 0) return { error: "Valor inválido (use 0,00)." };

  const titular = await db.pessoa.findFirst({
    where: { isTitular: true },
    select: { id: true },
  });
  if (!titular) return { error: "Família sem titular." };
  if (dePessoaId === titular.id) {
    return { error: "O acerto é de outra pessoa para você." };
  }

  await db.acerto.create({
    data: {
      familiaId,
      dePessoaId,
      paraPessoaId: titular.id,
      valor: cents,
      data: new Date(`${data}T12:00:00`),
      observacao: observacao ?? null,
    },
  });

  revalidatePath("/dividas");
  return { ok: true };
}

export async function removerAcerto(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.acerto.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/dividas");
}
