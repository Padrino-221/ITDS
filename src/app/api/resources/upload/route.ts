import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSession } from "@/lib/auth";
import type { SessionRole } from "@/lib/auth";
import {
  ALLOWED_DOCUMENT_TYPES,
  compressImage,
  extForMime,
  isCompressibleImage,
  MAX_RESOURCE_BYTES,
  saveUpload,
} from "@/lib/uploads";

const STAFF_ROLES: SessionRole[] = ["ADMIN", "EDITOR", "LECTURER"];

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const lessonPdf = form.get("kind") === "lesson-pdf";
  if (!STAFF_ROLES.includes(session.role) && !(session.role === "TUTOR" && lessonPdf)) {
    return NextResponse.json({ error: "You don’t have permission to upload this file." }, { status: 403 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (lessonPdf) {
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "Choose a PDF no larger than 4 MB." }, { status: 413 });
    }
    const signature = await file.slice(0, 5).text();
    if (!file.name.toLowerCase().endsWith(".pdf") || signature !== "%PDF-") {
      return NextResponse.json({ error: "Choose a valid PDF document." }, { status: 400 });
    }

    const name = `lesson-pdf-${randomUUID()}.pdf`;
    await saveUpload(name, "application/pdf", new Uint8Array(await file.arrayBuffer()));
    return NextResponse.json({ url: `/uploads/${name}` });
  }

  // Allow images + documents via the same Upload table
  const isAllowed = ALLOWED_DOCUMENT_TYPES.has(file.type) || file.type.startsWith("image/");
  if (!isAllowed) {
    return NextResponse.json(
      { error: "Allowed: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, ZIP, images." },
      { status: 400 }
    );
  }
  if (file.size > MAX_RESOURCE_BYTES) {
    return NextResponse.json(
      { error: "File is larger than 10MB. Please choose a smaller file." },
      { status: 413 }
    );
  }

  let bytes = new Uint8Array(await file.arrayBuffer()) as Uint8Array<ArrayBuffer>;
  if (isCompressibleImage(file.type)) {
    bytes = await compressImage(bytes, file.type);
  }
  const name = `${Date.now()}-${randomUUID().slice(0, 8)}${extForMime(file.type)}`;
  await saveUpload(name, file.type, bytes);

  return NextResponse.json({ url: `/uploads/${name}`, name: file.name });
}
