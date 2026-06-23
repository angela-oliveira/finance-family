import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "A senha precisa de ao menos 6 caracteres"),
});

export const signupSchema = loginSchema.extend({
  nome: z.string().min(2, "Informe seu nome"),
  nomeFamilia: z.string().min(2, "Dê um nome para a família"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
