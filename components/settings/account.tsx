"use client";
import { IconKey, IconLogout } from "@tabler/icons-react";
import { useState, useTransition } from "react";
import { logout } from "@/app/login/actions";
import { changePassword } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { Sheet } from "@/components/ui/sheet";
import { removeSubscription } from "./push-client";
import { Section } from "./section";

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const { run, pending } = useAction();
  const fields = [
    { key: "current", label: "Current password", auto: "current-password" },
    { key: "next", label: "New password (8 characters or more)", auto: "new-password" },
    { key: "confirm", label: "Repeat new password", auto: "new-password" },
  ] as const;
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      if (!form.current) return setError("Enter your current password.");
      if (form.next.length < 8) return setError("Use at least 8 characters.");
      if (form.next !== form.confirm) return setError("The new passwords don't match.");
      run(() => changePassword({ current: form.current, next: form.next }), {
        success: "Password changed. Other devices were signed out.", onSuccess: onDone, onError: setError,
      });
    }}>
      {fields.map((f) => (
        <label key={f.key} className="block">
          <span className="label">{f.label}</span>
          <input type="password" className="field" autoComplete={f.auto} maxLength={200} value={form[f.key]}
            onChange={(e) => { setError(""); setForm((x) => ({ ...x, [f.key]: e.target.value })); }} />
        </label>
      ))}
      {error && <p role="alert" className="text-sm font-medium text-coral">{error}</p>}
      <Button type="submit" size="lg" className="w-full" loading={pending}>Change password</Button>
    </form>
  );
}

export function Account() {
  const [open, setOpen] = useState(false);
  const [leaving, startLeaving] = useTransition();
  return (
    <Section emoji="🗝️" title="Account">
      <div className="flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => setOpen(true)}><IconKey size={16} />Change password</Button>
        <Button variant="danger" loading={leaving} onClick={() => startLeaving(async () => {
          // A signed-out device should stop receiving this account's notifications; never block sign-out on it.
          await removeSubscription().catch(() => {});
          await logout();
        })}>
          <IconLogout size={16} />Sign out
        </Button>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="New password">
        <PasswordForm onDone={() => setOpen(false)} />
      </Sheet>
    </Section>
  );
}
