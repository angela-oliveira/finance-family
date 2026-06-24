import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

export const ativoSchema = z.object({
  id: optionalId,
  ticker: z.string().trim().min(1, "Informe o ativo"),
  valorInvestido: z.string(),
});

export const proventoSchema = z.object({
  id: optionalId,
  ticker: z.string().trim().min(1, "Informe o ativo"),
  valor: z.string(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
});
