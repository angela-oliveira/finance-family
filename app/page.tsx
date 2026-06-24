import Link from "next/link";

import { logout } from "@/lib/actions/auth";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/session";

// Página autenticada: lê a sessão/banco a cada requisição.
export const dynamic = "force-dynamic";

export default async function Home() {
  const ctx = await getCtx();
  const [familia, usuario] = await Promise.all([
    db.familia.findUnique({ where: { id: ctx.familiaId } }),
    db.usuario.findUnique({ where: { id: ctx.usuarioId } }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <p className="text-sm text-muted-foreground">{familia?.nome}</p>
          <h1 className="text-xl font-bold">Olá, {usuario?.nome}</h1>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Sair
          </button>
        </form>
      </header>

      <section className="flex flex-col gap-4">
        <Link
          href="/config"
          className="w-fit rounded-md border px-4 py-2 text-sm hover:bg-accent"
        >
          Configurações (pessoas, categorias, contas, cartões) →
        </Link>
        <p className="text-sm text-muted-foreground">
          Fase 1 completa. Na Fase 2 entram os lançamentos.
        </p>
      </section>
    </main>
  );
}
