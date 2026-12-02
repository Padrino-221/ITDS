import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSpmsSession } from "@/lib/spms-auth";
import { prisma } from "@/lib/prisma";
import { getUploadStorage } from "@/lib/upload-storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; file: string }> }
) {
  const session = await getSpmsSession();
  if (!session) return new Response(null, { status: 401 });

  const { projectId, file } = await params;
  if (!/^legacy-project-\d+$/.test(projectId) || !/^legacy-[a-f0-9]{64}\.pdf$/.test(file)) {
    return new Response(null, { status: 404 });
  }

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      documentUrl: `/api/spms/legacy-project-document/${projectId}/${file}`,
      ...(session.role === "ADMIN" ? {} : { supervisorId: session.id }),
    },
    select: { id: true },
  });
  if (!project) return new Response(null, { status: 404 });

  const storage = getUploadStorage();
  if (!storage) return new Response(null, { status: 503 });

  try {
    const object = await storage.client.send(new GetObjectCommand({
      Bucket: storage.Bucket,
      Key: `legacy-staged/${file}`,
    }));
    if (!object.Body) return new Response(null, { status: 502 });

    return new Response(object.Body.transformToWebStream(), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${project.id}.pdf"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "NoSuchKey") {
      return new Response(null, { status: 404 });
    }
    throw error;
  }
}
