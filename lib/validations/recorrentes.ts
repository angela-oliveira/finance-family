import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

const comp = z.string().regex(/^\d{4}-\d{2}$/, "Mês inválido");

export const recorrenciaSchema = z.object({
  descricao: z.string().trim().min(1, "Informe a descrição"),
  valor: z.string(),
  direcao: z.enum(["ENTRADA", "SAIDA"]),
  inicio: comp,
  fim: z
    .string()
    .optional()
    .transform((v) => (v && /^\d{4}-\d{2}$/.test(v) ? v : undefined)),
  pessoaId: z.string().min(1, "Informe a pessoa"),
  categoriaId: optionalId,
  contaId: optionalId,
  cartaoId: optionalId,
});

export const parcelamentoSchema = z.object({
  descricao: z.string().trim().min(1, "Informe a descrição"),
  valorTotal: z.string(),
  numParcelas: z.coerce.number().int().min(2, "Mínimo 2 parcelas").max(120),
  primeiraComp: comp,
  direcao: z.enum(["ENTRADA", "SAIDA"]).default("SAIDA"),
  pessoaId: z.string().min(1, "Informe a pessoa"),
  categoriaId: optionalId,
  contaId: optionalId,
  cartaoId: optionalId,
});
