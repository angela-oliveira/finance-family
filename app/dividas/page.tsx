import Link from "next/link";

import { AcertosForm } from "@/components/AcertosForm";
import { removerAcerto } from "@/lib/actions/acerto";
import { compLabel, currentComp, isValidComp, shiftComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { btnGhost } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DividasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();
  const { db } = await getScope();

  const pessoas = await db.pessoa.findMany({
    where: { ativo: true },
    select: { id: true, nome: true, isTitular: true },
  });
  const titular = pessoas.find((p) => p.isTitular);
  const naoTit = pessoas.filter((p) => !p.isTitular);
  const naoTitIds = naoTit.map((p) => p.id);
  const nomePessoa = (id: string) =>
    pessoas.find((p) => p.id === id)?.nome ?? "—";

  const [gastos, acertos, breakdown, categorias, historico] = await Promise.all([
    naoTitIds.length
      ? db.lancamento.groupBy({
          by: ["pessoaId"],
          where: { ativo: true, direcao: "SAIDA", pessoaId: { in: naoTitIds } },
          _sum: { valor: true },
        })
      : Promise.resolve([] as { pessoaId: string; _sum: { valor: number | null } }[]),
    titular
      ? db.acerto.groupBy({
          by: ["dePessoaId"],
          where: { ativo: true, paraPessoaId: titular.id },
          _sum: { valor: true },
        })
      : Promise.resolve([] as { dePessoaId: string; _sum: { valor: number | null } }[]),
    naoTitIds.length
      ? db.lancamento.groupBy({
          by: ["pessoaId", "categoriaId"],
          where: {
            ativo: true,
            direcao: "SAIDA",
            competencia: comp,
            pessoaId: { in: naoTitIds },
          },
          _sum: { valor: true },
        })
      : Promise.resolve(
          [] as { pessoaId: string; categoriaId: string | null; _sum: { valor: number | null } }[],
        ),
    db.categoria.findMany({ where: {}, select: { id: true, nome: true } }),
    db.acerto.findMany({
      where: { ativo: true },
      orderBy: { data: "desc" },
      take: 15,
      select: { id: true, dePessoaId: true, valor: true, data: true, observacao: true },
    }),
  ]);

  const gastoMap = new Map(gastos.map((g) => [g.pessoaId, g._sum.valor ?? 0]));
  const acertoMap = new Map(acertos.map((a) => [a.dePessoaId, a._sum.valor ?? 0]));
  const catNome = new Map(categorias.map((c) => [c.id, c.nome]));

  const saldos = naoTit.map((p) => {
    const gasto = gastoMap.get(p.id) ?? 0;
    const acertado = acertoMap.get(p.id) ?? 0;
    return { id: p.id, nome: p.nome, gasto, acertado, saldo: gasto - acertado };
  });

  const breakdownByPessoa = new Map<string, { cat: string; valor: number }[]>();
  for (const b of breakdown) {
    const arr = breakdownByPessoa.get(b.pessoaId) ?? [];
    arr.push({
      cat: b.categoriaId ? (catNome.get(b.categoriaId) ?? "—") : "Sem categoria",
      valor: b._sum.valor ?? 0,
    });
    breakdownByPessoa.set(b.pessoaId, arr);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-xl font-bold">Quem te deve</h1>
        <Link href="/" className="text-sm underline">← Início</Link>
      </header>

      {naoTit.length === 0 ? (
        <p className="text-muted-foreground">
          Cadastre outras pessoas (além de você) para acompanhar dívidas.
        </p>
      ) : (
        <>
          {/* Saldos (running) */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Saldo devedor (acumulado)</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {saldos.map((s) => (
                <div key={s.id} className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">{s.nome} te deve</p>
                  <p
                    className={`text-2xl font-bold tabular-nums ${
                      s.saldo > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {formatCents(s.saldo)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    gastou {formatCents(s.gasto)} · já pagou {formatCents(s.acertado)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Registrar acerto */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Registrar acerto</h2>
            <AcertosForm
              pessoas={naoTit.map((p) => ({ id: p.id, nome: p.nome }))}
              defaultData={new Date().toISOString().slice(0, 10)}
            />
            {historico.length > 0 && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 font-medium">Data</th>
                    <th className="py-2 font-medium">Pessoa</th>
                    <th className="py-2 font-medium">Observação</th>
                    <th className="py-2 text-right font-medium">Valor</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {historico.map((a) => (
                    <tr key={a.id} className="border-b">
                      <td className="py-2 text-muted-foreground">
                        {a.data.toISOString().slice(8, 10)}/{a.data.toISOString().slice(5, 7)}
                      </td>
                      <td className="py-2">{nomePessoa(a.dePessoaId)}</td>
                      <td className="py-2 text-muted-foreground">{a.observacao ?? "—"}</td>
                      <td className="py-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCents(a.valor)}
                      </td>
                      <td className="py-2 text-right">
                        <form action={removerAcerto} className="inline">
                          <input type="hidden" name="id" value={a.id} />
                          <button className={btnGhost}>Remover</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* Gastos por categoria no mês */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Gastos por categoria</h2>
              <div className="flex items-center gap-2 text-sm">
                <Link href={{ pathname: "/dividas", query: { mes: shiftComp(comp, -1) } }} className={btnGhost}>←</Link>
                <span className="capitalize">{compLabel(comp)}</span>
                <Link href={{ pathname: "/dividas", query: { mes: shiftComp(comp, 1) } }} className={btnGhost}>→</Link>
              </div>
            </div>
            {naoTit.map((p) => {
              const itens = breakdownByPessoa.get(p.id) ?? [];
              const total = itens.reduce((acc, i) => acc + i.valor, 0);
              return (
                <div key={p.id} className="rounded-lg border p-4">
                  <div className="mb-2 flex justify-between">
                    <span className="font-medium">{p.nome}</span>
                    <span className="tabular-nums">{formatCents(total)}</span>
                  </div>
                  {itens.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sem gastos no mês.</p>
                  ) : (
                    <ul className="text-sm">
                      {itens
                        .sort((a, b) => b.valor - a.valor)
                        .map((i) => (
                          <li key={i.cat} className="flex justify-between border-b py-1 last:border-0">
                            <span className="text-muted-foreground">{i.cat}</span>
                            <span className="tabular-nums">{formatCents(i.valor)}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
