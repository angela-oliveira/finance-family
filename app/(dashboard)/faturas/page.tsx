import { MonthNavigator } from "@/components/MonthNavigator";
import { PageContainer, PageHeader } from "@/components/PageHeader";
import { pagarFatura, reabrirFatura } from "@/lib/actions/fatura";
import { currentComp, isValidComp } from "@/lib/competencia";
import { formatCents } from "@/lib/money";
import { getScope } from "@/lib/session";
import { badge, btnGhost, btnPrimary } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function FaturasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const comp = mes && isValidComp(mes) ? mes : currentComp();
  const { db } = await getScope();

  const [cartoes, pessoas, lanc, faturas] = await Promise.all([
    db.cartao.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
    db.pessoa.findMany({ where: { ativo: true }, select: { id: true, nome: true } }),
    db.lancamento.findMany({
      where: { ativo: true, competencia: comp, direcao: "SAIDA", cartaoId: { not: null } },
      select: { cartaoId: true, pessoaId: true, valor: true },
    }),
    db.fatura.findMany({
      where: { competencia: comp },
      select: { cartaoId: true, status: true },
    }),
  ]);

  const nomePessoa = new Map(pessoas.map((p) => [p.id, p.nome]));
  const statusMap = new Map(faturas.map((f) => [f.cartaoId, f.status]));

  const porCartao = new Map<string, { total: number; porPessoa: Map<string, number> }>();
  for (const l of lanc) {
    if (!l.cartaoId) continue;
    const e = porCartao.get(l.cartaoId) ?? { total: 0, porPessoa: new Map() };
    e.total += l.valor;
    e.porPessoa.set(l.pessoaId, (e.porPessoa.get(l.pessoaId) ?? 0) + l.valor);
    porCartao.set(l.cartaoId, e);
  }

  return (
    <PageContainer className="flex flex-col gap-6">
      <PageHeader title="Faturas" description="Acompanhe e quite as faturas dos cartões.">
        <MonthNavigator comp={comp} pathname="/faturas" />
      </PageHeader>

      {cartoes.length === 0 && (
        <p className="text-muted-foreground">Nenhum cartão cadastrado.</p>
      )}

      {cartoes.map((c) => {
        const agg = porCartao.get(c.id);
        const total = agg?.total ?? 0;
        const status = statusMap.get(c.id) ?? "ABERTA";
        const paga = status === "PAGA";
        return (
          <div key={c.id} className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold">{c.nome}</span>
                <span className={`ml-2 ${badge}`}>{paga ? "paga" : "aberta"}</span>
              </div>
              <span className="text-xl font-bold tabular-nums">{formatCents(total)}</span>
            </div>

            {agg && agg.porPessoa.size > 0 ? (
              <ul className="text-sm">
                {[...agg.porPessoa.entries()]
                  .sort((a, b) => b[1] - a[1])
                  .map(([pid, v]) => (
                    <li key={pid} className="flex justify-between border-b py-1 last:border-0">
                      <span className="text-muted-foreground">{nomePessoa.get(pid) ?? "—"}</span>
                      <span className="tabular-nums">{formatCents(v)}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Sem compras neste mês.</p>
            )}

            <div>
              {paga ? (
                <form action={reabrirFatura} className="inline">
                  <input type="hidden" name="cartaoId" value={c.id} />
                  <input type="hidden" name="competencia" value={comp} />
                  <button className={btnGhost}>Reabrir</button>
                </form>
              ) : (
                <form action={pagarFatura} className="inline">
                  <input type="hidden" name="cartaoId" value={c.id} />
                  <input type="hidden" name="competencia" value={comp} />
                  <button className={btnPrimary} disabled={total === 0}>
                    Marcar fatura como paga
                  </button>
                </form>
              )}
            </div>
          </div>
        );
      })}

      <p className="text-xs text-muted-foreground">
        A fatura mostra o <strong>valor cheio</strong>. Pagá-la marca as compras
        do cartão no mês como pagas (no regime de caixa, é quando o dinheiro sai).
      </p>
    </PageContainer>
  );
}
