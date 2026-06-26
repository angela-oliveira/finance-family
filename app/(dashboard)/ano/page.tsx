import Link from "next/link";
import { ChevronLeft, ChevronRight, CreditCard } from "lucide-react";

import { PageContainer, PageHeader } from "@/components/PageHeader";
import { getScope } from "@/lib/session";
import { btnGhost } from "@/components/ui";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const numCell =
  "min-w-[3.75rem] px-3 py-2.5 text-right text-sm tabular-nums whitespace-nowrap";
const labelCell =
  "sticky left-0 z-10 min-w-[11rem] bg-card px-4 py-2.5 text-left text-sm whitespace-nowrap";

// Compacto: reais arredondados, sem R$ nem centavos. Zero vira vazio.
const cell = (cents: number, mostrarZero = false) =>
  cents === 0 && !mostrarZero ? "" : Math.round(cents / 100).toLocaleString("pt-BR");

type Linha = {
  key: string;
  direcao: "ENTRADA" | "SAIDA";
  nome: string;
  valores: number[];
  tipo?: "categoria" | "cartao";
};

export default async function AnoPage({
  searchParams,
}: {
  searchParams: Promise<{ ano?: string }>;
}) {
  const { ano } = await searchParams;
  const year = ano && /^\d{4}$/.test(ano) ? Number(ano) : new Date().getFullYear();

  const { db } = await getScope();
  const [lancs, categorias, cartoes] = await Promise.all([
    db.lancamento.findMany({
      where: { ativo: true, competencia: { startsWith: `${year}-` } },
      select: {
        categoriaId: true,
        cartaoId: true,
        direcao: true,
        competencia: true,
        valor: true,
      },
    }),
    db.categoria.findMany({ where: {}, select: { id: true, nome: true } }),
    db.cartao.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);

  const catNome = new Map(categorias.map((c) => [c.id, c.nome]));
  const cartaoNome = new Map(cartoes.map((c) => [c.id, c.nome]));

  const linhas = new Map<string, Linha>();
  for (const l of lancs) {
    const mi = Number(l.competencia.slice(5, 7)) - 1;
    if (mi < 0 || mi > 11) continue;

    let key: string;
    let nome: string;
    let tipo: Linha["tipo"];

    if (l.direcao === "SAIDA" && l.cartaoId) {
      key = `SAIDA|cartao|${l.cartaoId}`;
      nome = cartaoNome.get(l.cartaoId) ?? "Cartão";
      tipo = "cartao";
    } else {
      key = `${l.direcao}|${l.categoriaId ?? "sem"}`;
      nome = l.categoriaId ? (catNome.get(l.categoriaId) ?? "Categoria") : "Sem categoria";
      tipo = "categoria";
    }

    if (!linhas.has(key)) {
      linhas.set(key, {
        key,
        direcao: l.direcao,
        nome,
        valores: Array(12).fill(0),
        tipo,
      });
    }
    linhas.get(key)!.valores[mi] += l.valor;
  }

  const ordenar = (a: Linha, b: Linha) => a.nome.localeCompare(b.nome, "pt-BR");
  const entradas = [...linhas.values()].filter((r) => r.direcao === "ENTRADA").sort(ordenar);
  const saidasCategoria = [...linhas.values()]
    .filter((r) => r.direcao === "SAIDA" && r.tipo !== "cartao")
    .sort(ordenar);
  const saidasCartao = [...linhas.values()]
    .filter((r) => r.direcao === "SAIDA" && r.tipo === "cartao")
    .sort(ordenar);
  const saidas = [...saidasCategoria, ...saidasCartao];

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

  return (
    <PageContainer wide className="flex flex-col gap-5">
      <PageHeader title="Visão anual" description="Entradas, saídas e saldo mês a mês.">
        <div className="inline-flex items-center gap-1 rounded-lg border bg-card p-1 shadow-sm">
          <Link
            href={{ pathname: "/ano", query: { ano: year - 1 } }}
            className={cn(btnGhost, "border-0 px-2 py-1.5")}
            aria-label="Ano anterior"
          >
            <ChevronLeft className="size-4" />
          </Link>
          <span className="min-w-16 px-2 text-center text-sm font-semibold">{year}</span>
          <Link
            href={{ pathname: "/ano", query: { ano: year + 1 } }}
            className={cn(btnGhost, "border-0 px-2 py-1.5")}
            aria-label="Próximo ano"
          >
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </PageHeader>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b bg-muted/60">
              <th
                className={cn(
                  labelCell,
                  "bg-muted/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                )}
              >
                Categoria
              </th>
              {MESES.map((m) => (
                <th
                  key={m}
                  className={cn(
                    numCell,
                    "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                  )}
                >
                  {m}
                </th>
              ))}
              <th
                className={cn(
                  numCell,
                  "bg-muted/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                )}
              >
                Ano
              </th>
            </tr>
          </thead>
          <tbody>
            <Secao titulo="Entradas" />
            {entradas.map((r) => (
              <DataRow key={r.key} linha={r} tone="success" total={totalLinha(r.valores)} />
            ))}
            {entradas.length === 0 && <Vazio />}

            <Secao titulo="Saídas" />
            {saidasCategoria.map((r) => (
              <DataRow key={r.key} linha={r} tone="danger" total={totalLinha(r.valores)} />
            ))}
            {saidasCategoria.length === 0 && saidasCartao.length === 0 && <Vazio />}

            {saidasCartao.length > 0 && (
              <>
                <SubSecao titulo="Cartões" />
                {saidasCartao.map((r) => (
                  <DataRow
                    key={r.key}
                    linha={r}
                    tone="danger"
                    total={totalLinha(r.valores)}
                    cartao
                  />
                ))}
              </>
            )}
          </tbody>
          <tfoot className="border-t-2 border-border">
            <TotalRow titulo="Total entradas" vals={totEnt} className="text-success" />
            <TotalRow titulo="Total saídas" vals={totSai} className="text-danger" />
            <TotalRow titulo="Saldo do mês" vals={saldo} bold />
            <TotalRow titulo="Acumulado" vals={acumulado} bold />
          </tfoot>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Valores em reais (arredondados). Células vazias = sem movimento no mês. Compras no cartão
        aparecem separadas por cartão; demais saídas, por categoria.
      </p>
    </PageContainer>
  );
}

function DataRow({
  linha,
  tone,
  total,
  cartao = false,
}: {
  linha: Linha;
  tone: "success" | "danger";
  total: number;
  cartao?: boolean;
}) {
  const toneClass = tone === "success" ? "text-success" : "text-danger";

  return (
    <tr className="border-b border-border/40 transition-colors hover:bg-muted/25">
      <td className={cn(labelCell, "font-medium")}>
        {cartao ? (
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <CreditCard className="size-3.5 shrink-0" />
            <span className="text-foreground">{linha.nome}</span>
          </span>
        ) : (
          linha.nome
        )}
      </td>
      {linha.valores.map((v, i) => (
        <td key={i} className={cn(numCell, toneClass)}>
          {cell(v)}
        </td>
      ))}
      <td className={cn(numCell, "bg-muted/20 font-semibold", toneClass)}>{cell(total)}</td>
    </tr>
  );
}

function Secao({ titulo }: { titulo: string }) {
  return (
    <tr className="border-b bg-secondary/40">
      <td
        colSpan={14}
        className="sticky left-0 bg-secondary/40 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {titulo}
      </td>
    </tr>
  );
}

function SubSecao({ titulo }: { titulo: string }) {
  return (
    <tr className="border-b bg-danger-muted/40">
      <td
        colSpan={14}
        className="sticky left-0 bg-danger-muted/40 px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground"
      >
        {titulo}
      </td>
    </tr>
  );
}

function Vazio() {
  return (
    <tr className="border-b border-border/40">
      <td colSpan={14} className="px-4 py-4 text-center text-sm text-muted-foreground">
        —
      </td>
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
  const total = vals.reduce((s, v) => s + v, 0);
  return (
    <tr className={cn("bg-muted/30", bold ? "font-bold" : "font-medium")}>
      <td
        className={cn(
          "sticky left-0 z-10 bg-muted/30 px-4 py-3 text-left text-sm",
          className,
        )}
      >
        {titulo}
      </td>
      {vals.map((v, i) => (
        <td key={i} className={cn(numCell, "py-3", className)}>
          {cell(v, true)}
        </td>
      ))}
      <td className={cn(numCell, "bg-muted/50 py-3", className)}>{cell(total, true)}</td>
    </tr>
  );
}
