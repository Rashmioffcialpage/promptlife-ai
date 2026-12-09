import { getStorage } from "@/lib/supabase-storage";
import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getUser } from "@/app/auth";
import { extractFileText } from "@/lib/document-text";
import { getDb } from "@/db";
import { documentUploads } from "@/db/schema";

export const dynamic = "force-dynamic";
const MAX_BYTES = 4 * 1024 * 1024;
const allowed = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "text/markdown", "text/csv"]);

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const items = await getDb().select({ id: documentUploads.id, name: documentUploads.name, contentType: documentUploads.contentType, size: documentUploads.size, workspaceId: documentUploads.workspaceId, createdAt: documentUploads.createdAt }).from(documentUploads).where(eq(documentUploads.userId, user.userId)).orderBy(desc(documentUploads.createdAt)).limit(30);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const bucket = getStorage();
  if (!bucket) return NextResponse.json({ error: "Document storage is unavailable" }, { status: 503 });
  const form = await request.formData();
  const file = form.get("file");
  const workspaceId = typeof form.get("workspaceId") === "string" && form.get("workspaceId") !== "none" ? String(form.get("workspaceId")) : null;
  const extension = file instanceof File ? file.name.split(".").pop()?.toLowerCase() : "";
  if (!(file instanceof File) || (!allowed.has(file.type) && !["pdf", "docx", "txt", "md", "csv"].includes(extension || "")) || file.size > MAX_BYTES) return NextResponse.json({ error: "Use a PDF, DOCX, TXT, MD, or CSV file up to 4 MB" }, { status: 400 });
  let extractedText = "";
  try { extractedText = (await extractFileText(file)).replace(/\0/g, " ").trim().slice(0, 60000); } catch { return NextResponse.json({ error: "We could not read text from this file" }, { status: 422 }); }
  if (!extractedText) return NextResponse.json({ error: "No readable text was found in this file" }, { status: 422 });
  const id = crypto.randomUUID();
  const objectKey = `${user.userId}/${id}/${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error: uploadError } = await bucket.upload(
    objectKey,
    await file.arrayBuffer(),
    {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    }
  );

  if (uploadError) {
    return NextResponse.json(
      { error: "Could not upload document." },
      { status: 500 }
    );
  }
  const item = { id, userId: user.userId, workspaceId, name: file.name.slice(0, 200), contentType: file.type || "application/octet-stream", size: String(file.size), objectKey, extractedText, createdAt: new Date().toISOString() };
  await getDb().insert(documentUploads).values(item);
  return NextResponse.json({ item: { id, name: item.name, contentType: item.contentType, size: item.size, workspaceId, createdAt: item.createdAt } }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const bucket = getStorage();
  if (!bucket) return NextResponse.json({ error: "Document storage is unavailable" }, { status: 503 });
  const body = await request.json().catch(() => null) as null | { id?: unknown };
  const id = typeof body?.id === "string" ? body.id : "";
  const owned = await getDb().select({ objectKey: documentUploads.objectKey }).from(documentUploads).where(and(eq(documentUploads.id, id), eq(documentUploads.userId, user.userId))).limit(1);
  if (!owned.length) return NextResponse.json({ error: "File not found" }, { status: 404 });
  const { error: deleteError } = await bucket.remove(
    [owned[0].objectKey]
  );

  if (deleteError) {
    return NextResponse.json(
      { error: "Could not delete document." },
      { status: 500 }
    );
  }
  await getDb().delete(documentUploads).where(and(eq(documentUploads.id, id), eq(documentUploads.userId, user.userId)));
  return NextResponse.json({ ok: true });
}
