import Link from "next/link";

import { ParcelamentosManager } from "@/components/ParcelamentosManager";
import { RecorrenciasManager } from "@/components/RecorrenciasManager";
import { currentComp } from "@/lib/competencia";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function RecorrenciasPage() {
  const { db } = await getScope();
  const [recorrencias, parcelamentos, categorias, pessoasRaw, contas, cartoes] =
    await Promise.all([
      db.recorrencia.findMany({
        where: { ativo: true },
        orderBy: { descricao: "asc" },
        select: {
          id: true,
          descricao: true,
          valorPadrao: true,
          direcao: true,
          inicio: true,
          fim: true,
        },
      }),
      db.parcelamento.findMany({
        where: { ativo: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          descricao: true,
          direcao: true,
          valorTotal: true,
          numParcelas: true,
          primeiraComp: true,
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

  const titularId =
    pessoasRaw.find((p) => p.isTitular)?.id ?? pessoasRaw[0]?.id ?? "";
  const pessoas = pessoasRaw.map((p) => ({ id: p.id, nome: p.nome }));
  const comp = currentComp();

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-xl font-bold">Recorrências e parcelamentos</h1>
        <Link href="/" className="text-sm underline">
          ← Início
        </Link>
      </header>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Recorrências</h2>
          <p className="text-sm text-muted-foreground">
            Contas que repetem todo mês (aluguel, cursos, assinaturas). Ao criar,
            os lançamentos de cada mês já aparecem em Lançamentos.
          </p>
        </div>
        <RecorrenciasManager
          recorrencias={recorrencias}
          categorias={categorias}
          pessoas={pessoas}
          contas={contas}
          cartoes={cartoes}
          titularId={titularId}
          defaultInicio={comp}
        />
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Parcelamentos</h2>
          <p className="text-sm text-muted-foreground">
            Compras divididas em N vezes, sem juros. A última parcela ajusta os
            centavos do arredondamento.
          </p>
        </div>
        <ParcelamentosManager
          parcelamentos={parcelamentos}
          categorias={categorias}
          pessoas={pessoas}
          contas={contas}
          cartoes={cartoes}
          titularId={titularId}
          defaultComp={comp}
        />
      </section>
    </div>
  );
}
