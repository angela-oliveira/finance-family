import Link from "next/link";

import { PlanejamentoManager } from "@/components/PlanejamentoManager";
import { currentComp, isValidComp } from "@/lib/competencia";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PlanejamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();
  const { db } = await getScope();

  const [rows, categorias, pessoasRaw] = await Promise.all([
    db.previsao.findMany({
      where: { ativo: true, realizada: false, competencia: comp },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        descricao: true,
        valorPrevisto: true,
        direcao: true,
        categoriaId: true,
        pessoaId: true,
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
  ]);

  const catNome = new Map(categorias.map((c) => [c.id, c.nome]));
  const pessoaNome = new Map(pessoasRaw.map((p) => [p.id, p.nome]));

  const previsoes = rows.map((r) => ({
    id: r.id,
    descricao: r.descricao,
    valorPrevisto: r.valorPrevisto,
    direcao: r.direcao,
    categoriaId: r.categoriaId,
    categoriaNome: r.categoriaId ? (catNome.get(r.categoriaId) ?? null) : null,
    pessoaId: r.pessoaId,
    pessoaNome: pessoaNome.get(r.pessoaId) ?? "—",
  }));

  const totalSaidas = rows
    .filter((r) => r.direcao === "SAIDA")
    .reduce((s, r) => s + r.valorPrevisto, 0);

  const titularId =
    pessoasRaw.find((p) => p.isTitular)?.id ?? pessoasRaw[0]?.id ?? "";
  const pessoas = pessoasRaw.map((p) => ({ id: p.id, nome: p.nome }));

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-xl font-bold">Planejamento</h1>
          <p className="text-sm text-muted-foreground">
            Despesas previstas que ainda não aconteceram. Ao comprar, clique em
            Realizar para virar um lançamento real.
          </p>
        </div>
        <Link href="/" className="text-sm underline">← Início</Link>
      </header>
      <PlanejamentoManager
        comp={comp}
        previsoes={previsoes}
        categorias={categorias}
        pessoas={pessoas}
        titularId={titularId}
        totalSaidas={totalSaidas}
      />
    </div>
  );
}
