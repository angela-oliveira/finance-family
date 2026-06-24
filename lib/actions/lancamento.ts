"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { lancamentoSchema } from "@/lib/validations/lancamento";

export type SaveState = { ok?: boolean; error?: string };

export async function salvarLancamento(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = lancamentoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, descricao, valor, direcao, data, pessoaId, categoriaId, contaId, cartaoId } =
    parsed.data;

  const cents = parseReaisToCents(valor);
  if (cents === null || cents <= 0) {
    return { error: "Valor inválido (use 0,00)." };
  }

  // Meio derivado: cartão tem prioridade; depois conta; senão nenhum.
  const meio = cartaoId ? "CARTAO" : contaId ? "CONTA" : "NENHUM";

  const base = {
    descricao,
    valor: cents,
    direcao,
    data: new Date(`${data}T12:00:00`),
    competencia: data.slice(0, 7),
    pessoaId,
    categoriaId: categoriaId ?? null,
    meio,
    contaId: meio === "CONTA" ? (contaId ?? null) : null,
    cartaoId: meio === "CARTAO" ? (cartaoId ?? null) : null,
  } as const;

  if (id) {
    await db.lancamento.updateMany({ where: { id }, data: base });
  } else {
    await db.lancamento.create({ data: { ...base, familiaId } });
  }
  revalidatePath("/lancamentos");
  return { ok: true };
}

export async function alternarStatus(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  const atual = String(fd.get("status"));
  const novo = atual === "PAGO" ? "PENDENTE" : "PAGO";
  await db.lancamento.updateMany({
    where: { id },
    data: { status: novo, dataPagamento: novo === "PAGO" ? new Date() : null },
  });
  revalidatePath("/lancamentos");
}

export async function arquivarLancamento(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.lancamento.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/lancamentos");
}
