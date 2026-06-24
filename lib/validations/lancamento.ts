import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

export const lancamentoSchema = z.object({
  id: optionalId,
  descricao: z.string().trim().min(1, "Informe a descrição"),
  valor: z.string(), // reais; convertido para centavos na action
  direcao: z.enum(["ENTRADA", "SAIDA"]),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  pessoaId: z.string().min(1, "Informe a pessoa"),
  categoriaId: optionalId,
  contaId: optionalId,
  cartaoId: optionalId,
});
