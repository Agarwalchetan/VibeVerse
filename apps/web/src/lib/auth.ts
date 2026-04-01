import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import type { NextAuthOptions } from "next-auth";
import type { OAuthConfig } from "next-auth/providers/oauth";

// Build providers array conditionally based on env flags
const providers: OAuthConfig<any>[] = [
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  }),
];

// Only add Discord if enabled via env
if (process.env.ENABLE_DISCORD_AUTH === "true") {
  providers.push(
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,

  providers,

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      // On initial sign-in user is present — store id in token
      if (user) {
        token.userId = user.id;
      }
      return token;
    },

    async session({ session, token }) {
      if (token.userId && session.user) {
        session.user.id = token.userId as string;
      }
      return session;
    },

    async signIn({ user }) {
      // Auto-create Profile row on first sign-in.
      // Only fields that exist in the Prisma Profile model are set here.
      // (Profile has: userId, username — no displayName/avatarUrl columns)
      if (user.id) {
        try {
          const existing = await prisma.profile.findUnique({
            where: { userId: user.id },
          });
          if (!existing) {
            // Build a URL-safe username from the OAuth display name
            const baseUsername =
              user.name?.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20) ??
              `user_${user.id.slice(0, 6)}`;

            // Ensure username uniqueness by appending a short suffix
            const username = `${baseUsername}_${user.id.slice(-4)}`;

            await prisma.profile.create({
              data: {
                userId: user.id,
                username,
              },
            });
          }
        } catch (err) {
          // Log but don't block sign-in if profile creation fails
          console.error("[NextAuth] Failed to create profile:", err);
        }
      }
      return true;
    },
  },

  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },

  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === "development",
};

export default NextAuth(authOptions);
