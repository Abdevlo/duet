import Link from "next/link";
import { EmptyState } from "@/components/ui/display";

export default function NotFound() {
  return (
    <main className="w-full p-6">
      <EmptyState emoji="🧭" title="Page not found" action={<Link href="/" className="font-medium underline">Back home</Link>} />
    </main>
  );
}
