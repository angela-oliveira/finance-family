"use client";

import { useActionState, useEffect, useState } from "react";

import { removerProvento, salvarProvento, type SaveState } from "@/lib/actions/investimento";
import { formatCents } from "@/lib/money";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Provento = { id: string; ticker: string; valor: number; data: string };

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const reais = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export function ProventosManager({
  proventos,
  defaultData,
}: {
  proventos: Provento[];
  defaultData: string;
}) {
  const [editing, setEditing] = useState<Provento | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(salvarProvento, {});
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
        <label className="flex w-28 flex-col gap-1 text-sm">
          Valor
          <input name="valor" inputMode="decimal" placeholder="0,00" defaultValue={editing ? reais(editing.valor) : ""} required className={inputCls} />
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Data
          <input name="data" type="date" defaultValue={editing?.data ?? defaultData} required className={inputCls} />
        </label>
        <button className={btnPrimary} disabled={pending}>{editing ? "Salvar" : "Registrar"}</button>
        {editing && (
          <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancelar</button>
        )}
        {state.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Data</th>
            <th className="py-2 font-medium">Ativo</th>
            <th className="py-2 text-right font-medium">Valor</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {proventos.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-2 text-muted-foreground">{ddmm(p.data)}</td>
              <td className="py-2">{p.ticker}</td>
              <td className="py-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400">{formatCents(p.valor)}</td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(p)}>Editar</button>
                <form action={removerProvento} className="ml-2 inline">
                  <input type="hidden" name="id" value={p.id} />
                  <button className={btnGhost}>Remover</button>
                </form>
              </td>
            </tr>
          ))}
          {proventos.length === 0 && (
            <tr><td className="py-3 text-muted-foreground" colSpan={4}>Nenhum provento registrado.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
