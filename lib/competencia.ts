// Competência = mês de referência no formato "YYYY-MM".

export function currentComp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function isValidComp(comp: string): boolean {
  return /^\d{4}-\d{2}$/.test(comp);
}

/** Desloca a competência em `delta` meses (pode ser negativo). */
export function shiftComp(comp: string, delta: number): string {
  const [y, m] = comp.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026-06" -> "junho de 2026" */
export function compLabel(comp: string): string {
  const [y, m] = comp.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}
