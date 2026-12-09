"use client";

import { FormEvent, useState } from "react";

export default function AdminAccountPage() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    if (form.get("newPassword") !== form.get("confirm")) {
      setMessage({ ok: false, text: "The new passwords do not match." });
      return;
    }
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: form.get("currentPassword"),
        newPassword: form.get("newPassword"),
      }),
    });
    setSaving(false);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      formEl.reset();
      setMessage({ ok: true, text: "Password changed." });
    } else {
      setMessage({ ok: false, text: data.error || "Could not change the password." });
    }
  }

  return (
    <div>
      <h1 className="font-display text-5xl tracking-[0.05em]">Account</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Change the admin password (at least 10 characters).</p>
      <form onSubmit={onSubmit} className="mt-8 grid max-w-md gap-4 border border-[var(--line)] bg-[var(--bg-elevated)] p-5">
        <label>
          <span className="admin-label">Current password</span>
          <input name="currentPassword" type="password" required autoComplete="current-password" className="admin-input" />
        </label>
        <label>
          <span className="admin-label">New password</span>
          <input name="newPassword" type="password" required minLength={10} autoComplete="new-password" className="admin-input" />
        </label>
        <label>
          <span className="admin-label">Repeat new password</span>
          <input name="confirm" type="password" required minLength={10} autoComplete="new-password" className="admin-input" />
        </label>
        {message && (
          <p className={`text-sm ${message.ok ? "text-[var(--neon)]" : "text-[var(--danger)]"}`}>{message.text}</p>
        )}
        <button type="submit" className="glow-btn" disabled={saving}>
          {saving ? "Saving..." : "Change Password"}
        </button>
      </form>
    </div>
  );
}
