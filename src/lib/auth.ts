import { compare } from "bcryptjs";
import { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";
import { consumeRateLimit, getClientIpFromHeaders } from "@/lib/security";
import { getUserAccountByEmail } from "@/lib/user-account-store";

const credentialsSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(72),
});

if (
  process.env.NODE_ENV === "production" &&
  (!process.env.NEXTAUTH_SECRET ||
    process.env.NEXTAUTH_SECRET.length < 32 ||
    process.env.NEXTAUTH_SECRET.includes("replace-this"))
) {
  throw new Error(
    "NEXTAUTH_SECRET must be a strong, non-placeholder secret in production.",
  );
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/login",
  },
  useSecureCookies: process.env.NODE_ENV === "production",
  providers: [
    CredentialsProvider({
      name: "Email and Password",
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      async authorize(rawCredentials, rawRequest) {
        const attemptedEmail = String(rawCredentials?.email ?? "")
          .trim()
          .toLowerCase();
        const clientIp = getClientIpFromHeaders(rawRequest?.headers);
        const loginRateLimit = consumeRateLimit(
          `auth:login:${clientIp}:${attemptedEmail || "unknown"}`,
          {
            limit: 5,
            windowMs: 10 * 60 * 1000,
          },
        );

        // This process-local throttle is defense in depth. A shared platform
        // limiter remains necessary before operating at serverless scale.
        if (!loginRateLimit.allowed) {
          return null;
        }

        // We validate credentials up front so the auth flow fails predictably
        // instead of depending on downstream null checks.
        const parsedCredentials = credentialsSchema.safeParse(rawCredentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const user = await getUserAccountByEmail(parsedCredentials.data.email);

        if (!user?.passwordHash) {
          return null;
        }

        const isValidPassword = await compare(
          parsedCredentials.data.password,
          user.passwordHash,
        );

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    // JWTs carry the account's revocation counter, not its password hash.
    // Protected server reads compare it with the current database value.
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = user.sessionVersion;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.sessionVersion = token.sessionVersion;
      }

      return session;
    },
  },
};
