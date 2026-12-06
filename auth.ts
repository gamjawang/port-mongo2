import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verifyUserCredentials } from "@/lib/user";
import type { UserRole } from "@/models/User";

interface AuthJwtToken {
  id?: string;
  role?: UserRole;
  [key: string]: unknown;
}

declare module "next-auth" {
  interface User {
    id?: string;
    role?: UserRole;
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: UserRole;
    };
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "이메일", type: "email" },
        password: { label: "비밀번호", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          return null;
        }

        const verified = await verifyUserCredentials(email, password);
        if (!verified) {
          return null;
        }

        return {
          id: verified.id,
          name: verified.name,
          email: verified.email,
          role: verified.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      const jwtToken = token as AuthJwtToken;
      if (user) {
        jwtToken.id = user.id;
        jwtToken.role = user.role ?? "user";
      }
      return jwtToken as typeof token;
    },
    async session({ session, token }) {
      const jwtToken = token as AuthJwtToken;
      if (session.user) {
        session.user.id = (jwtToken.id as string) ?? "";
        session.user.role = (jwtToken.role as UserRole) ?? "user";
      }
      return session;
    },
  },
});