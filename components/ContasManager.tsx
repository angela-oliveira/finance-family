"use client";

import { useActionState, useEffect, useState } from "react";

import {
  arquivarConta,
  salvarConta,
  type SaveState,
} from "@/lib/actions/cadastros";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { formatCents } from "@/lib/money";

type TipoConta = "CORRENTE" | "POUPANCA" | "CAIXINHA" | "DINHEIRO";
type Conta = {
  id: string;
  nome: string;
  tipo: TipoConta;
  saldoInicial: number;
};

const tipoLabel: Record<TipoConta, string> = {
  CORRENTE: "Corrente",
  POUPANCA: "Poupança",
  CAIXINHA: "Caixinha",
  DINHEIRO: "Dinheiro",
};

export function ContasManager({ contas }: { contas: Conta[] }) {
  const [editing, setEditing] = useState<Conta | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarConta,
    {},
  );

  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  return (
    <div className="flex flex-col gap-6">
      <form
        action={action}
        key={editing?.id ?? "new"}
        className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
      >
        <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Nome
          <input
            name="nome"
            defaultValue={editing?.nome ?? ""}
            required
            className={inputCls}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Tipo
          <select
            name="tipo"
            defaultValue={editing?.tipo ?? "CORRENTE"}
            className={inputCls}
          >
            <option value="CORRENTE">Corrente</option>
            <option value="POUPANCA">Poupança</option>
            <option value="CAIXINHA">Caixinha</option>
            <option value="DINHEIRO">Dinheiro</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Saldo inicial
          <input
            name="saldoInicial"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={
              editing ? (editing.saldoInicial / 100).toFixed(2).replace(".", ",") : ""
            }
            className={inputCls}
          />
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

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Nome</th>
            <th className="py-2 font-medium">Tipo</th>
            <th className="py-2 font-medium">Saldo inicial</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {contas.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.nome}</td>
              <td className="py-2 text-muted-foreground">{tipoLabel[c.tipo]}</td>
              <td className="py-2">{formatCents(c.saldoInicial)}</td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(c)}>
                  Editar
                </button>
                <form action={arquivarConta} className="ml-2 inline">
                  <input type="hidden" name="id" value={c.id} />
                  <button className={btnGhost}>Arquivar</button>
                </form>
              </td>
            </tr>
          ))}
          {contas.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={4}>
                Nenhuma conta cadastrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
