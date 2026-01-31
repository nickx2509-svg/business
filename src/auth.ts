import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";

import connectDB from "./lib/db";
import User from "./model/user.model";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    // ===============================
    // 🔐 EMAIL + PASSWORD LOGIN
    // ===============================
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter email and password");
        }

        await connectDB();

        const email = credentials.email.toLowerCase().trim();
        const password = credentials.password as string;

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
          throw new Error("Invalid email or password");
        }

        if (user.status === "DISABLED") {
          throw new Error("Your account is disabled");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        // ✅ IDENTITY ONLY (NO ROLE, NO COMPANY)
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          status: user.status,
        };
      },
    }),

    // ===============================
    // 🔐 GOOGLE LOGIN
    // ===============================
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    // ===============================
    // 🔑 GOOGLE SIGN-IN HANDLER
    // ===============================
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        const email = user.email?.toLowerCase().trim();
        if (!email) return false;

        let dbUser = await User.findOne({ email });

        // 🟢 First-time Google user
        if (!dbUser) {
          dbUser = await User.create({
            name: user.name,
            email,
            image: user.image,
            status: "ACTIVE",
          });
        }

        if (dbUser.status === "DISABLED") {
          return false;
        }

        // ✅ Attach identity only
        user.id = dbUser._id.toString();
        user.email = dbUser.email;
        user.name = dbUser.name;
        user.status = dbUser.status;
      }

      return true;
    },

    // ===============================
    // 🧠 JWT CALLBACK
    // ===============================
    async jwt({ token, user, trigger, session }) {
      // Initial login
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.status = user.status;
      }

      // 🔁 Company context update (onboarding / invite accept)
      if (trigger === "update") {
        token.companyId = session.companyId ?? null;
        token.role = session.role ?? null;
      }

      return token;
    },

    // ===============================
    // 🧩 SESSION CALLBACK
    // ===============================
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.status = token.status as "ACTIVE" | "DISABLED";

        // 🔑 Active company context (can be null)
        session.user.companyId = token.companyId as string | null;
        session.user.role = token.role as
          | "ADMIN"
          | "MANAGER"
          | "EMPLOYEE"
          | null;
      }

      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  secret: process.env.AUTH_SECRET,
});
