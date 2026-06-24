import { z } from "zod";

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

export const pessoaSchema = z.object({
  id: optionalId,
  nome: z.string().trim().min(1, "Informe o nome"),
});

export const categoriaSchema = z.object({
  id: optionalId,
  nome: z.string().trim().min(1, "Informe o nome"),
  tipo: z.enum(["ENTRADA", "SAIDA", "AMBOS"]),
});

export const contaSchema = z.object({
  id: optionalId,
  nome: z.string().trim().min(1, "Informe o nome"),
  tipo: z.enum(["CORRENTE", "POUPANCA", "CAIXINHA", "DINHEIRO"]),
  saldoInicial: z.string(), // reais; convertido para centavos na action
});

export const cartaoSchema = z.object({
  id: optionalId,
  nome: z.string().trim().min(1, "Informe o nome"),
  diaFechamento: z.coerce.number().int().min(1).max(28),
  diaVencimento: z.coerce.number().int().min(1).max(28),
  titularPessoaId: optionalId,
  contaPagamentoId: optionalId,
});
