// types/next-auth.d.ts
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string;
      email?: string | null;
      role: "ADMIN" | "MANAGER" | "EMPLOYEE";
      companyId: string | null;
      status: "ACTIVE" | "INVITED" | "DISABLED";
    } & DefaultSession["user"];
  }
  interface User {
    id: string;
    role: "ADMIN" | "MANAGER" | "EMPLOYEE";
    companyId: string | null;
    status: "ACTIVE" | "INVITED" | "DISABLED";
    email?: string | null;
    name?: string;
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "ADMIN" | "MANAGER" | "EMPLOYEE";
    companyId: string | null;
    status: "ACTIVE" | "INVITED" | "DISABLED";
    email?: string | null;
    name?: string;
  }
}
export {};
