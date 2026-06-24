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

      <section className="flex flex-col gap-3">
        <Link
          href="/lancamentos"
          className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Lançamentos do mês →
        </Link>
        <Link
          href="/dividas"
          className="w-fit rounded-md border px-4 py-2 text-sm hover:bg-accent"
        >
          Quem te deve (acertos) →
        </Link>
        <Link
          href="/faturas"
          className="w-fit rounded-md border px-4 py-2 text-sm hover:bg-accent"
        >
          Faturas dos cartões →
        </Link>
        <Link
          href="/recorrencias"
          className="w-fit rounded-md border px-4 py-2 text-sm hover:bg-accent"
        >
          Recorrências e parcelamentos →
        </Link>
        <Link
          href="/config"
          className="w-fit rounded-md border px-4 py-2 text-sm hover:bg-accent"
        >
          Configurações (pessoas, categorias, contas, cartões) →
        </Link>
      </section>
    </main>
  );
}
