import { AtivosManager } from "@/components/AtivosManager";
import { ProventosManager } from "@/components/ProventosManager";
import { PageContainer, PageHeader } from "@/components/PageHeader";
import { formatCents } from "@/lib/money";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function InvestimentosPage() {
  const { db } = await getScope();
  const year = new Date().getFullYear();

  const [ativos, proventosRaw, proventoAnoAgg] = await Promise.all([
    db.ativo.findMany({
      where: { ativo: true },
      orderBy: { ticker: "asc" },
      select: { id: true, ticker: true, valorInvestido: true },
    }),
    db.provento.findMany({
      where: { ativo: true },
      orderBy: { data: "desc" },
      take: 40,
      select: { id: true, ticker: true, valor: true, data: true },
    }),
    db.provento.aggregate({
      where: { ativo: true, data: { gte: new Date(`${year}-01-01T00:00:00`) } },
      _sum: { valor: true },
    }),
  ]);

  const patrimonio = ativos.reduce((s, a) => s + a.valorInvestido, 0);
  const proventosAno = proventoAnoAgg._sum.valor ?? 0;
  const proventos = proventosRaw.map((p) => ({
    id: p.id,
    ticker: p.ticker,
    valor: p.valor,
    data: p.data.toISOString().slice(0, 10),
  }));

  return (
    <PageContainer className="flex flex-col gap-8">
      <PageHeader
        title="Investimentos"
        description="Acompanhe sua carteira e os proventos recebidos."
      />

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Carteira</h2>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total investido</p>
            <p className="text-xl font-bold tabular-nums">{formatCents(patrimonio)}</p>
          </div>
        </div>
        <AtivosManager ativos={ativos} />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Proventos</h2>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Recebido em {year}</p>
            <p className="text-xl font-bold tabular-nums text-info">
              {formatCents(proventosAno)}
            </p>
          </div>
        </div>
        <ProventosManager
          proventos={proventos}
          defaultData={new Date().toISOString().slice(0, 10)}
        />
      </section>
    </PageContainer>
  );
}
