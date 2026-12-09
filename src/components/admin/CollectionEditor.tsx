"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ImageField, type UploadFolder } from "@/components/admin/ImageField";

export type FieldDef<T> = {
  key: keyof T & string;
  label: string;
  type: "text" | "textarea" | "image" | "checkbox" | "lines";
  folder?: UploadFolder;
  hint?: string;
};

type Item = { id: string } & Record<string, unknown>;

/**
 * Generic admin editor for a list of records (pricing plans, programs, services,
 * testimonials). Loads from /api/site, saves the whole list to /api/site/update.
 */
export function CollectionEditor<T extends Item>({
  title,
  intro,
  collection,
  fields,
  newItem,
  itemLabel,
}: {
  title: string;
  intro: string;
  collection: "pricing" | "services" | "programs" | "testimonials";
  fields: FieldDef<T>[];
  newItem: () => T;
  itemLabel: (item: T) => string;
}) {
  const [items, setItems] = useState<T[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/site")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setItems((data[collection] as T[]) ?? []);
      })
      .catch(() => !cancelled && setMessage({ ok: false, text: "Failed to load." }));
    return () => {
      cancelled = true;
    };
  }, [collection]);

  function patch(index: number, change: Partial<T>) {
    setItems((list) => list!.map((it, i) => (i === index ? { ...it, ...change } : it)));
  }

  function move(index: number, dir: -1 | 1) {
    setItems((list) => {
      const next = [...list!];
      const target = index + dir;
      if (target < 0 || target >= next.length) return next;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save() {
    if (!items) return;
    setSaving(true);
    setMessage(null);
    // Drop blank lines from list fields before saving.
    const cleaned = items.map((it) => {
      const copy: Record<string, unknown> = { ...it };
      for (const f of fields) {
        if (f.type === "lines" && Array.isArray(copy[f.key])) {
          copy[f.key] = (copy[f.key] as string[]).map((l) => l.trim()).filter(Boolean);
        }
      }
      return copy;
    });
    const res = await fetch("/api/site/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [collection]: cleaned }),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setItems(data[collection] as T[]);
      setMessage({ ok: true, text: "Saved. The website now shows these changes." });
    } else {
      setMessage({ ok: false, text: "Save failed. Please try again." });
    }
  }

  if (!items) return <p className="text-[var(--muted)]">Loading…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-[0.05em]">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{intro}</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setItems((l) => [...l!, newItem()])}
          >
            <Plus size={16} /> Add
          </button>
          <button type="button" className="glow-btn" onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
      {message && (
        <p className={`mt-3 text-sm ${message.ok ? "text-[var(--neon)]" : "text-[var(--danger)]"}`}>
          {message.text}
        </p>
      )}

      <div className="mt-8 space-y-6">
        {items.length === 0 && (
          <p className="text-sm text-[var(--muted)]">Nothing here yet. Use Add to create the first one.</p>
        )}
        {items.map((item, index) => (
          <div key={item.id} className="border border-[var(--line)] bg-[var(--bg-elevated)] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--neon)]">
                {index + 1}. {itemLabel(item) || "Untitled"}
              </p>
              <div className="flex gap-2">
                <button type="button" aria-label="Move up" className="ghost-btn !px-2 !py-1" onClick={() => move(index, -1)}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" aria-label="Move down" className="ghost-btn !px-2 !py-1" onClick={() => move(index, 1)}>
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Delete"
                  className="ghost-btn !px-2 !py-1 text-[var(--danger)]"
                  onClick={() => {
                    if (confirm("Delete this item? It is removed when you save.")) {
                      setItems((l) => l!.filter((_, i) => i !== index));
                    }
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid gap-4">
              {fields.map((f) => {
                const raw = item[f.key];
                if (f.type === "image") {
                  return (
                    <ImageField
                      key={f.key}
                      label={f.label}
                      folder={f.folder ?? "misc"}
                      value={String(raw ?? "")}
                      onChange={(url) => patch(index, { [f.key]: url } as Partial<T>)}
                    />
                  );
                }
                if (f.type === "checkbox") {
                  return (
                    <label key={f.key} className="flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(raw)}
                        onChange={(e) => patch(index, { [f.key]: e.target.checked } as Partial<T>)}
                      />
                      {f.label}
                    </label>
                  );
                }
                if (f.type === "lines") {
                  const lines = Array.isArray(raw) ? (raw as string[]) : [];
                  return (
                    <label key={f.key}>
                      <span className="admin-label">{f.label}</span>
                      <textarea
                        className="admin-input min-h-32"
                        value={lines.join("\n")}
                        onChange={(e) =>
                          patch(index, { [f.key]: e.target.value.split("\n") } as Partial<T>)
                        }
                      />
                      <span className="text-[11px] text-[var(--muted)]">{f.hint ?? "One per line."}</span>
                    </label>
                  );
                }
                return (
                  <label key={f.key}>
                    <span className="admin-label">{f.label}</span>
                    {f.type === "textarea" ? (
                      <textarea
                        className="admin-input min-h-24"
                        value={String(raw ?? "")}
                        onChange={(e) => patch(index, { [f.key]: e.target.value } as Partial<T>)}
                      />
                    ) : (
                      <input
                        className="admin-input"
                        value={String(raw ?? "")}
                        onChange={(e) => patch(index, { [f.key]: e.target.value } as Partial<T>)}
                      />
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
