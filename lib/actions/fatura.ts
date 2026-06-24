"use server";

import { revalidatePath } from "next/cache";

import { getScope } from "@/lib/session";

// Pagar a fatura = único momento em que as compras do cartão viram saída de
// caixa. Marca os lançamentos do cartão naquela competência como PAGOS e grava
// o estado da fatura.
export async function pagarFatura(fd: FormData): Promise<void> {
  const { db, familiaId } = await getScope();
  const cartaoId = String(fd.get("cartaoId"));
  const competencia = String(fd.get("competencia"));

  const existente = await db.fatura.findFirst({ where: { cartaoId, competencia } });
  if (existente) {
    await db.fatura.updateMany({
      where: { id: existente.id },
      data: { status: "PAGA", pagoEm: new Date() },
    });
  } else {
    await db.fatura.create({
      data: { familiaId, cartaoId, competencia, status: "PAGA", pagoEm: new Date() },
    });
  }

  await db.lancamento.updateMany({
    where: { cartaoId, competencia, direcao: "SAIDA" },
    data: { status: "PAGO", dataPagamento: new Date() },
  });

  revalidatePath("/faturas");
  revalidatePath("/lancamentos");
}

export async function reabrirFatura(fd: FormData): Promise<void> {
  const { db } = await getScope();
  const cartaoId = String(fd.get("cartaoId"));
  const competencia = String(fd.get("competencia"));
  const existente = await db.fatura.findFirst({ where: { cartaoId, competencia } });
  if (existente) {
    await db.fatura.updateMany({
      where: { id: existente.id },
      data: { status: "ABERTA", pagoEm: null },
    });
  }
  revalidatePath("/faturas");
}
