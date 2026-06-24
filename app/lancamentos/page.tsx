import Link from "next/link";

import { LancamentosManager } from "@/components/LancamentosManager";
import { currentComp, isValidComp } from "@/lib/competencia";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LancamentosPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();

  const { db } = await getScope();
  const [rows, categorias, pessoasRaw, contas, cartoes] = await Promise.all([
    db.lancamento.findMany({
      where: { ativo: true, competencia: comp },
      orderBy: [{ data: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        descricao: true,
        valor: true,
        direcao: true,
        status: true,
        data: true,
        categoriaId: true,
        pessoaId: true,
        contaId: true,
        cartaoId: true,
        categoria: { select: { nome: true } },
        pessoa: { select: { nome: true } },
      },
    }),
    db.categoria.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
    db.pessoa.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true, isTitular: true },
    }),
    db.conta.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
    db.cartao.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);

  const lancamentos = rows.map((r) => ({
    id: r.id,
    descricao: r.descricao,
    valor: r.valor,
    direcao: r.direcao,
    status: r.status,
    data: r.data.toISOString().slice(0, 10),
    categoriaId: r.categoriaId,
    categoriaNome: r.categoria?.nome ?? null,
    pessoaId: r.pessoaId,
    pessoaNome: r.pessoa.nome,
    contaId: r.contaId,
    cartaoId: r.cartaoId,
  }));

  let entradas = 0;
  let saidas = 0;
  let aPagar = 0;
  for (const r of rows) {
    if (r.direcao === "ENTRADA") {
      entradas += r.valor;
    } else {
      saidas += r.valor;
      if (r.status === "PENDENTE") aPagar += r.valor;
    }
  }
  const totals = { entradas, saidas, saldo: entradas - saidas, aPagar };

  const titularId =
    pessoasRaw.find((p) => p.isTitular)?.id ?? pessoasRaw[0]?.id ?? "";
  const pessoas = pessoasRaw.map((p) => ({ id: p.id, nome: p.nome }));
  const defaultData =
    comp === currentComp()
      ? new Date().toISOString().slice(0, 10)
      : `${comp}-01`;

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-xl font-bold">Lançamentos</h1>
        <Link href="/" className="text-sm underline">
          ← Início
        </Link>
      </header>
      <LancamentosManager
        comp={comp}
        defaultData={defaultData}
        lancamentos={lancamentos}
        categorias={categorias}
        pessoas={pessoas}
        contas={contas}
        cartoes={cartoes}
        totals={totals}
        titularId={titularId}
      />
    </div>
  );
}
