import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  type Action,
  current,
  latest,
  outcomes,
  people,
  reviews,
  rooms,
  type Staff,
} from "./follow-up";
import type { Project } from "./project";
import { delivery, reminders } from "./reminders";
import styles from "./staff.module.css";

const dates = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Los_Angeles",
});
export function dateTime(value: string) {
  return dates.format(new Date(value));
}
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
type Props = {
  project: Project;
  user: Staff;
  save: (action: Action, note?: string) => void;
  busy: boolean;
};
function ProjectDetails({ project: p }: { project: Project }) {
  const a = p.answers;
  return (
    <section className={styles.info}>
      <h2>Project details</h2>
      <dl>
        <dt>Room</dt>
        <dd>
          {rooms[p.room as keyof typeof rooms]} · {p.zip}
        </dd>
        <dt>Scope</dt>
        <dd>{p.scope}</dd>
        <dt>Goals</dt>
        <dd>{a.goals?.join(" · ") || "To discuss"}</dd>
        <dt>Timing</dt>
        <dd>{a.timing || "To discuss"}</dd>
        <dt>Budget</dt>
        <dd>{a.budget || "Undecided"}</dd>
        <dt>Source</dt>
        <dd>
          {p.source}
          {a.designer && ` · ${a.designer}`}
        </dd>
        <dt>Channel</dt>
        <dd>
          {a.channel === "phone" ? "Phone" : "Website"}
          {a.campaign && ` · ${a.campaign}`}
        </dd>
        {a.email && (
          <>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${a.email}`}>{a.email}</a>
            </dd>
          </>
        )}
        {a.notes && (
          <>
            <dt>Notes</dt>
            <dd className="whitespace-pre-line">{a.notes}</dd>
          </>
        )}
        <dt>Received</dt>
        <dd>{dateTime(p.created)}</dd>
      </dl>
      {p.files.length > 0 && (
        <section className={styles.files}>
          <h3>Private attachments</h3>
          {p.files.map((file) =>
            file.url ? (
              <a key={file.url} href={file.url} target="_blank" rel="noopener noreferrer">
                {file.name} ↗
              </a>
            ) : (
              <span key={file.name}>{file.name} · Unavailable</span>
            ),
          )}
          <small>Links expire in ten minutes. Refresh to reopen a file.</small>
        </section>
      )}
      <small>Project ID · {p.id}</small>
    </section>
  );
}
function Alerts({ project: p }: { project: Project }) {
  const [offline, setOffline] = useState<Staff | "">("");
  const due = reminders(p.log, p.created);
  const state = current(p.log);
  const [advance, setAdvance] = useState(false);
  const cutoff = advance ? Infinity : Date.now();
  return (
    <details className={styles.block}>
      <summary>Simulated alerts</summary>
      <p>
        These are local previews. No messages are sent. Times use Las Vegas weekdays, 8 am to 5 pm.
      </p>
      <label>
        Simulate push failure
        <select value={offline} onChange={(e) => setOffline(e.target.value as Staff | "")}>
          <option value="">Neither phone</option>
          <option value="jose">Jose</option>
          <option value="anthony">Anthony</option>
        </select>
      </label>
      {!!due.length && (
        <label className={styles.check}>
          <input type="checkbox" checked={advance} onChange={(e) => setAdvance(e.target.checked)} />{" "}
          Preview missed replies
        </label>
      )}
      <div className={styles.event}>
        <strong>{p.scope}</strong>
        <p>
          {p.zip} · {p.answers.timing || "Timing open"} · {p.answers.method || "Call"}
        </p>
        <a href={`/staff?project=${p.id}`}>Private project link ↗</a>
      </div>
      {[...p.log.alerts, ...due].map((a) => (
        <div key={a.at + a.recipient + a.title} className={styles.event}>
          <strong>
            {a.title} · {a.recipient === "homeowner" ? "Homeowner" : people[a.recipient]}
          </strong>
          <small>
            {dateTime(a.at)} · {delivery(a, offline)} ·{" "}
            {Date.parse(a.at) > cutoff ? "Pending" : "Simulated"}
          </small>
        </div>
      ))}
      {due.length === 0 ? (
        <p>No first-contact reminders pending.</p>
      ) : (
        state.priorityAt && <p>Preview shows the first three reminders, two working hours apart.</p>
      )}
    </details>
  );
}
function Updates({ project: p, user, save, busy }: Props) {
  const [note, setNote] = useState("");
  const state = current(p.log);
  const last = latest(p.log);
  return (
    <fieldset disabled={busy} className={styles.updates}>
      <h2>Log an update</h2>
      <small>Only the team sees this record.</small>
      <label htmlFor="note">Note (optional)</label>
      <textarea
        id="note"
        maxLength={1000}
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      {note.trim() && (
        <button className={styles.link} type="button" onClick={() => save({ kind: "note" }, note)}>
          Save note only
        </button>
      )}
      <div className={styles.actions}>
        {(["voicemail", "message", "spoke"] as const).map((value) => (
          <Button
            key={value}
            variant="outline"
            type="button"
            onClick={() => save({ kind: "outcome", value }, note)}
          >
            {outcomes[value]}
          </Button>
        ))}
      </div>
      <details className={styles.block}>
        <summary>Visit time</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            save(
              { kind: "visit", when: String(data.get("when")), agreed: data.has("agreed") },
              note,
            );
          }}
        >
          <label htmlFor="staff-when">
            Las Vegas time
            <Input
              id="staff-when"
              type="datetime-local"
              name="when"
              required
              defaultValue={state.visit?.when}
            />
          </label>
          {user === "jose" ? (
            <label className={styles.check}>
              <input type="checkbox" name="agreed" /> The homeowner and I agreed on this time.
            </label>
          ) : (
            <p>Only Jose can confirm the visit after the homeowner agrees.</p>
          )}
          <p>A new time stays pending until Jose confirms. No calendar invitation is sent.</p>
          <Button type="submit">{user === "jose" ? "Save visit time" : "Propose time"}</Button>
        </form>
      </details>
      <details className={styles.block}>
        <summary>Project outcome</summary>
        <div className={styles.actions}>
          {(["visited", "proposal"] as const).map((value) => (
            <Button
              key={value}
              variant="outline"
              type="button"
              onClick={() => save({ kind: "outcome", value }, note)}
            >
              {outcomes[value]}
            </Button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const amount = Number(new FormData(event.currentTarget).get("amount"));
            save({ kind: "outcome", value: "won", amount }, note);
          }}
        >
          <label htmlFor="staff-amount">
            Signed value in dollars
            <Input
              id="staff-amount"
              type="number"
              inputMode="decimal"
              name="amount"
              min="0.01"
              step="0.01"
              max="1000000000"
              defaultValue={state.amount ?? ""}
              required
            />
          </label>
          <Button type="submit">Record signed project</Button>
        </form>
        <p>For a lost job, add the reason to the note above if known.</p>
        <Button
          variant="outline"
          type="button"
          onClick={() => save({ kind: "outcome", value: "lost" }, note)}
        >
          Close without signing
        </Button>
      </details>
      <details className={styles.block}>
        <summary>Completion &amp; review</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(
              new FormData(event.currentTarget).get("review"),
            ) as keyof typeof reviews;
            save({ kind: "review", value }, note);
          }}
        >
          <label>
            Review status
            <select name="review" defaultValue={state.review}>
              {Object.entries(reviews).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <Button variant="outline" type="submit">
            Save review status
          </Button>
        </form>
        {state.outcome === "won" ? (
          <>
            <p>Save any prior request, review or opt-out above before marking work complete.</p>
            <Button
              type="button"
              onClick={() => save({ kind: "outcome", value: "complete" }, note)}
            >
              Mark work complete
            </Button>
          </>
        ) : (
          <p>
            {state.outcome === "complete"
              ? "Work complete."
              : "Record the signed amount before completing the job."}
          </p>
        )}
      </details>
      {last && (
        <p>
          Latest · {last.label} by {people[last.by]}
          <small>{dateTime(last.at)}</small>
          {user === last.by && (
            <button type="button" className={styles.link} onClick={() => save({ kind: "undo" })}>
              Undo last update
            </button>
          )}
        </p>
      )}
    </fieldset>
  );
}
export function ProjectView(props: Props) {
  const { project: p, user, save, busy } = props;
  const state = current(p.log);
  const answer = p.answers;
  const last = latest(p.log);
  const number = answer.phone?.replace(/[^+\d]/g, "");
  return (
    <>
      <div className={styles.summary}>
        <p className={styles.kicker}>
          {rooms[p.room as keyof typeof rooms]} · {p.zip} ·{" "}
          {p.priority ? "High priority" : "Standard priority"}
        </p>
        <h1>{p.name}</h1>
        <p>
          {p.stage} · Handled by {people[p.owner]}{" "}
          {state.amount !== null && ` · ${dollars.format(state.amount)} signed`}
        </p>
        {last && (
          <small>
            Last update · {last.label} by {people[last.by]} · {dateTime(last.at)}
          </small>
        )}
        {state.visit && (
          <p className={styles.brass}>
            Visit {state.visit.agreed ? "confirmed" : "pending"} ·{" "}
            {state.visit.when.replace("T", " ")} PT
          </p>
        )}
        {number && (
          <>
            <p>
              {answer.phone} · Prefers {answer.method?.toLowerCase()}
            </p>
            <div className={styles.contact}>
              <Button asChild variant={answer.method === "Text" ? "outline" : "default"}>
                <a href={`tel:${number}`}>Call</a>
              </Button>
              <Button asChild variant={answer.method === "Text" ? "default" : "outline"}>
                <a href={`sms:${number}`}>Text</a>
              </Button>
            </div>
          </>
        )}
        <div className={styles.tools}>
          <button
            type="button"
            disabled={busy}
            onClick={() => save({ kind: "priority", high: !p.priority })}
          >
            {p.priority ? "Return to standard" : "Mark high priority"}
          </button>
          {user === "anthony" && p.owner !== "anthony" && (
            <button type="button" disabled={busy} onClick={() => save({ kind: "claim" })}>
              I’ll handle this
            </button>
          )}
        </div>
      </div>
      <div className={styles.columns}>
        <Updates {...props} />
        <div className={styles.details}>
          <ProjectDetails project={p} />
          <details className={styles.block}>
            <summary>Activity history</summary>
            {p.log.history.toReversed().map((item) => (
              <div className={styles.event} key={item.at}>
                <strong>
                  {item.label}
                  {item.correctedAt && " · Undone"}
                </strong>
                <small>
                  {people[item.by]} · {dateTime(item.at)}
                </small>
                {item.note && <p>{item.note}</p>}
              </div>
            ))}
            <div className={styles.event}>
              Inquiry received<small>{dateTime(p.created)}</small>
            </div>
          </details>
          <Alerts project={p} />
        </div>
      </div>
    </>
  );
}
