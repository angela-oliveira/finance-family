import Link from "next/link";

import { MetasManager } from "@/components/MetasManager";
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
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-xl font-bold">Metas</h1>
          <p className="text-sm text-muted-foreground">
            Reserva de emergência, viagens. Atualize o valor guardado conforme
            sua caixinha cresce.
          </p>
        </div>
        <Link href="/" className="text-sm underline">← Início</Link>
      </header>
      <MetasManager metas={metas} contas={contas} />
    </div>
  );
}
