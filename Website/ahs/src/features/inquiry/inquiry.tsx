"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { ContactLink } from "@/components/contact-link";
import { JoseFilm } from "@/components/jose-film";
import { type InquiryInput, inquirySchema, type Room } from "@/lib/inquiry";
import { Confirmation, type MediaProgress } from "./confirmation";
import { blankDraft, type Draft, newDraft, restoreDraft, saveDraft } from "./draft";
import styles from "./inquiry.module.css";
import { questions } from "./questions";
import { Arrow, Step } from "./step";
import { type Attachment, type Receipt, submitInquiry, uploadAttachment } from "./upload";

export function Inquiry({ preset }: { preset?: Room }) {
  const [draft, setDraft] = useState(() => blankDraft(preset));
  const [files, setFiles] = useState<Attachment[]>([]);
  const [progress, setProgress] = useState<MediaProgress>({});
  const [confirmation, setConfirmation] = useState<{ receipt: Receipt; answers: InquiryInput }>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const failure = useRef<HTMLParagraphElement>(null);
  const { step, room } = draft;
  const question = questions[step];
  const busy = saving || Object.values(progress).includes("Uploading");

  useEffect(() => {
    setDraft(restoreDraft(preset));
  }, [preset]);
  useEffect(() => {
    if (!draft.submissionId || confirmation) return;
    saveDraft(draft);
  }, [draft, confirmation]);
  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);
  useEffect(() => {
    if (saveError) failure.current?.scrollIntoView({ block: "nearest" });
  }, [saveError]);
  const headingText = confirmation ? "Your project is in." : question.title;
  useEffect(() => {
    if (!headingText) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [headingText]);

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    if (patch.step !== undefined) setErrors({});
    else if (Object.keys(errors).length)
      setErrors(Object.fromEntries(Object.entries(errors).filter(([field]) => !(field in patch))));
    setSaveError("");
  }
  function restart() {
    setFiles([]);
    setProgress({});
    setConfirmation(undefined);
    setDraft(newDraft());
  }

  async function sendFile(receipt: Receipt, attachment: Attachment) {
    function status(value: MediaProgress[string]) {
      setProgress((previous) => ({ ...previous, [attachment.fileId]: value }));
    }
    status("Uploading");
    try {
      await uploadAttachment(receipt, attachment);
      status("Saved");
    } catch {
      status("Failed");
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving || !draft.submissionId) return;
    if (step !== questions.length - 1) {
      if (step === 2 || step === 4 || step === 5) update({ step: step + 1 });
      return;
    }
    const result = inquirySchema.safeParse({
      ...draft,
      name: draft.name ?? "",
      zip: draft.zip ?? "",
      phone: draft.phone ?? "",
      source: draft.designer?.trim() ? "designer" : draft.source,
    });
    if (!result.success) {
      const issues: Record<string, string> = {};
      for (const issue of result.error.issues) issues[String(issue.path[0])] ??= issue.message;
      setErrors(issues);
      const form = e.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLInputElement>('input[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const receipt = await submitInquiry(result.data);
      saveDraft();
      setConfirmation({ answers: result.data, receipt });
      for (const file of files) void sendFile(receipt, file);
    } catch (error) {
      const detail =
        error instanceof Error && error.name === "Error"
          ? error.message
          : "Check your connection, then try again.";
      setSaveError(
        detail.startsWith("We couldn’t confirm")
          ? detail
          : `We couldn’t confirm your request. ${detail}`,
      );
    } finally {
      setSaving(false);
    }
  }

  const scene = room === "other" ? "reading-nook" : room;
  const headingNote = confirmation
    ? "We’ll review your project and get in touch. A formal quote comes after an on-site visit."
    : question.note;
  return (
    <main className={styles.inquiry} id="main" aria-busy={busy}>
      <aside className={styles.photo}>
        <div className={`scene ${step && scene ? scene : "pendant-install"}`} aria-hidden="true" />
        <div className={styles.caption}>
          <p>{confirmation ? "Thanks for sharing." : "Let’s Get Started"}</p>
          <p>{headingNote}</p>
          {!step && <JoseFilm />}
        </div>
      </aside>
      <div className={styles.panel}>
        <div className={styles.page}>
          <div className={styles.counter}>
            <span>
              {confirmation ? "Project summary" : `0${step + 1}　/　0${questions.length}`}
            </span>
            {!confirmation && step > 0 && (
              <button type="button" disabled={saving} onClick={() => update({ step: step - 1 })}>
                <Arrow />
                Back
              </button>
            )}
          </div>
          <div className={styles.progress} aria-hidden="true">
            <i style={{ width: `${((step + 1) * 100) / questions.length}%` }} />
          </div>
          <h1 tabIndex={-1} ref={heading}>
            {headingText}
          </h1>
          {confirmation ? (
            <Confirmation
              answers={confirmation.answers}
              files={files}
              progress={progress}
              retry={(file) => sendFile(confirmation.receipt, file)}
              restart={restart}
            />
          ) : (
            <form noValidate onSubmit={submit}>
              <fieldset aria-label={headingText} disabled={!draft.submissionId || saving}>
                <Step
                  key={step}
                  draft={draft}
                  update={update}
                  files={files}
                  setFiles={(items) => {
                    setFiles(items);
                    update({ fileNames: items.map((item) => item.file.name) });
                  }}
                  errors={errors}
                  saving={saving}
                  retry={!!saveError}
                />
              </fieldset>
              {saveError && (
                <p role="alert" className={styles.error} ref={failure}>
                  {saveError}
                </p>
              )}
              {step < 6 && (
                <p className={styles.privacy}>
                  Local preview · Use sample details only.{" "}
                  <ContactLink className={styles.link} kind="privacy">
                    Privacy
                  </ContactLink>
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
