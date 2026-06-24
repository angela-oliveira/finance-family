"use client";

import { useActionState, useEffect, useState } from "react";

import {
  arquivarCategoria,
  salvarCategoria,
  type SaveState,
} from "@/lib/actions/cadastros";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Tipo = "ENTRADA" | "SAIDA" | "AMBOS";
type Categoria = { id: string; nome: string; tipo: Tipo };

const tipoLabel: Record<Tipo, string> = {
  ENTRADA: "Entrada",
  SAIDA: "Saída",
  AMBOS: "Ambos",
};

export function CategoriasManager({
  categorias,
}: {
  categorias: Categoria[];
}) {
  const [editing, setEditing] = useState<Categoria | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarCategoria,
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
            defaultValue={editing?.tipo ?? "SAIDA"}
            className={inputCls}
          >
            <option value="SAIDA">Saída</option>
            <option value="ENTRADA">Entrada</option>
            <option value="AMBOS">Ambos</option>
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

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-medium">Nome</th>
            <th className="py-2 font-medium">Tipo</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {categorias.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.nome}</td>
              <td className="py-2 text-muted-foreground">{tipoLabel[c.tipo]}</td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(c)}>
                  Editar
                </button>
                <form action={arquivarCategoria} className="ml-2 inline">
                  <input type="hidden" name="id" value={c.id} />
                  <button className={btnGhost}>Arquivar</button>
                </form>
              </td>
            </tr>
          ))}
          {categorias.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={3}>
                Nenhuma categoria cadastrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
