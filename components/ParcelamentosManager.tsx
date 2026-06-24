"use client";

import { useActionState, useEffect, useState } from "react";

import {
  cancelarParcelamento,
  criarParcelamento,
  type SaveState,
} from "@/lib/actions/recorrentes";
import { compLabel } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { badge, btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Parc = {
  id: string;
  descricao: string;
  direcao: "ENTRADA" | "SAIDA";
  valorTotal: number;
  numParcelas: number;
  primeiraComp: string;
};

export function ParcelamentosManager({
  parcelamentos,
  categorias,
  pessoas,
  contas,
  cartoes,
  titularId,
  defaultComp,
}: {
  parcelamentos: Parc[];
  categorias: Ref[];
  pessoas: Ref[];
  contas: Ref[];
  cartoes: Ref[];
  titularId: string;
  defaultComp: string;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(
    criarParcelamento,
    {},
  );
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    if (state.ok) setResetKey((k) => k + 1);
  }, [state]);

  return (
    <div className="flex flex-col gap-4">
      <form
        key={resetKey}
        action={action}
        className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
      >
        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
          Descrição
          <input name="descricao" required className={inputCls} />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Valor total
          <input name="valorTotal" inputMode="decimal" placeholder="0,00" required className={inputCls} />
        </label>
        <label className="flex w-24 flex-col gap-1 text-sm">
          Parcelas
          <input name="numParcelas" type="number" min={2} max={120} defaultValue={2} required className={inputCls} />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Tipo
          <select name="direcao" defaultValue="SAIDA" className={inputCls}>
            <option value="SAIDA">Saída</option>
            <option value="ENTRADA">Entrada</option>
          </select>
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          1ª parcela
          <input name="primeiraComp" type="month" defaultValue={defaultComp} required className={inputCls} />
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Categoria
          <select name="categoriaId" defaultValue="" className={inputCls}>
            <option value="">—</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Pessoa
          <select name="pessoaId" defaultValue={titularId} className={inputCls}>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Conta
          <select name="contaId" defaultValue="" className={inputCls}>
            <option value="">—</option>
            {contas.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Cartão
          <select name="cartaoId" defaultValue="" className={inputCls}>
            <option value="">—</option>
            {cartoes.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <button className={btnPrimary} disabled={pending}>
          Criar (gera as parcelas)
        </button>
        {state.error && (
          <p className="w-full text-sm text-destructive">{state.error}</p>
        )}
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Descrição</th>
            <th className="py-2 font-medium">Parcelas</th>
            <th className="py-2 font-medium">Total</th>
            <th className="py-2 font-medium">1ª parcela</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {parcelamentos.map((p) => {
            const base = Math.floor(p.valorTotal / p.numParcelas);
            return (
              <tr key={p.id} className="border-b">
                <td className="py-2">
                  {p.descricao}
                  <span className={`ml-2 ${badge}`}>
                    {p.direcao === "ENTRADA" ? "entrada" : "saída"}
                  </span>
                </td>
                <td className="py-2 text-muted-foreground tabular-nums">
                  {p.numParcelas}× de {formatCents(base)}
                </td>
                <td className="py-2 tabular-nums">{formatCents(p.valorTotal)}</td>
                <td className="py-2 text-muted-foreground capitalize">
                  {compLabel(p.primeiraComp)}
                </td>
                <td className="py-2 text-right">
                  <form action={cancelarParcelamento} className="inline">
                    <input type="hidden" name="id" value={p.id} />
                    <button className={btnGhost}>Cancelar</button>
                  </form>
                </td>
              </tr>
            );
          })}
          {parcelamentos.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={5}>
                Nenhum parcelamento.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
