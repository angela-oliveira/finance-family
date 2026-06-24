"use client";

import { useActionState, useEffect, useState } from "react";

import { arquivarPessoa, salvarPessoa, type SaveState } from "@/lib/actions/cadastros";
import { badge, btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Pessoa = { id: string; nome: string; isTitular: boolean };

export function PessoasManager({ pessoas }: { pessoas: Pessoa[] }) {
  const [editing, setEditing] = useState<Pessoa | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarPessoa,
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
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {pessoas.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">
                {p.nome}
                {p.isTitular && <span className={`ml-2 ${badge}`}>titular</span>}
              </td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(p)}>
                  Editar
                </button>
                {!p.isTitular && (
                  <form action={arquivarPessoa} className="ml-2 inline">
                    <input type="hidden" name="id" value={p.id} />
                    <button className={btnGhost}>Arquivar</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
          {pessoas.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={2}>
                Nenhuma pessoa cadastrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
