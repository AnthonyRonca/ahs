"use client";

import Image from "next/image";
import { type FormEvent, useEffect, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Wordmark } from "@/components/wordmark";
import styles from "./editor.module.css";
import { type Asset, type Category, categories, createLibrary, fileIssue } from "./library";

type Library = ReturnType<typeof createLibrary>;

function message(error: unknown) {
  return error instanceof Error ? error.message : "Check your connection and try again.";
}

function size(bytes: number) {
  return bytes < 1024 ** 2
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function ProjectFields({ asset }: { asset?: Asset }) {
  const projectId = useId();
  return (
    <div className={styles.fields}>
      <label htmlFor={projectId}>
        Project name
        <Input
          id={projectId}
          name="project"
          required
          maxLength={100}
          pattern=".*\S.*"
          placeholder="e.g. Summerlin kitchen"
          defaultValue={asset?.project}
        />
      </label>
      <label>
        Category
        <select name="category" defaultValue={asset?.category ?? "other"}>
          {Object.entries(categories).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function projectDetails(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    project: String(data.get("project")).trim(),
    category: data.get("category") as Category,
  };
}

function Media({ asset, src, full = false }: { asset: Asset; src: string; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  const video = asset.content_type.startsWith("video/");
  if (!src || failed || (video && !full)) {
    return (
      <span className={styles.fileType}>
        {video && !full ? "▶ Video" : asset.content_type.split("/")[1].toUpperCase()}
        {full && " · Preview unavailable"}
      </span>
    );
  }
  return video ? (
    // biome-ignore lint/a11y/useMediaCaption: This is a private preview of a raw phone recording.
    <video src={src} controls playsInline preload="metadata" onError={() => setFailed(true)} />
  ) : (
    <Image
      unoptimized
      src={src}
      alt={full ? asset.original_name : ""}
      width={800}
      height={600}
      onError={() => setFailed(true)}
    />
  );
}

function Draft({
  asset,
  library,
  onChange,
}: {
  asset: Asset;
  library: Library;
  onChange: (next: Asset) => void;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    let active = true;
    library
      .preview(asset.object_path)
      .then((src) => {
        if (active) setUrl(src);
      })
      .catch(() => {
        if (active) setUrl("");
      });
    return () => {
      active = false;
    };
  }, [open, asset.object_path, library]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const edits = projectDetails(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      await library.update(asset.id, edits.project, edits.category);
      onChange({ ...asset, ...edits });
      setOpen(false);
    } catch (error) {
      setError(message(error));
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!saving) {
          setOpen(next);
          setError("");
          setUrl(null);
        }
      }}
    >
      <DialogTrigger className={styles.card} aria-label={`Edit ${asset.original_name}`}>
        <span className={styles.thumb}>
          <Media asset={asset} src={asset.preview_url} />
        </span>
        <strong>{asset.project}</strong>
        <span>
          {categories[asset.category]} · {size(asset.size_bytes)}
        </span>
        <small>{asset.original_name}</small>
      </DialogTrigger>
      <DialogContent className={styles.detail}>
        <DialogTitle className="pr-8 text-xl font-bold">Edit draft</DialogTitle>
        <DialogDescription>
          {asset.original_name} · {size(asset.size_bytes)}
        </DialogDescription>
        <div className={styles.preview}>
          {url === null ? "Loading preview…" : <Media asset={asset} src={url} full />}
        </div>
        {url && (
          <a href={url} rel="noreferrer" target="_blank">
            Open original ↗
          </a>
        )}
        <form onSubmit={save} className={styles.stack}>
          <ProjectFields asset={asset} />
          {error && <p role="alert">{error}</p>}
          <Button disabled={saving} type="submit">
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type Pending = { file: File; issue: string | null; failure?: string };
function Uploader({
  library,
  busy,
  setBusy,
  onAdded,
}: {
  library: Library;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onAdded: (asset: Asset) => void;
}) {
  const [queue, setQueue] = useState<Pending[]>([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const hasError = queue.some((item) => item.issue);
  const retry = queue.some((item) => item.failure);
  function add(files: FileList | null) {
    const selected = Array.from(files ?? []);
    setStatus("");
    setQueue((prev) => {
      const next = prev.slice();
      for (const file of selected) {
        if (
          !next.some(
            (item) =>
              item.file.name === file.name &&
              item.file.size === file.size &&
              item.file.lastModified === file.lastModified,
          )
        ) {
          next.push({ file, issue: fileIssue(file) });
        }
      }
      return next;
    });
  }
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!queue.length || hasError || busy) return;
    const { project, category } = projectDetails(event.currentTarget);
    setBusy(true);
    const failed: Pending[] = [];
    for (const [index, item] of queue.entries()) {
      setProgress(0);
      setStatus(`Uploading ${index + 1} of ${queue.length} · ${item.file.name}`);
      try {
        onAdded(await library.upload(item.file, project, category, setProgress));
      } catch (error) {
        failed.push({ ...item, failure: message(error) });
      }
    }
    setQueue(failed);
    setBusy(false);
    const count = queue.length - failed.length;
    setStatus(
      `${count} ${count === 1 ? "file" : "files"} saved privately.${failed.length ? " Retry the remaining files." : ""}`,
    );
  }
  return (
    <form onSubmit={upload} className={styles.upload}>
      <fieldset disabled={busy} className={styles.stack}>
        <legend className="sr-only">Upload project files</legend>
        <ProjectFields />
        <label className={styles.picker}>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,video/mp4,video/quicktime,video/webm,.heic,.heif,.mov"
            aria-label="Choose photos and videos"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
          <strong>＋ Choose photos and videos</strong>
          <span>Up to 50 MB per file</span>
        </label>
        {!busy && queue.length > 0 && (
          <ul>
            {queue.map(({ file, issue, failure }) => (
              <li key={`${file.name}~${file.size}~${file.lastModified}`} className={styles.row}>
                <div>
                  {file.name} · {size(file.size)}
                  {(issue || failure) && <p role="alert">{issue || failure}</p>}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setQueue((q) => q.filter((i) => i.file !== file));
                    setStatus("");
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        {busy && <progress aria-label="File upload" value={progress} max={1} />}
        <Button type="submit" disabled={busy || !queue.length || hasError}>
          {busy ? "Uploading…" : retry ? "Retry uploads" : "Upload drafts"}
        </Button>
      </fieldset>
      <p role="status">{status}</p>
      {busy && <small>Keep this tab open until the upload finishes.</small>}
    </form>
  );
}

function Workspace({
  library,
  email,
  onExit,
}: {
  library: Library;
  email: string;
  onExit: () => void;
}) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    library
      .list()
      .then((items) => {
        if (active) setAssets(items);
      })
      .catch((error) => {
        if (active) setError(message(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [library]);
  async function exit() {
    setBusy(true);
    try {
      await library.signOut();
      onExit();
    } catch (error) {
      setError(message(error));
      setBusy(false);
    }
  }
  const shown = assets.filter((asset) =>
    [asset.project, asset.original_name, categories[asset.category]].some((text) =>
      text.toLowerCase().includes(filter.trim().toLowerCase()),
    ),
  );
  return (
    <>
      <header className={styles.row}>
        <Wordmark className={styles.mark} />
        <span className={styles.email}>{email}</span>
        <button type="button" onClick={exit} disabled={busy}>
          Sign out
        </button>
      </header>
      <div className={styles.lead}>
        <h1>Media library</h1>
        <p>Only invited editors can see these drafts.</p>
      </div>
      {error && (
        <p role="alert">
          {error}{" "}
          <button type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </p>
      )}
      <div className={styles.workspace}>
        {!loading && (
          <Uploader
            library={library}
            busy={busy}
            setBusy={setBusy}
            onAdded={(asset) => {
              setAssets((prev) => [asset, ...prev]);
              setFilter("");
            }}
          />
        )}
        <section aria-label="Private drafts" className={styles.collection}>
          <h2>Private drafts</h2>
          {assets.length > 0 && (
            <Input
              type="search"
              aria-label="Search drafts"
              placeholder="Search projects, files or categories"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          )}
          {loading ? (
            <p role="status">Loading drafts…</p>
          ) : shown.length > 0 ? (
            <div className={styles.grid}>
              {shown.map((asset) => (
                <Draft
                  key={asset.id}
                  asset={asset}
                  library={library}
                  onChange={(next) =>
                    setAssets((prev) => prev.map((a) => (a.id === next.id ? next : a)))
                  }
                />
              ))}
            </div>
          ) : (
            !error && (
              <p>
                {assets.length ? "No matching drafts." : "Your photos and videos will appear here."}
              </p>
            )
          )}
        </section>
      </div>
    </>
  );
}

export function Editor({ url, publishableKey }: { url: string; publishableKey: string }) {
  const library = useMemo(() => createLibrary(url, publishableKey), [url, publishableKey]);
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    let active = true;
    library
      .currentEmail()
      .then((user) => {
        if (active) setEmail(user);
      })
      .catch((error) => {
        if (active) setError(message(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [library]);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      setEmail(
        await library.signIn(String(form.get("email")).trim(), String(form.get("password"))),
      );
    } catch (error) {
      setError(message(error));
    } finally {
      setPending(false);
    }
  }
  return (
    <main className={styles.editor}>
      {email ? (
        <Workspace library={library} email={email} onExit={() => setEmail(null)} />
      ) : (
        <div className={styles.login}>
          <Wordmark className={styles.mark} />
          {loading ? (
            <p role="status">Opening media library…</p>
          ) : (
            <>
              <span className="eyebrow">Editor access</span>
              <h1>Media library</h1>
              <form onSubmit={login} className={styles.stack}>
                <label htmlFor="editor-email">
                  Email
                  <Input
                    id="editor-email"
                    name="email"
                    required
                    autoComplete="username"
                    type="email"
                    autoCapitalize="none"
                  />
                </label>
                <label htmlFor="editor-password">
                  Password
                  <Input
                    id="editor-password"
                    name="password"
                    required
                    type="password"
                    autoComplete="current-password"
                  />
                </label>
                {error && <p role="alert">{error}</p>}
                <Button type="submit" disabled={pending}>
                  {pending ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </main>
  );
}
