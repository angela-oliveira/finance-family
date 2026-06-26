import { ConfigNav } from "@/components/ConfigNav";
import { PageContainer, PageHeader } from "@/components/PageHeader";

export default function ConfigLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageContainer>
      <PageHeader
        title="Configurações"
        description="Gerencie pessoas, categorias, contas e cartões da família."
      />
      <div className="mb-6">
        <ConfigNav />
      </div>
      <div className="rounded-xl border bg-card p-5 shadow-sm">{children}</div>
    </PageContainer>
  );
}
