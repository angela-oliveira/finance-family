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

      <section className="text-muted-foreground">
        <p>
          Fase 1 — autenticação no ar e isolamento por família funcionando.
        </p>
        <p className="mt-2 text-sm">
          Próximas tarefas: telas de cadastro (pessoas, categorias, contas,
          cartões) e, na Fase 2, os lançamentos.
        </p>
      </section>
    </main>
  );
}
