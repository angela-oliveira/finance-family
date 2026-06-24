"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { ativoSchema, proventoSchema } from "@/lib/validations/investimento";

export type SaveState = { ok?: boolean; error?: string };

// ---------------- Ativo (carteira) ----------------
export async function salvarAtivo(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = ativoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, ticker, valorInvestido } = parsed.data;
  const cents = parseReaisToCents(valorInvestido);
  if (cents === null || cents < 0) return { error: "Valor inválido (use 0,00)." };

  if (id) {
    await db.ativo.updateMany({ where: { id }, data: { ticker, valorInvestido: cents } });
  } else {
    await db.ativo.create({ data: { familiaId, ticker, valorInvestido: cents } });
  }
  revalidatePath("/investimentos");
  return { ok: true };
}

export async function removerAtivo(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.ativo.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/investimentos");
}

// ---------------- Provento ----------------
export async function salvarProvento(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = proventoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, ticker, valor, data } = parsed.data;
  const cents = parseReaisToCents(valor);
  if (cents === null || cents <= 0) return { error: "Valor inválido (use 0,00)." };

  const dados = { ticker, valor: cents, data: new Date(`${data}T12:00:00`) };
  if (id) {
    await db.provento.updateMany({ where: { id }, data: dados });
  } else {
    await db.provento.create({ data: { familiaId, ...dados } });
  }
  revalidatePath("/investimentos");
  return { ok: true };
}

export async function removerProvento(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.provento.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/investimentos");
}
