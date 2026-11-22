// Shared slug rules. Safe to import in both server and browser code.

export const SLUG_MIN = 3;
export const SLUG_MAX = 30;

// Names that would clash with your own pages
export const RESERVED = new Set([
  "api", "auth", "dashboard", "settings", "login", "register", "onboarding",
  "admin", "app", "www", "help", "support", "billing", "invite", "new",
  "_next", "static", "public", "assets", "argus", "team", "tasks",
  "projects", "messenger",
]);

export type SlugProblem =
  | "TOO_SHORT"
  | "TOO_LONG"
  | "BAD_CHARACTERS"
  | "BAD_HYPHENS"
  | "RESERVED";

export const SLUG_MESSAGES: Record<SlugProblem | "TAKEN", string> = {
  TOO_SHORT: `Use at least ${SLUG_MIN} characters.`,
  TOO_LONG: `Use at most ${SLUG_MAX} characters.`,
  BAD_CHARACTERS: "Use only lowercase letters, numbers and hyphens.",
  BAD_HYPHENS: "Don't start or end with a hyphen, and don't use two in a row.",
  RESERVED: "This name is reserved. Please choose another.",
  TAKEN: "This address is already taken.",
};

// Returns null when the slug is valid, or the first problem found.
export function validateSlug(slug: string): SlugProblem | null {
  if (slug.length < SLUG_MIN) return "TOO_SHORT";
  if (slug.length > SLUG_MAX) return "TOO_LONG";
  if (!/^[a-z0-9-]+$/.test(slug)) return "BAD_CHARACTERS";
  if (slug.startsWith("-") || slug.endsWith("-") || slug.includes("--")) return "BAD_HYPHENS";
  if (RESERVED.has(slug)) return "RESERVED";
  return null;
}

// "Sharma & Sons Pvt. Ltd." -> "sharma-sons-pvt-ltd"
// Returns "" if nothing usable is left (for example a Hindi-only name).
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents: é -> e
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/, "");
}