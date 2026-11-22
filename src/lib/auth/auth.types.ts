export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Platform = "web" | "mobile";
export type ClientInfo = { platform: Platform; deviceName: string; ip: string; ua: string };
export type Identity = {
  userId: string; sid: string; name: string; email: string; status: string;
  companyId: string | null; role: Role | null;
};
export type Workspace = { companyId: string; slug: string; name: string; role: Role };
export type Issued = { access: string; refresh: string; sid: string };