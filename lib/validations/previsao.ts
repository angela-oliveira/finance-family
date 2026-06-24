import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

export const previsaoSchema = z.object({
  id: optionalId,
  descricao: z.string().trim().min(1, "Informe a descrição"),
  valor: z.string(),
  direcao: z.enum(["ENTRADA", "SAIDA"]),
  competencia: z.string().regex(/^\d{4}-\d{2}$/, "Mês inválido"),
  pessoaId: z.string().min(1, "Informe a pessoa"),
  categoriaId: optionalId,
});
