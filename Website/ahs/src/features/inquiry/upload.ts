import { FILE_TYPES, type InquiryInput, MAX_FILE_SIZE, MAX_FILES } from "../../lib/inquiry";
import { uploadVideo, type VideoGrant } from "../../lib/video-upload";

export type Attachment = { fileId: string; file: File };
export type Receipt = { submissionId: string; uploadToken: string };

export function attachmentIssue(file: File, count: number) {
  if (count >= MAX_FILES) return `Choose up to ${MAX_FILES} photos or videos.`;
  if (!FILE_TYPES.includes(file.type))
    return "Use a JPEG, PNG, WebP, HEIC, HEIF, MP4, MOV or WebM file.";
  if (file.size > MAX_FILE_SIZE) return "Choose a file no larger than 50 MB.";
  if (!file.size) return "This file looks empty. Please try another.";
  if (file.name.length > 255) return "Please shorten the file name.";
}

async function post<T>(path: string, details: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || "Please try again.");
  }
  return res.json();
}

export async function submitInquiry(answers: InquiryInput): Promise<Receipt> {
  const result = await post<Receipt>("/api/inquiries", answers);
  if (result.submissionId !== answers.submissionId) throw new Error("We couldn’t verify the save.");
  return result;
}

export async function uploadAttachment(receipt: Receipt, { fileId, file }: Attachment) {
  const details = { ...receipt, fileId, name: file.name, type: file.type, size: file.size };
  const target = await post<{ complete: true } | { signedUrl: string; resumable?: VideoGrant }>(
    "/api/uploads",
    details,
  );
  if ("complete" in target && target.complete) return;
  if (!("signedUrl" in target) || !target.signedUrl) throw new Error("Couldn’t prepare this file.");
  if (target.resumable) await uploadVideo(file, target.resumable);
  else {
    const response = await fetch(target.signedUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
      signal: AbortSignal.timeout(300_000),
    });
    if (!response.ok) throw new Error("Upload interrupted.");
  }
  const result = await post<{ complete: boolean }>("/api/uploads/complete", details);
  if (!result.complete) throw new Error("Couldn’t verify this file.");
}
