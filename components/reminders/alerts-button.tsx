"use client";
import { IconBellRinging } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/controls";
import { useToast } from "@/components/ui/providers";

/** Offers browser alerts while the app is open. Hidden once decided or when unsupported. */
export function AlertsButton() {
  const [ask, setAsk] = useState(false);
  const toast = useToast();
  useEffect(() => setAsk("Notification" in window && Notification.permission === "default"), []);
  if (!ask) return null;
  return (
    <div className="flex items-center gap-3 rounded-4xl bg-lilac p-4">
      <IconBellRinging aria-hidden className="shrink-0 text-accent" />
      <p className="flex-1 text-sm font-medium">Get an alert when a reminder is due while Duet is open.</p>
      <Button size="sm" onClick={async () => {
        const result = await Notification.requestPermission();
        setAsk(result === "default");
        if (result === "granted") toast("Alerts are on");
        else if (result === "denied") toast("Alerts are blocked in your browser settings.", "error");
      }}>Allow</Button>
    </div>
  );
}
