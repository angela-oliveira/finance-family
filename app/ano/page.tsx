import Link from "next/link";

import { getScope } from "@/lib/session";
import { btnGhost } from "@/components/ui";

export const dynamic = "force-dynamic";

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

// Compacto: reais arredondados, sem R$ nem centavos. Zero vira vazio.
const cell = (cents: number, mostrarZero = false) =>
  cents === 0 && !mostrarZero ? "" : Math.round(cents / 100).toLocaleString("pt-BR");

type Linha = {
  key: string;
  direcao: "ENTRADA" | "SAIDA";
  nome: string;
  valores: number[];
};

export default async function AnoPage({
  searchParams,
}: {
  searchParams: Promise<{ ano?: string }>;
}) {
  const { ano } = await searchParams;
  const year = ano && /^\d{4}$/.test(ano) ? Number(ano) : new Date().getFullYear();

  const { db } = await getScope();
  const [lancs, categorias] = await Promise.all([
    db.lancamento.findMany({
      where: { ativo: true, competencia: { startsWith: `${year}-` } },
      select: { categoriaId: true, direcao: true, competencia: true, valor: true },
    }),
    db.categoria.findMany({ where: {}, select: { id: true, nome: true } }),
  ]);

  const catNome = new Map(categorias.map((c) => [c.id, c.nome]));

  const linhas = new Map<string, Linha>();
  for (const l of lancs) {
    const mi = Number(l.competencia.slice(5, 7)) - 1;
    if (mi < 0 || mi > 11) continue;
    const key = `${l.direcao}|${l.categoriaId ?? "sem"}`;
    if (!linhas.has(key)) {
      linhas.set(key, {
        key,
        direcao: l.direcao,
        nome: l.categoriaId ? (catNome.get(l.categoriaId) ?? "Categoria") : "Sem categoria",
        valores: Array(12).fill(0),
      });
    }
    linhas.get(key)!.valores[mi] += l.valor;
  }

  const ordenar = (a: Linha, b: Linha) => a.nome.localeCompare(b.nome, "pt-BR");
  const entradas = [...linhas.values()].filter((r) => r.direcao === "ENTRADA").sort(ordenar);
  const saidas = [...linhas.values()].filter((r) => r.direcao === "SAIDA").sort(ordenar);

  const somaMeses = (rows: Linha[]) => {
    const t = Array(12).fill(0);
    for (const r of rows) r.valores.forEach((v, i) => (t[i] += v));
    return t;
  };
  const totEnt = somaMeses(entradas);
  const totSai = somaMeses(saidas);
  const saldo = totEnt.map((v, i) => v - totSai[i]);
  let acc = 0;
  const acumulado = saldo.map((v) => (acc += v));

  const totalLinha = (vals: number[]) => vals.reduce((s, v) => s + v, 0);

  const numCell = "px-2 py-1 text-right tabular-nums whitespace-nowrap";
  const labelCell =
    "sticky left-0 z-10 bg-background px-2 py-1 text-left whitespace-nowrap";

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-6">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-xl font-bold">Visão anual</h1>
        <Link href="/" className="text-sm underline">← Início</Link>
      </header>

      <div className="flex items-center justify-center gap-3">
        <Link href={{ pathname: "/ano", query: { ano: year - 1 } }} className={btnGhost}>←</Link>
        <h2 className="text-lg font-semibold">{year}</h2>
        <Link href={{ pathname: "/ano", query: { ano: year + 1 } }} className={btnGhost}>→</Link>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b bg-secondary/50">
              <th className={`${labelCell} font-medium`}>Categoria</th>
              {MESES.map((m) => (
                <th key={m} className={`${numCell} font-medium`}>{m}</th>
              ))}
              <th className={`${numCell} font-semibold`}>Ano</th>
            </tr>
          </thead>
          <tbody>
            <Secao titulo="Entradas" />
            {entradas.map((r) => (
              <tr key={r.key} className="border-b border-border/50">
                <td className={labelCell}>{r.nome}</td>
                {r.valores.map((v, i) => (
                  <td key={i} className={`${numCell} text-emerald-700 dark:text-emerald-400`}>{cell(v)}</td>
                ))}
                <td className={`${numCell} font-semibold`}>{cell(totalLinha(r.valores))}</td>
              </tr>
            ))}
            {entradas.length === 0 && <Vazio />}

            <Secao titulo="Saídas" />
            {saidas.map((r) => (
              <tr key={r.key} className="border-b border-border/50">
                <td className={labelCell}>{r.nome}</td>
                {r.valores.map((v, i) => (
                  <td key={i} className={`${numCell} text-rose-700 dark:text-rose-400`}>{cell(v)}</td>
                ))}
                <td className={`${numCell} font-semibold`}>{cell(totalLinha(r.valores))}</td>
              </tr>
            ))}
            {saidas.length === 0 && <Vazio />}
          </tbody>
          <tfoot>
            <TotalRow titulo="Total entradas" vals={totEnt} className="text-emerald-700 dark:text-emerald-400" />
            <TotalRow titulo="Total saídas" vals={totSai} className="text-rose-700 dark:text-rose-400" />
            <TotalRow titulo="Saldo do mês" vals={saldo} bold />
            <TotalRow titulo="Acumulado" vals={acumulado} bold />
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Valores em reais (arredondados). Células vazias = sem movimento no mês.
      </p>
    </div>
  );
}

function Secao({ titulo }: { titulo: string }) {
  return (
    <tr className="border-b bg-secondary/30">
      <td colSpan={14} className="sticky left-0 bg-secondary/30 px-2 py-1 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {titulo}
      </td>
    </tr>
  );
}

function Vazio() {
  return (
    <tr className="border-b border-border/50">
      <td colSpan={14} className="px-2 py-2 text-muted-foreground">—</td>
    </tr>
  );
}

function TotalRow({
  titulo,
  vals,
  className = "",
  bold = false,
}: {
  titulo: string;
  vals: number[];
  className?: string;
  bold?: boolean;
}) {
  const cellNum = "px-2 py-1.5 text-right tabular-nums whitespace-nowrap";
  const total = vals.reduce((s, v) => s + v, 0);
  return (
    <tr className={`border-t bg-background ${bold ? "font-bold" : "font-medium"}`}>
      <td className={`sticky left-0 z-10 bg-background px-2 py-1.5 text-left ${className}`}>{titulo}</td>
      {vals.map((v, i) => (
        <td key={i} className={`${cellNum} ${className}`}>{cell(v, true)}</td>
      ))}
      <td className={`${cellNum} ${className}`}>{cell(total, true)}</td>
    </tr>
  );
}
