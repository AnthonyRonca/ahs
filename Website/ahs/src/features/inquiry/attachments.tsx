import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FILE_TYPES, MAX_FILES } from "../../lib/inquiry";
import styles from "./inquiry.module.css";
import { type Attachment, attachmentIssue } from "./upload";

function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);
  if (!url) return null;
  return file.type.startsWith("video/") ? (
    <video
      src={url}
      aria-label={`Preview ${file.name}`}
      muted
      playsInline
      controls
      preload="metadata"
    />
  ) : (
    <Image src={url} unoptimized alt="" width={64} height={64} />
  );
}

export function Attachments({
  files,
  missing,
  onChange,
}: {
  files: Attachment[];
  missing: string[];
  onChange: (files: Attachment[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  function addFiles(selected: FileList) {
    const next = [...files];
    const errors = [];
    for (const file of selected) {
      const issue = attachmentIssue(file, next.length);
      if (issue) {
        errors.push(`${file.name} — ${issue}`);
        if (next.length >= MAX_FILES) break;
      } else next.push({ file, fileId: crypto.randomUUID() });
    }
    setError(errors.join(" "));
    if (next.length > files.length) onChange(next);
  }

  return (
    <>
      <p className={styles.hint}>
        Optional.{" "}
        <span className={styles.mobileNote}>
          Show the whole room, then one thing you’d change.{" "}
        </span>
        Up to {MAX_FILES} photos or videos, 50 MB each.
      </p>
      {missing.length > 0 && (
        <p role="status" className={styles.error}>
          We kept your answers. To include {missing.join(", ")}, select the files again after
          reloading.
        </p>
      )}
      <label className={styles.attach}>
        <input
          type="file"
          ref={input}
          multiple
          accept={FILE_TYPES.join(",")}
          aria-label="Add photos or videos"
          onChange={({ currentTarget }) => {
            if (currentTarget.files) addFiles(currentTarget.files);
            currentTarget.value = "";
          }}
        />
        <span aria-hidden="true">＋</span> Add photos or videos
      </label>
      <div aria-live="polite">
        {files.map(({ file, fileId }) => (
          <div className={styles.file} key={fileId}>
            <Preview file={file} />
            <span>{file.name}</span>
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              onClick={() => {
                onChange(files.filter((item) => item.fileId !== fileId));
                setError("");
                input.current?.focus();
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
