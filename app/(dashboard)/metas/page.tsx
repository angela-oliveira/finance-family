import { MetasManager } from "@/components/MetasManager";
import { PageContainer, PageHeader } from "@/components/PageHeader";
import { getScope } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MetasPage() {
  const { db } = await getScope();
  const [metas, contas] = await Promise.all([
    db.meta.findMany({
      where: { ativo: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        nome: true,
        valorAlvo: true,
        valorAtual: true,
        prazo: true,
        contaId: true,
      },
    }),
    db.conta.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);

  return (
    <PageContainer>
      <PageHeader
        title="Metas"
        description="Reserva de emergência, viagens. Atualize o valor guardado conforme sua caixinha cresce."
      />
      <MetasManager metas={metas} contas={contas} />
    </PageContainer>
  );
}
