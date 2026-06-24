"use client";

import { useActionState, useEffect, useState } from "react";

import {
  arquivarCartao,
  salvarCartao,
  type SaveState,
} from "@/lib/actions/cadastros";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };
type Cartao = {
  id: string;
  nome: string;
  diaFechamento: number;
  diaVencimento: number;
  titularPessoaId: string | null;
  contaPagamentoId: string | null;
};

export function CartoesManager({
  cartoes,
  pessoas,
  contas,
}: {
  cartoes: Cartao[];
  pessoas: Ref[];
  contas: Ref[];
}) {
  const [editing, setEditing] = useState<Cartao | null>(null);
  const [state, action, pending] = useActionState<SaveState, FormData>(
    salvarCartao,
    {},
  );

  useEffect(() => {
    if (state.ok) setEditing(null);
  }, [state]);

  const nome = (list: Ref[], id: string | null) =>
    list.find((x) => x.id === id)?.nome ?? "—";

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
        <label className="flex w-24 flex-col gap-1 text-sm">
          Fechamento
          <input
            name="diaFechamento"
            type="number"
            min={1}
            max={28}
            defaultValue={editing?.diaFechamento ?? 1}
            required
            className={inputCls}
          />
        </label>
        <label className="flex w-24 flex-col gap-1 text-sm">
          Vencimento
          <input
            name="diaVencimento"
            type="number"
            min={1}
            max={28}
            defaultValue={editing?.diaVencimento ?? 10}
            required
            className={inputCls}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Titular
          <select
            name="titularPessoaId"
            defaultValue={editing?.titularPessoaId ?? ""}
            className={inputCls}
          >
            <option value="">—</option>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Paga pela conta
          <select
            name="contaPagamentoId"
            defaultValue={editing?.contaPagamentoId ?? ""}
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
            <th className="py-2 font-medium">Fecha/Vence</th>
            <th className="py-2 font-medium">Titular</th>
            <th className="py-2 font-medium">Conta</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {cartoes.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.nome}</td>
              <td className="py-2 text-muted-foreground">
                dia {c.diaFechamento} / {c.diaVencimento}
              </td>
              <td className="py-2 text-muted-foreground">
                {nome(pessoas, c.titularPessoaId)}
              </td>
              <td className="py-2 text-muted-foreground">
                {nome(contas, c.contaPagamentoId)}
              </td>
              <td className="py-2 text-right">
                <button className={btnGhost} onClick={() => setEditing(c)}>
                  Editar
                </button>
                <form action={arquivarCartao} className="ml-2 inline">
                  <input type="hidden" name="id" value={c.id} />
                  <button className={btnGhost}>Arquivar</button>
                </form>
              </td>
            </tr>
          ))}
          {cartoes.length === 0 && (
            <tr>
              <td className="py-3 text-muted-foreground" colSpan={5}>
                Nenhum cartão cadastrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
