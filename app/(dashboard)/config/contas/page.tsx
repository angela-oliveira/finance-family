import { ContasManager } from "@/components/ContasManager";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ContasPage() {
  const { db } = await getScope();
  const contas = await db.conta.findMany({
    where: { ativo: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, tipo: true, saldoInicial: true },
  });

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Contas</h2>
      <ContasManager contas={contas} />
    </section>
  );
}
