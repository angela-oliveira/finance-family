"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import {
  alternarStatus,
  arquivarLancamento,
  salvarLancamento,
  type SaveState,
} from "@/lib/actions/lancamento";
import { compLabel, shiftComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { badge, btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Lanc = {
  id: string;
  descricao: string;
  valor: number;
  direcao: "ENTRADA" | "SAIDA";
  status: "PENDENTE" | "PAGO";
  data: string; // YYYY-MM-DD
  categoriaId: string | null;
  categoriaNome: string | null;
  pessoaId: string;
  pessoaNome: string;
  contaId: string | null;
  cartaoId: string | null;
};
type Totals = {
  entradas: number;
  saidas: number;
  saldo: number;
  aPagar: number;
};

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function LancamentosManager({
  comp,
  defaultData,
  lancamentos,
  categorias,
  pessoas,
  contas,
  cartoes,
  totals,
  titularId,
}: {
  comp: string;
  defaultData: string;
  lancamentos: Lanc[];
  categorias: Ref[];
  pessoas: Ref[];
  contas: Ref[];
  cartoes: Ref[];
  totals: Totals;
  titularId: string;
}) {
  const [editing, setEditing] = useState<Lanc | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarLancamento,
    {},
  );

  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  return (
    <div className="flex flex-col gap-6">
      {/* Navegação mensal */}
      <div className="flex items-center justify-between">
        <Link
          href={{ pathname: "/lancamentos", query: { mes: shiftComp(comp, -1) } }}
          className={btnGhost}
        >
          ←
        </Link>
        <h2 className="text-lg font-semibold capitalize">{compLabel(comp)}</h2>
        <Link
          href={{ pathname: "/lancamentos", query: { mes: shiftComp(comp, 1) } }}
          className={btnGhost}
        >
          →
        </Link>
      </div>

      {/* Totais */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card titulo="Entradas" valor={totals.entradas} tom="in" />
        <Card titulo="Saídas" valor={totals.saidas} tom="out" />
        <Card titulo="Saldo" valor={totals.saldo} tom={totals.saldo >= 0 ? "in" : "out"} />
        <Card titulo="A pagar" valor={totals.aPagar} tom="muted" />
      </div>

      {/* Formulário */}
      <form
        action={action}
        key={editing?.id ?? "new"}
        className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
      >
        <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />
        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
          Descrição
          <input
            name="descricao"
            defaultValue={editing?.descricao ?? ""}
            required
            className={inputCls}
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Valor
          <input
            name="valor"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={
              editing ? (editing.valor / 100).toFixed(2).replace(".", ",") : ""
            }
            required
            className={inputCls}
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Tipo
          <select
            name="direcao"
            defaultValue={editing?.direcao ?? "SAIDA"}
            className={inputCls}
          >
            <option value="SAIDA">Saída</option>
            <option value="ENTRADA">Entrada</option>
          </select>
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Data
          <input
            name="data"
            type="date"
            defaultValue={editing?.data ?? defaultData}
            required
            className={inputCls}
          />
        </label>
        <label className="flex w-40 flex-col gap-1 text-sm">
          Categoria
          <select
            name="categoriaId"
            defaultValue={editing?.categoriaId ?? ""}
            className={inputCls}
          >
            <option value="">—</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Pessoa
          <select
            name="pessoaId"
            defaultValue={editing?.pessoaId ?? titularId}
            className={inputCls}
          >
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Conta
          <select
            name="contaId"
            defaultValue={editing?.contaId ?? ""}
            className={inputCls}
          >
            <option value="">—</option>
            {contas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Cartão
          <select
            name="cartaoId"
            defaultValue={editing?.cartaoId ?? ""}
            className={inputCls}
          >
            <option value="">—</option>
            {cartoes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <button className={btnPrimary} disabled={pending}>
          {editing ? "Salvar" : "Adicionar"}
        </button>
        {editing && (
          <button
            type="button"
            className={btnGhost}
            onClick={() => setEditing(null)}
          >
            Cancelar
          </button>
        )}
        {state.error && (
          <p className="w-full text-sm text-destructive">{state.error}</p>
        )}
      </form>

      {/* Lista */}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Data</th>
            <th className="py-2 font-medium">Descrição</th>
            <th className="py-2 font-medium">Categoria</th>
            <th className="py-2 font-medium">Pessoa</th>
            <th className="py-2 text-right font-medium">Valor</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {lancamentos.map((l) => {
            const pago = l.status === "PAGO";
            return (
              <tr key={l.id} className="border-b">
                <td className="py-2 text-muted-foreground">{ddmm(l.data)}</td>
                <td className={`py-2 ${pago ? "text-muted-foreground line-through" : ""}`}>
                  {l.descricao}
                </td>
                <td className="py-2 text-muted-foreground">
                  {l.categoriaNome ?? "—"}
                </td>
                <td className="py-2 text-muted-foreground">{l.pessoaNome}</td>
                <td
                  className={`py-2 text-right tabular-nums ${
                    l.direcao === "ENTRADA"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {l.direcao === "ENTRADA" ? "+" : "−"}
                  {formatCents(l.valor)}
                </td>
                <td className="py-2 text-right whitespace-nowrap">
                  <form action={alternarStatus} className="inline">
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="status" value={l.status} />
                    <button
                      className={pago ? badge : btnGhost}
                      title={pago ? "Marcar como pendente" : "Marcar como pago"}
                    >
                      {pago ? "✓ pago" : "pagar"}
                    </button>
                  </form>
                  <button
                    className={`ml-2 ${btnGhost}`}
                    onClick={() => setEditing(l)}
                  >
                    Editar
                  </button>
                  <form action={arquivarLancamento} className="ml-2 inline">
                    <input type="hidden" name="id" value={l.id} />
                    <button className={btnGhost}>Arquivar</button>
                  </form>
                </td>
              </tr>
            );
          })}
          {lancamentos.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={6}>
                Nenhum lançamento neste mês.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Card({
  titulo,
  valor,
  tom,
}: {
  titulo: string;
  valor: number;
  tom: "in" | "out" | "muted";
}) {
  const cor =
    tom === "in"
      ? "text-emerald-600 dark:text-emerald-400"
      : tom === "out"
        ? "text-rose-600 dark:text-rose-400"
        : "text-foreground";
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs text-muted-foreground">{titulo}</p>
      <p className={`text-lg font-semibold tabular-nums ${cor}`}>
        {formatCents(valor)}
      </p>
    </div>
  );
}
