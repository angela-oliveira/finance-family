import { z } from "zod";

export const acertoSchema = z.object({
  dePessoaId: z.string().min(1, "Informe a pessoa"),
  valor: z.string(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  observacao: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : undefined)),
});
