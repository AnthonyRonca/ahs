import { z } from "zod";
import type { Tables } from "@/lib/database.types";
import { FILE_TYPES, MAX_FILE_SIZE } from "@/lib/inquiry";
import { getDatabase } from "./database";
import { readBody, respond } from "./request";

const bucket = "inquiry-media";

const fileSchema = z.object({
  fileId: z.uuidv4().toLowerCase(),
  name: z
    .string()
    .min(1)
    .max(255)
    .regex(/^[^\\/\p{Cc}]+$/u),
  size: z.int().positive().max(MAX_FILE_SIZE),
  type: z.enum(FILE_TYPES),
});

const requestSchema = fileSchema.extend({
  submissionId: z.uuidv4().toLowerCase(),
  uploadToken: z.uuid(),
});

function objectKey(id: string, fileId: string) {
  return `${id}/${fileId}`;
}

export async function registerFile(request: Request, complete: boolean) {
  const result = requestSchema.safeParse(await readBody(request));
  if (!result.success) return respond({ error: "Check the file type, size and name." }, 400);
  const { submissionId, uploadToken, ...file } = result.data;

  try {
    const db = await getDatabase();
    const { data, error } = await db.rpc("register_inquiry_file", {
      p_project: submissionId,
      p_token: uploadToken,
      p_file: file,
      p_complete: complete,
    });
    if (error) throw error;
    switch (data) {
      case "complete":
        return respond({ complete: true });
      case "denied":
        return respond({ error: "The upload link is invalid or expired." }, 403);
      case "limit":
        return respond({ error: "This project already has six files." }, 409);
      case "missing":
      case "conflict":
        return respond({ error: "We couldn’t match this upload. Please check your file." }, 409);
      case "reserved": {
        const { data: target, error: signError } = await db.storage
          .from(bucket)
          .createSignedUploadUrl(objectKey(submissionId, file.fileId));
        if (signError || !target) throw signError;

        const resumable = file.type.startsWith("video/")
          ? {
              endpoint: new URL("/storage/v1/upload/resumable/sign", target.signedUrl).href,
              bucket,
              key: target.path,
              signature: target.token,
            }
          : undefined;
        return respond({ signedUrl: target.signedUrl, resumable });
      }
      default:
        throw new Error("Unexpected upload state");
    }
  } catch {
    return respond({ error: "Your request is saved. Please retry this file." }, 503);
  }
}

// Call only after authenticating staff. The current project remains usable if Storage is down.
export async function signedAttachments(
  row: Pick<Tables<"inquiries">, "attachments" | "submission_id">,
) {
  const files = fileSchema
    .extend({ ready: z.boolean().optional() })
    .array()
    .parse(row.attachments)
    .filter((f) => f.ready);
  if (!files.length) return [];
  const paths = files.map((f) => objectKey(row.submission_id, f.fileId));
  const db = await getDatabase();
  const { data } = await db.storage.from(bucket).createSignedUrls(paths, 600);
  return files.map(({ name, type, size }, index) => ({
    name,
    type,
    size,
    url: data?.[index]?.signedUrl ?? "",
  }));
}
