import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { studentAssignments } from "@/db/schema";
import { getUser } from "@/app/auth";
import { assignmentEntry } from "@/lib/assignment-workspace";
import { NextResponse } from "next/server";
import { z } from "zod";

const entry = assignmentEntry.extend({
  id: z.string().min(1).max(100),
});

const mutation = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), item: entry }),
  z.object({ action: z.literal("update"), item: entry }),
  z.object({ action: z.literal("import"), item: entry }),
  z.object({
    action: z.literal("delete"),
    id: z.string().min(1).max(100),
  }),
]);

const reply = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function GET() {
  const user = await getUser();

  if (!user) {
    return reply({ error: "Sign in required." }, 401);
  }

  try {
    const rows = await getDb()
      .select({ payload: studentAssignments.payload })
      .from(studentAssignments)
      .where(eq(studentAssignments.userId, user.userId))
      .orderBy(desc(studentAssignments.updatedAt));

    return reply({
      items: rows.map(row =>
        entry.parse(JSON.parse(row.payload))
      ),
    });
  } catch {
    return reply({
      error: "Could not load assignments."
    }, 500);
  }
}

export async function POST(request: Request) {
  const user = await getUser();

  if (!user) {
    return reply({ error: "Sign in required." }, 401);
  }

  if (
    request.headers.get("origin") !==
      new URL(request.url).origin ||
    !request.headers.get("content-type")
      ?.startsWith("application/json")
  ) {
    return reply({ error: "Invalid request." }, 403);
  }

  try {
    const raw = await request.text();

    if (raw.length > 500000) {
      return reply({ error: "Assignment is too large." }, 413);
    }

    const parsed = mutation.safeParse(JSON.parse(raw));

    if (!parsed.success) {
      return reply({ error: "Invalid assignment." }, 400);
    }

    const data = parsed.data;
    const db = getDb();

    if (data.action === "delete") {
      await db.delete(studentAssignments).where(
        and(
          eq(studentAssignments.userId, user.userId),
          eq(studentAssignments.id, data.id)
        )
      );
    } else if (data.action === "update") {
      const result = await db.update(studentAssignments)
        .set({
          payload: JSON.stringify(data.item),
          updatedAt: new Date().toISOString(),
        })
        .where(
          and(
            eq(studentAssignments.userId, user.userId),
            eq(studentAssignments.id, data.item.id)
          )
        )
        .returning({ id: studentAssignments.id });

      if (!result.length) {
        return reply({
          error: "Assignment no longer exists."
        }, 404);
      }
    } else {
      const result = await db.insert(studentAssignments)
        .values({
          userId: user.userId,
          id: data.item.id,
          payload: JSON.stringify(data.item),
          updatedAt: new Date().toISOString(),
        })
        .onConflictDoNothing()
        .returning({ id: studentAssignments.id });

      if (!result.length && data.action === "create") {
        return reply({
          error: "Assignment already exists."
        }, 409);
      }
    }

    return reply({ ok: true });
  } catch {
    return reply({
      error: "Could not save assignment. Please retry."
    }, 500);
  }
}
