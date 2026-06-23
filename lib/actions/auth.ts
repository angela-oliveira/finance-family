"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";

import { signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { loginSchema, signupSchema } from "@/lib/validations/auth";

export type FormState = { error?: string };

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/" });
  } catch (error) {
    // signIn lança um redirect em caso de sucesso — precisa propagar.
    if (error instanceof AuthError) {
      return { error: "E-mail ou senha incorretos." };
    }
    throw error;
  }
  return {};
}

export async function signup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { nome, email, senha, nomeFamilia } = parsed.data;

  const existente = await db.usuario.findUnique({ where: { email } });
  if (existente) {
    return { error: "Já existe uma conta com este e-mail." };
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  // Cria família + usuário + membership + pessoa titular numa transação.
  await db.$transaction(async (tx) => {
    const familia = await tx.familia.create({ data: { nome: nomeFamilia } });
    const usuario = await tx.usuario.create({
      data: { email, nome, senhaHash },
    });
    await tx.membership.create({
      data: { usuarioId: usuario.id, familiaId: familia.id, papel: "ADMIN" },
    });
    await tx.pessoa.create({
      data: {
        familiaId: familia.id,
        nome,
        isTitular: true,
        usuarioId: usuario.id,
      },
    });
  });

  try {
    await signIn("credentials", { email, senha, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Conta criada, mas o login automático falhou. Faça login." };
    }
    throw error;
  }
  return {};
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
