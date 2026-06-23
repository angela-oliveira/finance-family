"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signup, type FormState } from "@/lib/actions/auth";

const initial: FormState = {};

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, initial);

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-8">
      <div>
        <h1 className="text-2xl font-bold">Criar conta</h1>
        <p className="text-sm text-muted-foreground">
          Cria você, sua família e seu espaço isolado.
        </p>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Seu nome
          <input
            name="nome"
            required
            autoComplete="name"
            className="rounded-md border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Nome da família
          <input
            name="nomeFamilia"
            required
            placeholder="Ex.: Família da Angela"
            className="rounded-md border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          E-mail
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-md border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Senha
          <input
            name="senha"
            type="password"
            required
            autoComplete="new-password"
            className="rounded-md border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        {state.error && (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-3 py-2 font-medium text-primary-foreground disabled:opacity-60"
        >
          {pending ? "Criando..." : "Criar conta"}
        </button>
      </form>

      <p className="text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="underline">
          Entrar
        </Link>
      </p>
    </main>
  );
}
