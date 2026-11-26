"use client";
import { Button } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/display";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState emoji="🥀" title="Something went wrong" action={<Button onClick={reset}>Try again</Button>}>
      Your data is safe. Please try loading this page again.
    </EmptyState>
  );
}
