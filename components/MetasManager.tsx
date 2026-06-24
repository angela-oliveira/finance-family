"use client";

import { useActionState, useEffect, useState } from "react";

import { removerMeta, salvarMeta, type SaveState } from "@/lib/actions/meta";
import { compLabel } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Meta = {
  id: string;
  nome: string;
  valorAlvo: number;
  valorAtual: number;
  prazo: string | null;
  contaId: string | null;
};

const reais = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

export function MetasManager({
  metas,
  contas,
}: {
  metas: Meta[];
  contas: Ref[];
}) {
  const [editing, setEditing] = useState<Meta | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarMeta,
    {},
  );
  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  const nomeConta = (id: string | null) =>
    contas.find((c) => c.id === id)?.nome ?? null;

  return (
    <div className="flex flex-col gap-6">
      <form
        action={action}
        key={editing?.id ?? "new"}
        className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
      >
        <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />
        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
          Meta
          <input name="nome" defaultValue={editing?.nome ?? ""} required placeholder="Reserva de emergência" className={inputCls} />
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Alvo
          <input name="valorAlvo" inputMode="decimal" placeholder="0,00" defaultValue={editing ? reais(editing.valorAlvo) : ""} required className={inputCls} />
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Já guardado
          <input name="valorAtual" inputMode="decimal" placeholder="0,00" defaultValue={editing ? reais(editing.valorAtual) : ""} className={inputCls} />
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Prazo (opcional)
          <input name="prazo" type="month" defaultValue={editing?.prazo ?? ""} className={inputCls} />
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm">
          Caixinha
          <select name="contaId" defaultValue={editing?.contaId ?? ""} className={inputCls}>
            <option value="">—</option>
            {contas.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <button className={btnPrimary} disabled={pending}>
          {editing ? "Salvar" : "Criar meta"}
        </button>
        {editing && (
          <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
            Cancelar
          </button>
        )}
        {state.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
      </form>

      <div className="flex flex-col gap-4">
        {metas.map((m) => {
          const pct = m.valorAlvo > 0 ? Math.min(100, Math.round((m.valorAtual / m.valorAlvo) * 100)) : 0;
          const completa = m.valorAtual >= m.valorAlvo;
          return (
            <div key={m.id} className="flex flex-col gap-2 rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-semibold">{m.nome}</span>
                  {m.prazo && (
                    <span className="ml-2 text-xs text-muted-foreground capitalize">
                      até {compLabel(m.prazo)}
                    </span>
                  )}
                  {nomeConta(m.contaId) && (
                    <span className="ml-2 text-xs text-muted-foreground">· {nomeConta(m.contaId)}</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={() => setEditing(m)}>Editar</button>
                  <form action={removerMeta} className="inline">
                    <input type="hidden" name="id" value={m.id} />
                    <button className={btnGhost}>Remover</button>
                  </form>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={completa ? "h-full bg-emerald-500" : "h-full bg-primary"}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex justify-between text-sm">
                <span className="tabular-nums">
                  {formatCents(m.valorAtual)} <span className="text-muted-foreground">de {formatCents(m.valorAlvo)}</span>
                </span>
                <span className={`font-medium tabular-nums ${completa ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
        {metas.length === 0 && (
          <p className="text-muted-foreground">Nenhuma meta ainda. Crie a primeira acima.</p>
        )}
      </div>
    </div>
  );
}
