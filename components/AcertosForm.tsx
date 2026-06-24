"use client";

import { useActionState, useEffect, useState } from "react";

import { registrarAcerto, type SaveState } from "@/lib/actions/acerto";
import { btnPrimary, inputCls } from "@/components/ui";

type Ref = { id: string; nome: string };

export function AcertosForm({
  pessoas,
  defaultData,
}: {
  pessoas: Ref[];
  defaultData: string;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(
    registrarAcerto,
    {},
  );
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    if (state.ok) setResetKey((k) => k + 1);
  }, [state]);

  return (
    <form
      key={resetKey}
      action={action}
      className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
    >
      <label className="flex w-40 flex-col gap-1 text-sm">
        Quem te pagou
        <select name="dePessoaId" className={inputCls} defaultValue={pessoas[0]?.id}>
          {pessoas.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </label>
      <label className="flex w-28 flex-col gap-1 text-sm">
        Valor
        <input name="valor" inputMode="decimal" placeholder="0,00" required className={inputCls} />
      </label>
      <label className="flex w-36 flex-col gap-1 text-sm">
        Data
        <input name="data" type="date" defaultValue={defaultData} required className={inputCls} />
      </label>
      <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
        Observação
        <input name="observacao" className={inputCls} />
      </label>
      <button className={btnPrimary} disabled={pending}>
        Registrar acerto
      </button>
      {state.error && (
        <p className="w-full text-sm text-destructive">{state.error}</p>
      )}
    </form>
  );
}
