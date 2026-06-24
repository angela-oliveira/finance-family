"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { previsaoSchema } from "@/lib/validations/previsao";

export type SaveState = { ok?: boolean; error?: string };

export async function salvarPrevisao(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = previsaoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, descricao, valor, direcao, competencia, pessoaId, categoriaId } =
    parsed.data;

  const cents = parseReaisToCents(valor);
  if (cents === null || cents <= 0) return { error: "Valor inválido (use 0,00)." };

  const dados = {
    descricao,
    valorPrevisto: cents,
    direcao,
    competencia,
    pessoaId,
    categoriaId: categoriaId ?? null,
  };

  if (id) {
    await db.previsao.updateMany({ where: { id, realizada: false }, data: dados });
  } else {
    await db.previsao.create({ data: { familiaId, ...dados } });
  }
  revalidatePath("/planejamento");
  return { ok: true };
}

export async function removerPrevisao(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.previsao.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/planejamento");
}

// Converte a previsão num lançamento real (PENDENTE, origem PLANEJADO).
export async function realizarPrevisao(fd: FormData): Promise<void> {
  const { db, familiaId } = await getScope();
  const id = String(fd.get("id"));

  const prev = await db.previsao.findFirst({
    where: { id, realizada: false, ativo: true },
  });
  if (!prev) return;

  const lanc = await db.lancamento.create({
    data: {
      familiaId,
      descricao: prev.descricao,
      valor: prev.valorPrevisto,
      direcao: prev.direcao,
      categoriaId: prev.categoriaId,
      pessoaId: prev.pessoaId,
      data: new Date(`${prev.competencia}-01T12:00:00`),
      competencia: prev.competencia,
      status: "PENDENTE",
      origem: "PLANEJADO",
      meio: "NENHUM",
    },
  });

  await db.previsao.updateMany({
    where: { id },
    data: { realizada: true, lancamentoId: lanc.id },
  });

  revalidatePath("/planejamento");
  revalidatePath("/lancamentos");
}
