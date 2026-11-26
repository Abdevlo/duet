"use client";
import { IconBellRinging, IconSend } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { hasPushSubscription, sendTestPush, subscribePush } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import type { ActionResult } from "@/lib/result";
import { createSubscription, currentSubscription, pushSupported, removeSubscription } from "./push-client";
import { Section } from "./section";

type Status = "loading" | "unsupported" | "blocked" | "off" | "on";

async function enable(publicKey: string): Promise<ActionResult> {
  if ((await Notification.requestPermission()) !== "granted") return { ok: false, error: "Notifications weren't allowed in your browser." };
  try {
    const { endpoint, keys } = (await createSubscription(publicKey)).toJSON();
    return await subscribePush({ endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
  } catch {
    return { ok: false, error: "This browser couldn't set up notifications." };
  }
}

export function Notifications({ publicKey }: { publicKey: string | null }) {
  const [status, setStatus] = useState<Status>("loading");
  const { run, pending } = useAction();
  const test = useAction();

  useEffect(() => {
    if (!publicKey) return;
    if (!pushSupported()) return setStatus("unsupported");
    if (Notification.permission === "denied") return setStatus("blocked");
    currentSubscription()
      .then(async (s) => {
        const mine = s ? await hasPushSubscription({ endpoint: s.endpoint }) : null;
        setStatus(mine?.ok && mine.data ? "on" : "off");
      })
      .catch(() => setStatus("off"));
  }, [publicKey]);

  return (
    <Section emoji="🔔" title="Notifications" hint="Reminders on this device, even when Duet is closed.">
      {!publicKey ? (
        <p className="rounded-2xl bg-sun px-4 py-3 text-sm">Push notifications aren&apos;t set up on the server yet. In-app reminders still work while Duet is open.</p>
      ) : status === "loading" ? (
        <div role="status" aria-label="Checking notifications" className="skeleton h-11" />
      ) : status === "unsupported" ? (
        <p className="rounded-2xl bg-sun px-4 py-3 text-sm">This browser doesn&apos;t support push. On iPhone, add Duet to your Home Screen first, then open it from there.</p>
      ) : status === "blocked" ? (
        <p className="rounded-2xl bg-sun px-4 py-3 text-sm">Notifications are blocked. Allow them for this site in your browser settings, then reload.</p>
      ) : status === "off" ? (
        <Button loading={pending} onClick={() => run(() => enable(publicKey), { success: "Notifications are on", onSuccess: () => setStatus("on") })}>
          <IconBellRinging size={17} />Turn on notifications
        </Button>
      ) : (
        <div>
          <p className="mb-3 flex items-center gap-2 text-sm font-medium"><span className="size-2.5 rounded-full bg-emerald-500" />On for this device</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="soft" loading={test.pending} onClick={() => test.run(() => sendTestPush(), { success: "Test sent" })}>
              <IconSend size={16} />Send a test
            </Button>
            <Button variant="ghost" loading={pending} onClick={() => run(removeSubscription, { success: "Notifications are off", onSuccess: () => setStatus("off") })}>
              Turn off
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}
