"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import {
  realizarPrevisao,
  removerPrevisao,
  salvarPrevisao,
  type SaveState,
} from "@/lib/actions/previsao";
import { compLabel, shiftComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { badge, btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Previsao = {
  id: string;
  descricao: string;
  valorPrevisto: number;
  direcao: "ENTRADA" | "SAIDA";
  categoriaId: string | null;
  categoriaNome: string | null;
  pessoaId: string;
  pessoaNome: string;
};

export function PlanejamentoManager({
  comp,
  previsoes,
  categorias,
  pessoas,
  titularId,
  totalSaidas,
}: {
  comp: string;
  previsoes: Previsao[];
  categorias: Ref[];
  pessoas: Ref[];
  titularId: string;
  totalSaidas: number;
}) {
  const [editing, setEditing] = useState<Previsao | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarPrevisao,
    {},
  );
  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link href={{ pathname: "/planejamento", query: { mes: shiftComp(comp, -1) } }} className={btnGhost}>←</Link>
        <div className="text-center">
          <h2 className="text-lg font-semibold capitalize">{compLabel(comp)}</h2>
          <p className="text-sm text-muted-foreground">
            Previsto a gastar: <span className="tabular-nums">{formatCents(totalSaidas)}</span>
          </p>
        </div>
        <Link href={{ pathname: "/planejamento", query: { mes: shiftComp(comp, 1) } }} className={btnGhost}>→</Link>
      </div>

      <form
        action={action}
        key={editing?.id ?? "new"}
        className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
      >
        <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />
        <input type="hidden" name="competencia" value={comp} readOnly />
        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
          Descrição
          <input name="descricao" defaultValue={editing?.descricao ?? ""} required className={inputCls} />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Valor
          <input
            name="valor"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={editing ? (editing.valorPrevisto / 100).toFixed(2).replace(".", ",") : ""}
            required
            className={inputCls}
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          Tipo
          <select name="direcao" defaultValue={editing?.direcao ?? "SAIDA"} className={inputCls}>
            <option value="SAIDA">Saída</option>
            <option value="ENTRADA">Entrada</option>
          </select>
        </label>
        <label className="flex w-40 flex-col gap-1 text-sm">
          Categoria
          <select name="categoriaId" defaultValue={editing?.categoriaId ?? ""} className={inputCls}>
            <option value="">—</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm">
          Pessoa
          <select name="pessoaId" defaultValue={editing?.pessoaId ?? titularId} className={inputCls}>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </label>
        <button className={btnPrimary} disabled={pending}>
          {editing ? "Salvar" : "Prever"}
        </button>
        {editing && (
          <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
            Cancelar
          </button>
        )}
        {state.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Descrição</th>
            <th className="py-2 font-medium">Categoria</th>
            <th className="py-2 font-medium">Pessoa</th>
            <th className="py-2 text-right font-medium">Previsto</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {previsoes.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">
                {p.descricao}
                {p.direcao === "ENTRADA" && <span className={`ml-2 ${badge}`}>entrada</span>}
              </td>
              <td className="py-2 text-muted-foreground">{p.categoriaNome ?? "—"}</td>
              <td className="py-2 text-muted-foreground">{p.pessoaNome}</td>
              <td className="py-2 text-right tabular-nums">{formatCents(p.valorPrevisto)}</td>
              <td className="py-2 text-right whitespace-nowrap">
                <form action={realizarPrevisao} className="inline">
                  <input type="hidden" name="id" value={p.id} />
                  <button className={btnPrimary} title="Virar lançamento real">Realizar</button>
                </form>
                <button className={`ml-2 ${btnGhost}`} onClick={() => setEditing(p)}>
                  Editar
                </button>
                <form action={removerPrevisao} className="ml-2 inline">
                  <input type="hidden" name="id" value={p.id} />
                  <button className={btnGhost}>Remover</button>
                </form>
              </td>
            </tr>
          ))}
          {previsoes.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={5}>
                Nada previsto para este mês.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
