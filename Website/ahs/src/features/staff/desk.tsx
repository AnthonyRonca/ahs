"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wordmark } from "@/components/wordmark";
import { type Action, people, rooms } from "./follow-up";
import type { Inbox, Project } from "./project";
import { dateTime, ProjectView } from "./project-view";
import styles from "./staff.module.css";

function SignIn({ busy, submit }: { busy: boolean; submit: (code: string) => void }) {
  return (
    <form
      className={styles.signin}
      onSubmit={(e) => {
        e.preventDefault();
        submit(String(new FormData(e.currentTarget).get("code")));
      }}
    >
      <span className={styles.kicker}>Affordable Handy Service · Staff</span>
      <h1>Project inbox</h1>
      <label htmlFor="code">Staff access code</label>
      <Input
        type="password"
        id="code"
        name="code"
        required
        autoComplete="current-password"
        className="h-12"
      />
      <Button type="submit" disabled={busy}>
        Sign in
      </Button>
      <small>Local preview · Use sample projects only.</small>
    </form>
  );
}
function NewCall({ busy, save }: { busy: boolean; save: (entry: object) => void }) {
  const id = useRef("");
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    id.current ||= crypto.randomUUID();
    save({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      submissionId: id.current,
      method: "Call",
      goals: [],
      timing: "Discuss by phone",
    });
  }
  return (
    <details className={styles.block}>
      <summary>Log a phone inquiry</summary>
      <form className={styles.fields} onSubmit={add}>
        <p className="sm:col-span-2">
          Use an existing project for a follow-up call. Only add a record for a new job.
        </p>
        <label htmlFor="staff-name">
          First name
          <Input id="staff-name" name="name" required maxLength={80} />
        </label>
        <label htmlFor="staff-phone">
          Phone
          <Input id="staff-phone" type="tel" name="phone" required maxLength={30} />
        </label>
        <label htmlFor="staff-zip">
          Project ZIP code
          <Input id="staff-zip" name="zip" inputMode="numeric" pattern="[0-9]{5}" required />
        </label>
        <label>
          Room
          <select name="room">
            {Object.entries(rooms).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="staff-scope" className="sm:col-span-2">
          Scope
          <Input id="staff-scope" required name="scope" maxLength={140} />
        </label>
        <label htmlFor="staff-source">
          Original source, if known
          <Input id="staff-source" name="source" maxLength={120} />
        </label>
        <label htmlFor="staff-designer">
          Designer, if referred
          <Input id="staff-designer" name="designer" maxLength={120} />
        </label>
        <Button disabled={busy} type="submit">
          Save inquiry
        </Button>
      </form>
    </details>
  );
}
function ProjectIndex({
  inbox,
  busy,
  save,
}: {
  inbox: Inbox;
  busy: boolean;
  save: (entry: object) => void;
}) {
  return (
    <>
      <p className={styles.kicker}>Las Vegas · Local test records</p>
      <h1>Project inbox</h1>
      <NewCall busy={busy} save={save} />
      {inbox.projects.map((project) => (
        <Link
          key={project.id}
          className={styles.row}
          href={`/staff?project=${project.id}&page=${inbox.page}`}
          prefetch={false}
        >
          <span>
            <strong>{project.name}</strong>
            <small>
              {rooms[project.room as keyof typeof rooms]} · {project.zip}
            </small>
          </span>
          <span>
            {project.priority && <b className={styles.brass}>High priority · </b>}
            {project.stage}
            <small>
              {people[project.owner]} · {dateTime(project.created)}
            </small>
          </span>
          <span className={styles.arrow} aria-hidden="true">
            ↗
          </span>
        </Link>
      ))}
      {!inbox.projects.length && <p>No projects on this page.</p>}
      <nav aria-label="Inbox pages" className={styles.tools}>
        {inbox.page > 1 && <Link href={`/staff?page=${inbox.page - 1}`}>← Newer</Link>}
        {inbox.more && <Link href={`/staff?page=${inbox.page + 1}`}>Older →</Link>}
      </nav>
    </>
  );
}

export function StaffDesk({ query }: { query: string }) {
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const execute = useCallback(
    async (method = "GET", data?: object) => {
      setError("");
      setFeedback("");
      setBusy(true);
      try {
        const request = (verb: string, body?: object) =>
          fetch(`/api/staff?${query}`, {
            method: verb,
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
        let result = await request(method, data);
        if (result.ok && method === "POST" && data && "kind" in data && data.kind === "login") {
          setSignedOut(false);
          result = await request("GET");
        }
        const payload = await result.json();
        if (result.status === 401 || method === "DELETE") {
          setInbox(null);
          setSignedOut(true);
          if (result.status === 401 && method === "POST") setError(payload.error);
        } else if (!result.ok) setError(payload.error);
        else if (payload.id) window.location.assign(`/staff?project=${payload.id}`);
        else if (method === "PATCH") {
          setInbox((current) => current && { ...current, project: payload.project });
          setFeedback("Update saved.");
        } else {
          setInbox(payload);
          setSignedOut(false);
        }
      } catch {
        setError("Connection interrupted. Refresh the project before trying again.");
      } finally {
        setBusy(false);
      }
    },
    [query],
  );
  useEffect(() => {
    void execute();
  }, [execute]);
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2700);
    return () => clearTimeout(timer);
  }, [feedback]);
  function save(action: Action, note?: string) {
    if (!inbox?.project || busy) return;
    void execute("PATCH", { id: inbox.project.id, revision: inbox.project.revision, action, note });
  }
  const project: Project | null = inbox?.project ?? null;
  return (
    <main className={styles.desk}>
      <header className={styles.header}>
        <Wordmark className={styles.wordmark} />
        {inbox && (
          <div className={styles.tools}>
            <span>{people[inbox.user]}</span>
            <button type="button" onClick={() => execute("DELETE")} disabled={busy}>
              Sign out
            </button>
          </div>
        )}
      </header>
      {error && (
        <div role="alert" className={styles.error}>
          {error}{" "}
          <button type="button" onClick={() => execute()}>
            Refresh
          </button>{" "}
          {query && <Link href="/staff">Back to inbox</Link>}
        </div>
      )}
      {signedOut ? (
        <SignIn busy={busy} submit={(code) => execute("POST", { kind: "login", code })} />
      ) : !inbox ? (
        busy && <p role="status">Opening inbox…</p>
      ) : (
        <>
          <div className={styles.toolbar}>
            {project ? (
              <Link href={`/staff?page=${inbox.page}`}>← Inbox</Link>
            ) : (
              <span>Newest first</span>
            )}
            <button disabled={busy} type="button" onClick={() => execute()}>
              Refresh
            </button>
          </div>
          {project ? (
            <ProjectView
              key={project.revision}
              project={project}
              user={inbox.user}
              save={save}
              busy={busy}
            />
          ) : (
            <ProjectIndex inbox={inbox} busy={busy} save={(entry) => execute("POST", entry)} />
          )}
          {busy || feedback ? (
            <p role="status" className={styles.notice}>
              {busy ? "Working…" : feedback}
            </p>
          ) : null}
        </>
      )}
    </main>
  );
}
