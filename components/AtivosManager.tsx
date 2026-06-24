"use client";

import { useActionState, useEffect, useState } from "react";

import { removerAtivo, salvarAtivo, type SaveState } from "@/lib/actions/investimento";
import { formatCents } from "@/lib/money";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ativo = { id: string; ticker: string; valorInvestido: number };

const reais = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export function AtivosManager({ ativos }: { ativos: Ativo[] }) {
  const [editing, setEditing] = useState<Ativo | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(salvarAtivo, {});
  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  return (
    <div className="flex flex-col gap-4">
      <form action={action} key={editing?.id ?? "new"} className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
        <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />
        <label className="flex w-40 flex-1 flex-col gap-1 text-sm">
          Ativo
          <input name="ticker" defaultValue={editing?.ticker ?? ""} required placeholder="MXRF11" className={inputCls} />
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Valor investido
          <input name="valorInvestido" inputMode="decimal" placeholder="0,00" defaultValue={editing ? reais(editing.valorInvestido) : ""} required className={inputCls} />
        </label>
        <button className={btnPrimary} disabled={pending}>{editing ? "Salvar" : "Adicionar"}</button>
        {editing && (
          <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancelar</button>
        )}
        {state.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Ativo</th>
            <th className="py-2 text-right font-medium">Investido</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {ativos.map((a) => (
            <tr key={a.id} className="border-b">
              <td className="py-2 font-medium">{a.ticker}</td>
              <td className="py-2 text-right tabular-nums">{formatCents(a.valorInvestido)}</td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(a)}>Editar</button>
                <form action={removerAtivo} className="ml-2 inline">
                  <input type="hidden" name="id" value={a.id} />
                  <button className={btnGhost}>Remover</button>
                </form>
              </td>
            </tr>
          ))}
          {ativos.length === 0 && (
            <tr><td className="py-3 text-muted-foreground" colSpan={3}>Nenhum ativo na carteira.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
