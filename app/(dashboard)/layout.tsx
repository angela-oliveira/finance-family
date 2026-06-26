import { AppSidebar } from "@/components/AppSidebar";
import { getScope } from "@/lib/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { db, familiaId, usuarioId } = await getScope();

  const [familia, usuario] = await Promise.all([
    db.familia.findUnique({ where: { id: familiaId }, select: { nome: true } }),
    db.usuario.findUnique({ where: { id: usuarioId }, select: { nome: true } }),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        familiaNome={familia?.nome ?? "Família"}
        usuarioNome={usuario?.nome ?? "Usuário"}
      />
      <div className="lg:pl-64">
        <main className="min-h-screen p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
