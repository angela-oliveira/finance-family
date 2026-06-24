import type { Route } from "next";
import Link from "next/link";

const items: [string, Route][] = [
  ["Pessoas", "/config/pessoas"],
  ["Categorias", "/config/categorias"],
  ["Contas", "/config/contas"],
  ["Cartões", "/config/cartoes"],
];

export default function ConfigLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-xl font-bold">Configurações</h1>
        <Link href="/" className="text-sm underline">
          ← Início
        </Link>
      </header>
      <div className="flex flex-col gap-8 sm:flex-row">
        <nav className="flex shrink-0 flex-row flex-wrap gap-1 text-sm sm:w-40 sm:flex-col">
          {items.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded px-2 py-1.5 hover:bg-accent"
            >
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
