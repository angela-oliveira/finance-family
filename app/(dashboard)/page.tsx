import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";

import { MonthNavigator } from "@/components/MonthNavigator";
import { PageContainer, PageHeader } from "@/components/PageHeader";
import { compLabel, currentComp, isValidComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();
  const year = comp.slice(0, 4);
  const { db } = await getScope();

  const pessoas = await db.pessoa.findMany({
    where: { ativo: true },
    select: { id: true, nome: true, isTitular: true },
  });
  const titular = pessoas.find((p) => p.isTitular);
  const nomePessoa = (id: string) =>
    pessoas.find((p) => p.id === id)?.nome ?? "—";

  const [entradaAgg, saidaAgg, aPagarAgg, saidasPorPessoa, entradaAnoAgg, saidaSuaAnoAgg, previstoAgg] =
    await Promise.all([
      db.lancamento.aggregate({
        where: { ativo: true, direcao: "ENTRADA", competencia: comp },
        _sum: { valor: true },
      }),
      db.lancamento.aggregate({
        where: { ativo: true, direcao: "SAIDA", competencia: comp },
        _sum: { valor: true },
      }),
      db.lancamento.aggregate({
        where: { ativo: true, direcao: "SAIDA", competencia: comp, status: "PENDENTE" },
        _sum: { valor: true },
      }),
      db.lancamento.groupBy({
        by: ["pessoaId"],
        where: { ativo: true, direcao: "SAIDA", competencia: comp },
        _sum: { valor: true },
      }),
      db.lancamento.aggregate({
        where: { ativo: true, direcao: "ENTRADA", competencia: { startsWith: `${year}-` } },
        _sum: { valor: true },
      }),
      db.lancamento.aggregate({
        where: {
          ativo: true,
          direcao: "SAIDA",
          competencia: { startsWith: `${year}-` },
          ...(titular ? { pessoaId: titular.id } : {}),
        },
        _sum: { valor: true },
      }),
      db.previsao.aggregate({
        where: { ativo: true, realizada: false, direcao: "SAIDA", competencia: comp },
        _sum: { valorPrevisto: true },
      }),
    ]);

  const entradas = entradaAgg._sum.valor ?? 0;
  const saidasTotais = saidaAgg._sum.valor ?? 0;
  const aPagar = aPagarAgg._sum.valor ?? 0;
  const saidasOutros = saidasPorPessoa
    .filter((g) => g.pessoaId !== titular?.id)
    .reduce((s, g) => s + (g._sum.valor ?? 0), 0);
  const saidasSuas = saidasTotais - saidasOutros;
  const saldoLiquido = entradas - saidasSuas;
  const saldoAno = (entradaAnoAgg._sum.valor ?? 0) - (saidaSuaAnoAgg._sum.valor ?? 0);
  const previsto = previstoAgg._sum.valorPrevisto ?? 0;

  const gastosOutros = saidasPorPessoa
    .filter((g) => g.pessoaId !== titular?.id && (g._sum.valor ?? 0) > 0)
    .map((g) => ({ nome: nomePessoa(g.pessoaId), valor: g._sum.valor ?? 0 }))
    .sort((a, b) => b.valor - a.valor);

  return (
    <PageContainer className="flex flex-col gap-6">
      <PageHeader
        title="Visão geral"
        description={`Resumo financeiro de ${compLabel(comp)}`}
      >
        <MonthNavigator comp={comp} pathname="/" />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          titulo="Vou pagar este mês"
          sub="saídas ainda pendentes"
          valor={aPagar}
          variant="warning"
        />
        <StatCard
          titulo="Vai sobrar?"
          sub="entradas − seus gastos"
          valor={saldoLiquido}
          variant={saldoLiquido >= 0 ? "success" : "danger"}
        />
        <StatCard
          titulo={`Acumulado ${year}`}
          sub="quanto sobrou no ano"
          valor={saldoAno}
          variant={saldoAno >= 0 ? "success" : "danger"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Detalhes do mês
          </h2>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem titulo="Entradas" valor={formatCents(entradas)} />
            <DetailItem titulo="Saídas (bruto)" valor={formatCents(saidasTotais)} />
            <DetailItem titulo="A receber de outros" valor={formatCents(saidasOutros)} />
            <DetailItem titulo="Previsto (a comprar)" valor={formatCents(previsto)} />
          </dl>
        </section>

        <section className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm">
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Visão anual
            </h2>
            <p className="text-sm text-muted-foreground">
              Acompanhe entradas, saídas e saldo mês a mês em uma tabela completa.
            </p>
          </div>
          <Link
            href={{ pathname: "/ano", query: { ano: year } }}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            <BarChart3 className="size-4" />
            Ver o ano inteiro
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>

      {gastosOutros.length > 0 && (
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Gastos por pessoa no mês</h2>
            <Link
              href="/dividas"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Ver dívidas
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <ul className="divide-y">
            {gastosOutros.map((g) => (
              <li key={g.nome} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <span className="text-sm text-muted-foreground">{g.nome}</span>
                <span className="text-sm font-medium tabular-nums">{formatCents(g.valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageContainer>
  );
}

function StatCard({
  titulo,
  sub,
  valor,
  variant,
}: {
  titulo: string;
  sub: string;
  valor: number;
  variant: "success" | "danger" | "warning" | "neutral";
}) {
  const valueColor =
    variant === "success"
      ? "text-success"
      : variant === "danger"
        ? "text-danger"
        : variant === "warning"
          ? "text-warning"
          : "text-foreground";

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
      <p className={cn("mt-2 text-3xl font-bold tabular-nums tracking-tight", valueColor)}>
        {formatCents(valor)}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function DetailItem({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-lg bg-muted/50 px-3 py-2.5">
      <dt className="text-xs text-muted-foreground">{titulo}</dt>
      <dd className="mt-0.5 text-sm font-semibold tabular-nums">{valor}</dd>
    </div>
  );
}
