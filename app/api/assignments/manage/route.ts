import { env } from "cloudflare:workers";
import { getUser } from "@/app/auth";
import { assignmentEntry } from "@/lib/assignment-workspace";
import { NextResponse } from "next/server";
import { z } from "zod";

const entry = assignmentEntry.extend({ id: z.string().min(1).max(100) });
const mutation = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), item: entry }),
  z.object({ action: z.literal("update"), item: entry }),
  z.object({ action: z.literal("import"), item: entry }),
  z.object({ action: z.literal("delete"), id: z.string().min(1).max(100) }),
]);
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  const user = await getUser();
  if (!user) return reply({ error: "Sign in required." }, 401);
  try {
    const rows = await env.DB.prepare("SELECT payload FROM student_assignments WHERE user_id = ? ORDER BY updated_at DESC").bind(user.userId).all<{payload: string}>();
    return reply({ items: rows.results.map(row => entry.parse(JSON.parse(row.payload))) });
  } catch { return reply({ error: "Could not load assignments. Check the database migration." }, 500); }
}
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return reply({ error: "Sign in required." }, 401);
  if (request.headers.get("origin") !== new URL(request.url).origin || !request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Invalid request origin or format." }, 403);
  try {
    const raw = await request.text();
    if (raw.length > 500000) return reply({ error: "Assignment is too large." }, 413);
    const parsed = mutation.safeParse(JSON.parse(raw));
    if (!parsed.success) return reply({ error: "Invalid assignment." }, 400);
    const data = parsed.data;
    if (data.action === "delete") {
      await env.DB.prepare("DELETE FROM student_assignments WHERE user_id = ? AND id = ?").bind(user.userId, data.id).run();
    } else if (data.action === "update") {
      const result = await env.DB.prepare("UPDATE student_assignments SET payload = ?, updated_at = ? WHERE user_id = ? AND id = ?").bind(JSON.stringify(data.item), new Date().toISOString(), user.userId, data.item.id).run();
      if (!result.meta.changes) return reply({ error: "Assignment no longer exists. Reload the page." }, 404);
    } else {
      const result = await env.DB.prepare("INSERT INTO student_assignments (user_id,id,payload,updated_at) VALUES (?,?,?,?) ON CONFLICT(user_id,id) DO NOTHING").bind(user.userId,data.item.id,JSON.stringify(data.item),new Date().toISOString()).run();
      if (!result.meta.changes && data.action === "create") return reply({ error: "Assignment already exists." }, 409);
    }
    return reply({ ok: true });
  } catch { return reply({ error: "Could not save assignment. Please retry." }, 500); }
}
