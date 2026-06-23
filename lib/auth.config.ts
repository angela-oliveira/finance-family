import type { NextAuthConfig } from "next-auth";

/**
 * Config compartilhada e **Edge-safe**: nada de Prisma ou bcrypt aqui.
 * É esta que o middleware importa. O provider Credentials (que usa
 * Prisma + bcrypt, só rodam em Node) vive em `lib/auth.ts`.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [], // preenchido em lib/auth.ts
  callbacks: {
    // Controla acesso às rotas (executa no middleware).
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAuthPage =
        nextUrl.pathname === "/login" || nextUrl.pathname === "/signup";

      if (isAuthPage) {
        if (isLoggedIn) return Response.redirect(new URL("/", nextUrl));
        return true; // visitante pode ver login/signup
      }
      return isLoggedIn; // todo o resto exige login
    },
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
