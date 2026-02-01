// ===============================
// 🔐 NEXTAUTH CORE
// ===============================
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";

// ===============================
// 🗄️ DB & MODELS
// ===============================
import connectDB from "./lib/db";
import User from "./model/user.model";
import Membership from "./model/membership.model"; // 🔑 AUTHORITY SOURCE

// ===============================
// 🚀 NEXTAUTH CONFIG
// ===============================
export const { handlers, signIn, signOut, auth } = NextAuth({
  // ===============================
  // 🔐 AUTH PROVIDERS
  // ===============================
  providers: [
    // ===============================
    // EMAIL + PASSWORD LOGIN
    // ===============================
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // 🔑 AUTHORIZE = VERIFY IDENTITY ONLY
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter email and password");
        }

        await connectDB(); // connect DB before querying

        const email = credentials.email.toLowerCase().trim();
        const password = credentials.password as string;

        // 🔍 Find user
        const user = await User.findOne({ email }).select("+password");
        if (!user) {
          throw new Error("Invalid email or password");
        }

        // 🚫 Disabled account check
        if (user.status === "DISABLED") {
          throw new Error("Your account is disabled");
        }

        // 🔐 Password check
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        // ✅ RETURN IDENTITY ONLY
        // ❌ NO ROLE
        // ❌ NO COMPANY
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          status: user.status,
        };
      },
    }),

    // ===============================
    // GOOGLE LOGIN
    // ===============================
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  // ===============================
  // 🔑 SESSION STRATEGY
  // ===============================
  session: {
    strategy: "jwt", // JWT-based sessions
  },

  // ===============================
  // 🧠 CALLBACKS
  // ===============================
  callbacks: {
    // ===============================
    // GOOGLE SIGN-IN HANDLER
    // ===============================
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        const email = user.email?.toLowerCase().trim();
        if (!email) return false;

        // 🔍 Find existing user
        let dbUser = await User.findOne({ email });

        // 🆕 Create user if first time
        if (!dbUser) {
          dbUser = await User.create({
            name: user.name,
            email,
            image: user.image,
            status: "ACTIVE",
          });
        }

        // 🚫 Block disabled accounts
        if (dbUser.status === "DISABLED") {
          return false;
        }

        // ✅ Attach IDENTITY ONLY
        user.id = dbUser._id.toString();
        user.email = dbUser.email;
        user.name = dbUser.name;
        user.status = dbUser.status;
      }

      return true;
    },

    // ===============================
    // 🧠 JWT CALLBACK (MOST IMPORTANT)
    // ===============================
    async jwt({ token, user, trigger, session }) {
      // ===============================
      // 1️⃣ INITIAL LOGIN (JWT RE-HYDRATION)
      // ===============================
      if (user) {
        // ✅ Identity (always safe)
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.status = user.status;

        // 🔑 VERY IMPORTANT:
        // JWT is recreated on every login
        // So we must reload company + role from DB
        await connectDB();

        // 🔍 Find ACTIVE membership
        const membership = await Membership.findOne({
          userId: user.id,
          status: "ACTIVE",
        }).sort({ createdAt: 1 }); // first company for now

        if (membership) {
          // ✅ Restore context
          token.companyId = membership.companyId.toString();
          token.role = membership.role;
        } else {
          // 👤 User exists but no company yet
          token.companyId = null;
          token.role = null;
        }
      }

      // ===============================
      // 2️⃣ CONTEXT UPDATE (ONBOARDING / INVITE)
      // ===============================
      if (trigger === "update") {
        // 🔁 Frontend explicitly sets active company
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
        // 👤 Identity
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.status = token.status as "ACTIVE" | "DISABLED";

        // 🏢 Active company context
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

  // ===============================
  // 📄 CUSTOM PAGES
  // ===============================
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  // ===============================
  // 🔐 SECRET
  // ===============================
  secret: process.env.AUTH_SECRET,
});
