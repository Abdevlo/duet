"use client";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { createContext, useCallback, useContext, useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/result";

type Toast = { id: number; text: string; tone: "success" | "error" };
const ToastContext = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const push = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = ++next.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <ToastContext.Provider value={push}>
        {children}
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[100] flex flex-col items-center gap-2 px-4">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div key={t.id} role="status" initial={{ opacity: 0, y: -24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}
                className="flex items-center gap-2.5 rounded-full bg-plum py-2.5 pr-5 pl-3 text-sm text-white">
                <span className={`grid size-6 place-items-center rounded-full ${t.tone === "error" ? "bg-coral" : "bg-emerald-500"}`}>
                  {t.tone === "error" ? <IconAlertCircle size={14} /> : <IconCheck size={14} />}
                </span>
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </MotionConfig>
  );
}

/**
 * Run a server action with pending state and toasts.
 *   const { run, pending } = useAction();
 *   run(() => saveThing(input), { success: "Saved", onSuccess: (data) => close() });
 */
export function useAction() {
  const toast = useToast();
  const [pending, start] = useTransition();
  const run = useCallback(
    <T,>(call: () => Promise<ActionResult<T>>, opts: { success?: string; onSuccess?: (data: T) => void; onError?: (error: string) => void } = {}) => {
      start(async () => {
        try {
          const r = await call();
          if (r.ok) {
            if (opts.success) toast(opts.success);
            opts.onSuccess?.(r.data);
          } else {
            toast(r.error, "error");
            opts.onError?.(r.error);
          }
        } catch (e) {
          // Let Next.js redirects (expired session) propagate.
          if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw e;
          toast("Couldn't reach the server. Check your connection.", "error");
          opts.onError?.("network");
        }
      });
    },
    [toast],
  );
  return { run, pending };
}
