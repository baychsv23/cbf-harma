import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { database } from "./prisma";
import { translations } from "./translation";
import { timeToken } from "./constant";
import { BooleanState } from "@/generated/prisma/enums";

const SESSION_RECHECK_MS = 5 * 60 * 1000; // Re-verify active status & permissions every 5 min

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        userName: { label: "userName", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.userName || !credentials?.password) {
          throw new Error(translations.invalidLogin);
        }

        const user = await database.user.findUnique({
          where: { userName: credentials.userName },
        });

        if (!user) {
          throw new Error(translations.invalidLogin);
        }
        if (user.isActive !== BooleanState.TRUE) {
          throw new Error(translations.inactive);
        }
        const isValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isValid) {
          throw new Error(translations.invalidLogin);
        }
        return {
          id: user.id,
          userName: user.userName,
          role: user.role,
          fullName: user.fullName,
          permissions: user.permissions,
        } as any;
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: timeToken,
  },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.userName = user.userName;
        token.role = user.role;
        token.permissions = user.permissions;
        token.fullName = user.fullName;
        token.checkedAt = Date.now();
        return token;
      }

      // Periodically sync user active state, role, and permissions from DB
      const lastChecked = typeof token.checkedAt === "number" ? token.checkedAt : 0;
      if (token.id && Date.now() - lastChecked > SESSION_RECHECK_MS) {
        const dbUser = await database.user.findUnique({
          where: { id: token.id },
          select: {
            isActive: true,
            role: true,
            permissions: true,
            fullName: true,
            userName: true,
          },
        });

        if (!dbUser || dbUser.isActive !== BooleanState.TRUE) {
          return { revoked: true };
        }

        token.role = dbUser.role;
        token.permissions = dbUser.permissions;
        token.fullName = dbUser.fullName;
        token.userName = dbUser.userName;
        token.checkedAt = Date.now();
      }

      return token;
    },
    async session({ session, token }: any) {
      if (!token || token.revoked || !token.id) {
        return null as any;
      }
      session.user.id = token.id;
      session.user.userName = token.userName;
      session.user.role = token.role;
      session.user.permissions = token.permissions;
      session.user.fullName = token.fullName;
      return session;
    },
  },
};
