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

        const email = credentials.email.toLowerCase().trim();
        const password = credentials.password as string;

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
          throw new Error("Invalid email or password");
        }

        // 🟢 IMPORTANT: Block INVITED & DISABLED users
        if (user.status === "INVITED") {
          throw new Error("Please accept your invitation first");
        }

        if (user.status === "DISABLED") {
          throw new Error("Your account is disabled");
        }

        const isPassword = await bcrypt.compare(password, user.password);
        if (!isPassword) {
          throw new Error("Invalid email or password");
        }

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

        const email = user.email?.toLowerCase().trim();
        if (!email) return false;

        const existedUser = await User.findOne({ email });

        // 🟢 CASE 1: User was INVITED earlier and now logs in with Google
        if (existedUser && existedUser.status === "INVITED") {
          // Allow Google login to ACTIVATE invited user
          existedUser.status = "ACTIVE";
          existedUser.inviteToken = null;
          existedUser.invitedAt = null;
          existedUser.name = user.name || existedUser.name;
          existedUser.image = user.image || existedUser.image;

          await existedUser.save();

          user.id = existedUser._id.toString();
          user.role = existedUser.role;
          user.companyId = existedUser.companyId
            ? existedUser.companyId.toString()
            : null;
          user.status = existedUser.status;

          return true;
        }

        // 🟢 CASE 2: First time Google user (no record exists)
        if (!existedUser) {
          const newUser = await User.create({
            name: user.name,
            email,
            role: "ADMIN", // first user becomes ADMIN
            status: "ACTIVE",
            image: user.image,
            // ❌ NO companyId here (onboarding will handle)
          });

          user.id = newUser._id.toString();
          user.role = newUser.role;
          user.companyId = null;
          user.status = newUser.status;

          return true;
        }

        // 🟢 CASE 3: Normal existing ACTIVE user
        if (existedUser.status === "DISABLED") {
          return false;
        }

        user.id = existedUser._id.toString();
        user.role = existedUser.role;
        user.companyId = existedUser.companyId
          ? existedUser.companyId.toString()
          : null;
        user.status = existedUser.status;
      }

      return true;
    },

    async jwt({ token, user, trigger, session }) {
      if (trigger === "update") {
        token.companyId = session.companyId;
      }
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
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "MANAGER" | "EMPLOYEE";
        session.user.companyId = token.companyId as string | null;
        session.user.status = token.status as "ACTIVE" | "INVITED" | "DISABLED";
        session.user.email = token.email as string;
        session.user.name = token.name as string;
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
