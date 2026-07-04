import NextAuth, { DefaultSession, User as DefaultUser } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"]
  }

  interface User {
    role?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        const user = await prisma.user.findUnique({ 
          where: { email: credentials.email as string } 
        });
        
        if (!user || !user.passwordHash) return null;
        
        const isMatch = await bcrypt.compare(
          credentials.password as string, 
          user.passwordHash
        );
        
        if (!isMatch) return null;
        
        return { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          image: user.avatar
        };
      }
    })
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = user.role;
      }
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name;
        if (session.image) token.picture = session.image;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.sub as string;
        session.user.image = token.picture as string | null | undefined;
      }
      return session;
    }
  },
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/login",
  }
});
