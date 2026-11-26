"use client";
import { motion } from "motion/react";
import { deletePeriod } from "@/app/(app)/calendar/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";

export function DeleteConfirm({ id, onDone }: { id: number; onDone: () => void }) {
  const { run, pending } = useAction();
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
      <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="text-sm font-medium">Delete this period for good?</p>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={onDone}>Keep</Button>
          <Button size="sm" variant="danger" loading={pending} onClick={() => run(() => deletePeriod({ id }), { success: "Period deleted", onSuccess: onDone })}>Delete</Button>
        </div>
      </div>
    </motion.div>
  );
}
