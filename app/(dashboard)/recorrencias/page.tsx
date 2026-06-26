import { ParcelamentosManager } from "@/components/ParcelamentosManager";
import { RecorrenciasManager } from "@/components/RecorrenciasManager";
import { PageContainer, PageHeader } from "@/components/PageHeader";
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
    <PageContainer className="flex flex-col gap-8">
      <PageHeader
        title="Recorrências e parcelamentos"
        description="Configure contas fixas e compras parceladas sem juros."
      />

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm">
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

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm">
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
    </PageContainer>
  );
}
