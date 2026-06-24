import type { Route } from "next";
import Link from "next/link";

import { logout } from "@/lib/actions/auth";
import { compLabel, currentComp, isValidComp, shiftComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { btnGhost } from "@/components/ui";

export const dynamic = "force-dynamic";

const links: [string, Route][] = [
  ["Lançamentos", "/lancamentos"],
  ["Quem te deve", "/dividas"],
  ["Faturas", "/faturas"],
  ["Recorrências e parcelas", "/recorrencias"],
  ["Planejamento", "/planejamento"],
  ["Metas", "/metas"],
  ["Investimentos", "/investimentos"],
  ["Visão anual", "/ano"],
  ["Configurações", "/config"],
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();
  const year = comp.slice(0, 4);
  const { db, familiaId, usuarioId } = await getScope();

  const [familia, usuario, pessoas] = await Promise.all([
    db.familia.findUnique({ where: { id: familiaId } }),
    db.usuario.findUnique({ where: { id: usuarioId } }),
    db.pessoa.findMany({
      where: { ativo: true },
      select: { id: true, nome: true, isTitular: true },
    }),
  ]);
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
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <p className="text-sm text-muted-foreground">{familia?.nome}</p>
          <h1 className="text-xl font-bold">Olá, {usuario?.nome}</h1>
        </div>
        <form action={logout}>
          <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent">
            Sair
          </button>
        </form>
      </header>

      {/* Navegação mensal */}
      <div className="flex items-center justify-between">
        <Link href={{ pathname: "/", query: { mes: shiftComp(comp, -1) } }} className={btnGhost}>←</Link>
        <h2 className="text-lg font-semibold capitalize">{compLabel(comp)}</h2>
        <Link href={{ pathname: "/", query: { mes: shiftComp(comp, 1) } }} className={btnGhost}>→</Link>
      </div>

      <Link
        href={{ pathname: "/ano", query: { ano: year } }}
        className="mx-auto w-fit rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
      >
        Ver o ano inteiro (tabela) →
      </Link>

      {/* Os 3 números */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card
          titulo="Vou pagar este mês"
          sub="saídas ainda pendentes"
          valor={aPagar}
          cor="text-rose-600 dark:text-rose-400"
        />
        <Card
          titulo="Vai sobrar?"
          sub="entradas − seus gastos"
          valor={saldoLiquido}
          cor={saldoLiquido >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}
        />
        <Card
          titulo={`Acumulado ${year}`}
          sub="quanto sobrou no ano"
          valor={saldoAno}
          cor={saldoAno >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}
        />
      </div>

      {/* Contexto */}
      <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg border p-4 text-sm">
        <Linha titulo="Entradas" valor={formatCents(entradas)} />
        <Linha titulo="Saídas (bruto)" valor={formatCents(saidasTotais)} />
        <Linha titulo="A receber de outros" valor={formatCents(saidasOutros)} />
        <Linha titulo="Previsto (a comprar)" valor={formatCents(previsto)} />
      </div>

      {/* Gastos por pessoa */}
      {gastosOutros.length > 0 && (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Gastos por pessoa no mês</h3>
            <Link href="/dividas" className="text-sm underline">
              ver dívidas →
            </Link>
          </div>
          <ul className="text-sm">
            {gastosOutros.map((g) => (
              <li key={g.nome} className="flex justify-between border-b py-1.5 last:border-0">
                <span className="text-muted-foreground">{g.nome}</span>
                <span className="tabular-nums">{formatCents(g.valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Navegação */}
      <nav className="mt-2 flex flex-wrap gap-2 border-t pt-4">
        {links.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
          >
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}

function Card({
  titulo,
  sub,
  valor,
  cor,
}: {
  titulo: string;
  sub: string;
  valor: number;
  cor: string;
}) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{titulo}</p>
      <p className={`text-2xl font-bold tabular-nums ${cor}`}>{formatCents(valor)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function Linha({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <span>
      <span className="text-muted-foreground">{titulo}: </span>
      <span className="tabular-nums">{valor}</span>
    </span>
  );
}
