// Money em centavos (Int), moeda fixa BRL. Sem float no domínio.

/** "1.234,56" | "1234,56" | "1234" -> centavos (123456). Retorna null se inválido. */
export function parseReaisToCents(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/r\$/i, "")
    .replace(/\s/g, "")
    .replace(/\./g, "") // remove separador de milhar
    .replace(",", "."); // vírgula decimal -> ponto
  if (cleaned === "") return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

/** centavos -> "R$ 1.234,56" */
export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
