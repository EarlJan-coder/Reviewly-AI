import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { getAuthCookies } from "@/lib/auth-cookies";
import { getOptionalGoogleProviderConfig } from "@/lib/env";
import { loginSchema } from "@/lib/validators";
import { upsertOAuthUser, verifyUserPassword } from "@/services/auth.service";

const googleConfig = getOptionalGoogleProviderConfig();

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET,
  cookies: getAuthCookies(),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsedCredentials = loginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        return verifyUserPassword(parsedCredentials.data.email, parsedCredentials.data.password);
      }
    }),
    ...(googleConfig
      ? [
          GoogleProvider({
            clientId: googleConfig.clientId,
            clientSecret: googleConfig.clientSecret
          })
        ]
      : [])
  ],
  callbacks: {
    async signIn({ account, user }) {
      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }

        const dbUser = await upsertOAuthUser({
          email: user.email,
          name: user.name,
          image: user.image
        });

        user.id = dbUser.id;
        user.role = dbUser.role;
        user.plan = dbUser.plan;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.plan = user.plan;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.plan = token.plan;
      }

      return session;
    }
  },
  pages: {
    signIn: "/login"
  }
};
