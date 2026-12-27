import Link from "next/link";
import { JoseFilm } from "@/components/jose-film";
import { Button } from "@/components/ui/button";
import { type InquiryInput, roomNames } from "@/lib/inquiry";
import styles from "./inquiry.module.css";
import { Arrow } from "./step";
import type { Attachment } from "./upload";

export type MediaProgress = Record<string, "Uploading" | "Saved" | "Failed">;

export function Confirmation({
  answers,
  files,
  progress,
  retry,
  restart,
}: {
  answers: InquiryInput;
  files: Attachment[];
  progress: MediaProgress;
  retry: (file: Attachment) => void;
  restart: () => void;
}) {
  const rows = [
    ["Space", roomNames[answers.room]],
    ["Scope", answers.scope],
    ["Goals", answers.goals.join(" · ")],
    ["Timing", answers.timing],
    ["Budget", answers.budget || "Undecided"],
    ["Notes", answers.notes],
    ["Designer", answers.designer],
    [
      "Contact",
      [answers.name, answers.phone, answers.email, answers.zip].filter(Boolean).join(" · "),
    ],
    ["Preference", answers.method],
  ];
  const pending = files.some(({ fileId }) => progress[fileId] === "Uploading");
  const failed = files.some(({ fileId }) => progress[fileId] === "Failed");
  return (
    <>
      <p className={styles.hint}>
        Saved on this computer for testing. No message was sent and no visit was booked.
      </p>
      <div aria-live="polite">
        {pending && (
          <p className={styles.hint}>Please leave this page open while your files upload.</p>
        )}
        {failed && (
          <p role="alert" className={styles.error}>
            Your project is saved. Retry the missing files below or share them with us later.
          </p>
        )}
        {files.map((item) => {
          const status = progress[item.fileId];
          return (
            <div key={item.fileId} className={styles.upload}>
              <span>{item.file.name}</span>
              {status === "Failed" ? (
                <button
                  type="button"
                  className={styles.link}
                  aria-label={`Retry ${item.file.name}`}
                  onClick={() => retry(item)}
                >
                  Retry
                </button>
              ) : (
                <span>{status}</span>
              )}
            </div>
          );
        })}
      </div>
      <dl className={styles.summary}>
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <div className={styles.actions}>
        {!pending && (
          <>
            <Button asChild className={styles.primary}>
              <Link href="/">
                Done <Arrow />
              </Link>
            </Button>
            <button type="button" className={styles.link} onClick={restart}>
              Start over
            </button>
          </>
        )}
        <JoseFilm />
      </div>
    </>
  );
}
