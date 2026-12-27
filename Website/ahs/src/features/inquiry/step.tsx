import { Checkbox } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isRoom } from "@/lib/inquiry";
import { Attachments } from "./attachments";
import { contactOptions } from "./contact";
import type { Draft } from "./draft";
import styles from "./inquiry.module.css";
import { goals, rooms, scopes, timing } from "./questions";
import type { Attachment } from "./upload";

export function Arrow() {
  return (
    <svg
      width="26"
      height="18"
      viewBox="0 0 26 18"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M1 9h23m-7-7 7 7-7 7" />
    </svg>
  );
}

const fields = [
  {
    name: "name",
    label: "First name",
    props: { autoComplete: "given-name", maxLength: 80, required: true },
  },
  {
    name: "zip",
    label: "Project ZIP code",
    props: { autoComplete: "postal-code", inputMode: "numeric", maxLength: 5, required: true },
  },
  {
    name: "phone",
    label: "Phone",
    props: { autoComplete: "tel", type: "tel", maxLength: 30, required: true },
  },
  {
    name: "email",
    label: "Email (optional)",
    props: { autoComplete: "email", type: "email", maxLength: 254 },
  },
] as const;

type Props = {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  files: Attachment[];
  setFiles: (files: Attachment[]) => void;
  errors: Record<string, string>;
  saving: boolean;
  retry: boolean;
};

export function Step({ draft, update, files, setFiles, errors, saving, retry }: Props) {
  const next = draft.step + 1;
  const proceed = (
    <Button type="submit" className={styles.primary}>
      Continue <Arrow />
    </Button>
  );
  switch (draft.step) {
    case 0:
    case 1:
    case 3: {
      const field = draft.step === 0 ? "room" : draft.step === 1 ? "scope" : "timing";
      const options =
        field === "room"
          ? rooms
          : (field === "scope" ? scopes : timing).map((text) => [text, text]);
      return (
        <div className={styles.options}>
          {options.map(([value, label]) => (
            <Button
              type="button"
              variant="ghost"
              key={value}
              aria-pressed={value === draft[field]}
              onClick={() => {
                if (field === "room") {
                  if (isRoom(value)) update({ room: value, step: next });
                } else update({ [field]: value, step: next });
              }}
            >
              {label} <Arrow />
            </Button>
          ))}
        </div>
      );
    }
    case 2:
      return (
        <>
          <p className={styles.hint}>Choose as many as you like.</p>
          <div className={styles.goals}>
            {goals.map((goal, index) => (
              <label key={goal} htmlFor={`goal-${index}`}>
                <Checkbox.Root
                  id={`goal-${index}`}
                  checked={draft.goals.includes(goal)}
                  onCheckedChange={(checked) =>
                    update({
                      goals: checked
                        ? [...draft.goals, goal]
                        : draft.goals.filter((item) => item !== goal),
                    })
                  }
                >
                  <Checkbox.Indicator>
                    <svg
                      aria-hidden="true"
                      width="15"
                      height="14"
                      viewBox="0 0 16 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m2 7 4 4 8-9" />
                    </svg>
                  </Checkbox.Indicator>
                </Checkbox.Root>
                {goal}
              </label>
            ))}
          </div>
          {proceed}
        </>
      );
    case 4:
      return (
        <>
          <p className={styles.hint}>
            Optional. A rough figure is enough.
            <span className={styles.mobileNote}> A formal quote follows an on-site visit.</span>
          </p>
          <label htmlFor="budget" className={styles.field}>
            Your budget
            <Input
              id="budget"
              name="budget"
              value={draft.budget ?? ""}
              maxLength={140}
              placeholder="An amount or a range"
              onChange={(e) => update({ budget: e.target.value })}
            />
          </label>
          <div className={styles.actions}>
            {proceed}
            <button
              type="button"
              className={styles.link}
              onClick={() => update({ budget: "", step: next })}
            >
              I’m not sure yet
            </button>
          </div>
        </>
      );
    case 5:
      return (
        <>
          <Attachments
            files={files}
            missing={!files.length ? draft.fileNames : []}
            onChange={setFiles}
          />
          <label className={styles.field}>
            Project notes
            <textarea
              name="notes"
              rows={3}
              value={draft.notes ?? ""}
              maxLength={2500}
              placeholder="Anything else we should know?"
              onChange={(e) => update({ notes: e.target.value })}
            />
          </label>
          {proceed}
        </>
      );
    case 6:
      return (
        <>
          <p className={styles.hint}>
            Use sample details only. This local preview saves a test inquiry without contacting
            anyone.
          </p>
          <div className={styles.contact}>
            {fields.map(({ name, label, props }) => (
              <div className={styles.field} key={name}>
                <label htmlFor={name}>{label}</label>
                <Input
                  {...props}
                  id={name}
                  name={name}
                  value={draft[name] ?? ""}
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                  onChange={(e) => update({ [name]: e.target.value })}
                />
                {errors[name] && (
                  <p id={`${name}-error`} className={styles.error}>
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
          </div>
          <details
            className={styles.referral}
            open={!!draft.designer || draft.source === "designer" || undefined}
          >
            <summary>Referred by a designer?</summary>
            <label htmlFor="designer" className={styles.field}>
              Designer or studio (optional)
              <Input
                id="designer"
                name="designer"
                maxLength={120}
                value={draft.designer ?? ""}
                onChange={(e) => update({ designer: e.target.value })}
              />
            </label>
          </details>
          <span id="method-label" className={styles.label}>
            Best way to reach you
          </span>
          <RadioGroup
            name="method"
            className={styles.method}
            aria-labelledby="method-label"
            value={draft.method}
            onValueChange={(value) => update({ method: value === "Call" ? "Call" : "Text" })}
          >
            {contactOptions.map((option) => (
              <label key={option} htmlFor={option}>
                <RadioGroupItem id={option} value={option} />
                {option}
              </label>
            ))}
          </RadioGroup>
          <Button type="submit" className={styles.primary} disabled={saving}>
            {saving ? "Saving…" : retry ? "Try again" : "Send my project"} <Arrow />
          </Button>
        </>
      );
  }
}
