"use client";

import { useActionState, useEffect, useState } from "react";

import {
  cancelarRecorrencia,
  criarRecorrencia,
  type SaveState,
} from "@/lib/actions/recorrentes";
import { compLabel } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { badge, btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Rec = {
  id: string;
  descricao: string;
  valorPadrao: number;
  direcao: "ENTRADA" | "SAIDA";
  inicio: string;
  fim: string | null;
};

export function RecorrenciasManager({
  recorrencias,
  categorias,
  pessoas,
  contas,
  cartoes,
  titularId,
  defaultInicio,
}: {
  recorrencias: Rec[];
  categorias: Ref[];
  pessoas: Ref[];
  contas: Ref[];
  cartoes: Ref[];
  titularId: string;
  defaultInicio: string;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(
    criarRecorrencia,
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
          Valor
          <input name="valor" inputMode="decimal" placeholder="0,00" required className={inputCls} />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Tipo
          <select name="direcao" defaultValue="SAIDA" className={inputCls}>
            <option value="SAIDA">Saída</option>
            <option value="ENTRADA">Entrada</option>
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Início
          <input name="inicio" type="month" defaultValue={defaultInicio} required className={inputCls} />
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Fim (opcional)
          <input name="fim" type="month" className={inputCls} />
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
          Criar (gera os meses)
        </button>
        {state.error && (
          <p className="w-full text-sm text-destructive">{state.error}</p>
        )}
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Descrição</th>
            <th className="py-2 font-medium">Valor</th>
            <th className="py-2 font-medium">Período</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {recorrencias.map((r) => (
            <tr key={r.id} className="border-b">
              <td className="py-2">
                {r.descricao}
                <span className={`ml-2 ${badge}`}>
                  {r.direcao === "ENTRADA" ? "entrada" : "saída"}
                </span>
              </td>
              <td className="py-2 tabular-nums">{formatCents(r.valorPadrao)}</td>
              <td className="py-2 text-muted-foreground capitalize">
                {compLabel(r.inicio)} → {r.fim ? compLabel(r.fim) : "sem fim"}
              </td>
              <td className="py-2 text-right">
                <form action={cancelarRecorrencia} className="inline">
                  <input type="hidden" name="id" value={r.id} />
                  <button className={btnGhost}>Cancelar</button>
                </form>
              </td>
            </tr>
          ))}
          {recorrencias.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={4}>
                Nenhuma recorrência.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
