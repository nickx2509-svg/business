import { AuthError } from "../auth/auth.errors";

export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };
export type ChatMsg = { role: "system" | "user" | "assistant" | "tool"; content: string | null; tool_calls?: ToolCall[]; tool_call_id?: string };
export type ToolSchema = { type: "function"; function: { name: string; description: string; parameters: Record<string, unknown> } };

/* The only file that knows how to talk to MeshAPI */
export async function complete(messages: ChatMsg[], tools: ToolSchema[]) {
  const base = process.env.MESH_API_BASE_URL, key = process.env.MESH_API_KEY, model = process.env.MESH_API_MODEL;
  if (!base || !key || !model) throw new AuthError(503, "AI_NOT_CONFIGURED", "The assistant is not set up yet. Ask your admin.");

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60_000);
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, tools, tool_choice: "auto", temperature: 0.2, max_tokens: 1400 }),
      signal: ctl.signal,
    });
    if (!res.ok) {
      console.error("[ai] provider error", res.status, (await res.text().catch(() => "")).slice(0, 300));
      throw new AuthError(502, "AI_FAILED", "The assistant could not answer right now. Please try again.");
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string | null; tool_calls?: ToolCall[] } }[] };
    const m = json.choices?.[0]?.message;
    if (!m) throw new AuthError(502, "AI_FAILED", "The assistant returned an empty answer. Please try again.");
    return { content: m.content ?? "", toolCalls: m.tool_calls ?? [] };
  } catch (e) {
    if (e instanceof AuthError) throw e;
    const timeout = e instanceof Error && e.name === "AbortError";
    throw new AuthError(504, "AI_TIMEOUT", timeout ? "The assistant took too long. Try a simpler question." : "Could not reach the assistant service.");
  } finally {
    clearTimeout(timer);
  }
}