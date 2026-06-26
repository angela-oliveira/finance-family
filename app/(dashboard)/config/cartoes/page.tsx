import { CartoesManager } from "@/components/CartoesManager";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CartoesPage() {
  const { db } = await getScope();
  const [cartoes, pessoas, contas] = await Promise.all([
    db.cartao.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: {
        id: true,
        nome: true,
        diaFechamento: true,
        diaVencimento: true,
        titularPessoaId: true,
        contaPagamentoId: true,
      },
    }),
    db.pessoa.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
    db.conta.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Cartões</h2>
      <CartoesManager cartoes={cartoes} pessoas={pessoas} contas={contas} />
    </section>
  );
}
