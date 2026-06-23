export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold">Finanças da Família</h1>
      <p className="text-muted-foreground">
        Fase 1 — fundação no ar. Cadastros (pessoas, categorias, contas,
        cartões) e o painel chegam nas próximas tarefas.
      </p>
      <p className="text-sm text-muted-foreground">
        Próximo passo: configurar o Auth.js (tarefa 3).
      </p>
    </main>
  );
}
