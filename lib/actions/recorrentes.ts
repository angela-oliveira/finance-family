"use server";

import { revalidatePath } from "next/cache";

import { compRange, currentComp, shiftComp } from "@/lib/competencia";
import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import {
  parcelamentoSchema,
  recorrenciaSchema,
} from "@/lib/validations/recorrentes";

export type SaveState = { ok?: boolean; error?: string };

// Quando a recorrência não tem fim, geramos esta janela de meses à frente.
const HORIZONTE_SEM_FIM = 23;

function derivarMeio(contaId?: string, cartaoId?: string) {
  const meio = cartaoId ? "CARTAO" : contaId ? "CONTA" : "NENHUM";
  return {
    meio,
    contaId: meio === "CONTA" ? (contaId ?? null) : null,
    cartaoId: meio === "CARTAO" ? (cartaoId ?? null) : null,
  } as const;
}

// ---------------- Recorrência ----------------
export async function criarRecorrencia(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = recorrenciaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { descricao, valor, direcao, inicio, fim, pessoaId, categoriaId, contaId, cartaoId } =
    parsed.data;

  const cents = parseReaisToCents(valor);
  if (cents === null || cents <= 0) return { error: "Valor inválido (use 0,00)." };
  if (fim && fim < inicio) return { error: "O fim não pode ser antes do início." };

  const m = derivarMeio(contaId, cartaoId);
  const fimEfetivo = fim ?? shiftComp(inicio, HORIZONTE_SEM_FIM);
  const categoria = categoriaId ?? null;

  const rec = await db.recorrencia.create({
    data: {
      familiaId,
      descricao,
      direcao,
      valorPadrao: cents,
      categoriaId: categoria,
      pessoaId,
      inicio,
      fim: fim ?? null,
      ...m,
    },
  });

  const meses = compRange(inicio, fimEfetivo);
  await db.lancamento.createMany({
    data: meses.map((comp) => ({
      familiaId,
      descricao,
      valor: cents,
      direcao,
      categoriaId: categoria,
      pessoaId,
      data: new Date(`${comp}-01T12:00:00`),
      competencia: comp,
      status: "PENDENTE" as const,
      origem: "RECORRENCIA" as const,
      origemId: rec.id,
      ...m,
    })),
  });

  revalidatePath("/recorrencias");
  revalidatePath("/lancamentos");
  return { ok: true };
}

export async function cancelarRecorrencia(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.recorrencia.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  // Remove apenas os lançamentos futuros ainda pendentes (preserva histórico).
  await db.lancamento.updateMany({
    where: {
      origem: "RECORRENCIA",
      origemId: id,
      status: "PENDENTE",
      competencia: { gte: currentComp() },
    },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/recorrencias");
  revalidatePath("/lancamentos");
}

// ---------------- Parcelamento ----------------
export async function criarParcelamento(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = parcelamentoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { descricao, valorTotal, numParcelas, primeiraComp, direcao, pessoaId, categoriaId, contaId, cartaoId } =
    parsed.data;

  const total = parseReaisToCents(valorTotal);
  if (total === null || total <= 0) return { error: "Valor inválido (use 0,00)." };

  const n = numParcelas;
  const base = Math.floor(total / n); // a última parcela absorve o resto
  const m = derivarMeio(contaId, cartaoId);
  const categoria = categoriaId ?? null;

  const parc = await db.parcelamento.create({
    data: {
      familiaId,
      descricao,
      direcao,
      valorTotal: total,
      numParcelas: n,
      primeiraComp,
      categoriaId: categoria,
      pessoaId,
      ...m,
    },
  });

  await db.lancamento.createMany({
    data: Array.from({ length: n }, (_, i) => {
      const comp = shiftComp(primeiraComp, i);
      const valor = i === n - 1 ? total - base * (n - 1) : base;
      return {
        familiaId,
        descricao: `${descricao} (${i + 1}/${n})`,
        valor,
        direcao,
        categoriaId: categoria,
        pessoaId,
        data: new Date(`${comp}-01T12:00:00`),
        competencia: comp,
        status: "PENDENTE" as const,
        origem: "PARCELAMENTO" as const,
        origemId: parc.id,
        ...m,
      };
    }),
  });

  revalidatePath("/recorrencias");
  revalidatePath("/lancamentos");
  return { ok: true };
}

export async function cancelarParcelamento(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.parcelamento.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  await db.lancamento.updateMany({
    where: {
      origem: "PARCELAMENTO",
      origemId: id,
      status: "PENDENTE",
      competencia: { gte: currentComp() },
    },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/recorrencias");
  revalidatePath("/lancamentos");
}
