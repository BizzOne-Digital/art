"use client";

import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";

const fields: { key: keyof SiteSettings; label: string; textarea?: boolean; hint?: string }[] = [
  { key: "siteName", label: "Site name" },
  { key: "email", label: "Contact email" },
  { key: "phone", label: "Phone" },
  { key: "headline", label: "Main headline" },
  { key: "tagline", label: "Tagline (footer and sharing text)", textarea: true },
  { key: "disclaimer", label: "Top disclaimer bar text", textarea: true },
  { key: "heroExternalLabel", label: "Shop button label (home hero)" },
  { key: "heroExternalUrl", label: "Shop button link (home hero)" },
  { key: "musicUrl", label: "Background music link", hint: "Spotify or audio URL." },
  { key: "videoUrl", label: "Video link" },
  { key: "introVideoUrl", label: "Intro page video link", hint: "Video file (.mp4) shown on the first intro screen. Leave empty to keep the current video. Large files cannot be uploaded here; send the file to your developer or paste a hosted link." },
  { key: "introFactsText", label: "Intro page Fitness Facts", textarea: true, hint: "Leave empty to keep the current facts. Separate each fact with a line containing only ---. Start a fact with # to give it a bold heading line." },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/site")
      .then((r) => r.json())
      .then((d) => !cancelled && setSettings(d.settings))
      .catch(() => !cancelled && setMessage({ ok: false, text: "Failed to load." }));
    return () => {
      cancelled = true;
    };
  }, []);

  async function save() {
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/site/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    setSaving(false);
    setMessage(
      res.ok
        ? { ok: true, text: "Saved. The website now shows these changes." }
        : { ok: false, text: "Save failed. Please try again." }
    );
  }

  if (!settings) return <p className="text-[var(--muted)]">Loading…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-[0.05em]">Site Settings</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Site-wide text and links. Page text and images are edited under Pages.
          </p>
        </div>
        <button type="button" className="glow-btn" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
      {message && (
        <p className={`mt-3 text-sm ${message.ok ? "text-[var(--neon)]" : "text-[var(--danger)]"}`}>
          {message.text}
        </p>
      )}
      <div className="mt-8 grid gap-4 border border-[var(--line)] bg-[var(--bg-elevated)] p-5">
        {fields.map((f) => (
          <label key={f.key}>
            <span className="admin-label">{f.label}</span>
            {f.textarea ? (
              <textarea
                className="admin-input min-h-24"
                value={settings[f.key] ?? ""}
                onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
              />
            ) : (
              <input
                className="admin-input"
                value={settings[f.key] ?? ""}
                onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
              />
            )}
            {f.hint && <span className="text-[11px] text-[var(--muted)]">{f.hint}</span>}
          </label>
        ))}
      </div>
    </div>
  );
}
