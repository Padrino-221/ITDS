import { S3Client } from "@aws-sdk/client-s3";

let client: S3Client | undefined;

export function getUploadStorage() {
  const Bucket = process.env.NEON_STORAGE_BUCKET;
  if (!Bucket) return null;

  if (!client) {
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
      throw new Error("Neon Object Storage credentials, endpoint, and region are required.");
    }

    client = new S3Client({
      endpoint,
      region,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }

  return { client, Bucket };
}
