import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Usa SOMENTE a config Edge-safe (sem Prisma/bcrypt).
export default NextAuth(authConfig).auth;

export const config = {
  // Protege tudo, exceto rotas de API, assets do Next e o favicon.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
