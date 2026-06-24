import { CategoriasManager } from "@/components/CategoriasManager";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const { db } = await getScope();
  const categorias = await db.categoria.findMany({
    where: { ativo: true },
    orderBy: [{ tipo: "asc" }, { nome: "asc" }],
    select: { id: true, nome: true, tipo: true },
  });

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Categorias</h2>
      <CategoriasManager categorias={categorias} />
    </section>
  );
}
