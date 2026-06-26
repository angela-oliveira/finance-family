import { PessoasManager } from "@/components/PessoasManager";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PessoasPage() {
  const { db } = await getScope();
  const pessoas = await db.pessoa.findMany({
    where: { ativo: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, isTitular: true },
  });

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Pessoas</h2>
      <PessoasManager pessoas={pessoas} />
    </section>
  );
}
