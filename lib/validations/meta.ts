import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

export const metaSchema = z.object({
  id: optionalId,
  nome: z.string().trim().min(1, "Informe o nome"),
  valorAlvo: z.string(),
  valorAtual: z.string().optional(),
  prazo: z
    .string()
    .optional()
    .transform((v) => (v && /^\d{4}-\d{2}$/.test(v) ? v : undefined)),
  contaId: optionalId,
});
