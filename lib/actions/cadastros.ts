"use server";

import { revalidatePath } from "next/cache";

import { parseReaisToCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import {
  cartaoSchema,
  categoriaSchema,
  contaSchema,
  pessoaSchema,
} from "@/lib/validations/cadastros";

export type SaveState = { ok?: boolean; error?: string };

// O cliente vindo de getScope() injeta familiaId automaticamente:
// não precisamos mais repetir `familiaId` em where/data.

// ---------------- Pessoa ----------------
export async function salvarPessoa(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = pessoaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, nome } = parsed.data;
  if (id) {
    await db.pessoa.updateMany({ where: { id }, data: { nome } });
  } else {
    await db.pessoa.create({ data: { nome, familiaId } });
  }
  revalidatePath("/config/pessoas");
  return { ok: true };
}

export async function arquivarPessoa(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.pessoa.updateMany({
    where: { id, isTitular: false },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/config/pessoas");
}

// ---------------- Categoria ----------------
export async function salvarCategoria(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = categoriaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, nome, tipo } = parsed.data;
  if (id) {
    await db.categoria.updateMany({ where: { id }, data: { nome, tipo } });
  } else {
    await db.categoria.create({ data: { nome, tipo, familiaId } });
  }
  revalidatePath("/config/categorias");
  return { ok: true };
}

export async function arquivarCategoria(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.categoria.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/config/categorias");
}

// ---------------- Conta ----------------
export async function salvarConta(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = contaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, nome, tipo, saldoInicial } = parsed.data;
  const cents = parseReaisToCents(saldoInicial);
  if (cents === null) return { error: "Saldo inicial inválido (use 0,00)." };

  if (id) {
    await db.conta.updateMany({
      where: { id },
      data: { nome, tipo, saldoInicial: cents },
    });
  } else {
    await db.conta.create({ data: { nome, tipo, saldoInicial: cents, familiaId } });
  }
  revalidatePath("/config/contas");
  return { ok: true };
}

export async function arquivarConta(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.conta.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/config/contas");
}

// ---------------- Cartão ----------------
export async function salvarCartao(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const { db, familiaId } = await getScope();
  const parsed = cartaoSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { id, nome, diaFechamento, diaVencimento, titularPessoaId, contaPagamentoId } =
    parsed.data;

  const data = {
    nome,
    diaFechamento,
    diaVencimento,
    titularPessoaId: titularPessoaId ?? null,
    contaPagamentoId: contaPagamentoId ?? null,
  };

  if (id) {
    await db.cartao.updateMany({ where: { id }, data });
  } else {
    await db.cartao.create({ data: { ...data, familiaId } });
  }
  revalidatePath("/config/cartoes");
  return { ok: true };
}

export async function arquivarCartao(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const id = String(fd.get("id"));
  await db.cartao.updateMany({
    where: { id },
    data: { ativo: false, deletedAt: new Date() },
  });
  revalidatePath("/config/cartoes");
}
