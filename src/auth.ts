import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import connectDB from "./lib/db";
import User from "./model/user.model";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    // 🔹 Email + Password Login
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

        // 🔴 Normalize email (important)
        const email = credentials.email;
        const password = credentials.password as string;

        const user = await User.findOne({ email }).select("+password");
        if (!user) return null;

        if (user.status !== "ACTIVE") return null;

        const isPassword = await bcrypt.compare(password, user.password);
        if (!isPassword) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          companyId: user.companyId ? user.companyId.toString() : null,
          status: user.status,
        };
      },
    }),

    // 🔹 Google Login
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        const email = user.email;
        if (!email) return false;

        const existedUser = await User.findOne({ email });

        if (!existedUser) {
          // 🟢 Create ONLY USER (NO COMPANY HERE)
          const newUser = await User.create({
            name: user.name,
            email,
            role: "ADMIN",
            status: "ACTIVE",
            // ❌ NO companyId
          });

          // Attach fields for JWT
          user.id = newUser._id.toString();
          user.role = newUser.role;
          user.companyId = null; // 🔴 Important
          user.status = newUser.status;
        } else {
          user.id = existedUser._id.toString();
          user.role = existedUser.role;
          user.companyId = existedUser.companyId
            ? existedUser.companyId.toString()
            : null;
          user.status = existedUser.status;
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.companyId = user.companyId;
        token.status = user.status;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.companyId = token.companyId; // can be null
        session.user.status = token.status;
        session.user.email = token.email;
        session.user.name = token.name;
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
