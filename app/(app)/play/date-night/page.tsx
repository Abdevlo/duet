import type { Metadata } from "next";
import { BackLink } from "@/components/play/card";
import { DateWheel } from "@/components/play/date-wheel";
import { PageHeader } from "@/components/ui/display";
import { getContext } from "@/lib/data";
import { getSpins } from "@/lib/play/data";

export const metadata: Metadata = { title: "Date night" };

export default async function DateNightPage() {
  const { me } = await getContext();
  const spins = await getSpins();
  return (
    <>
      <BackLink />
      <PageHeader eyebrow="Let fate plan it" title="Date night" />
      <DateWheel spins={spins} timezone={me.prefs.timezone} />
    </>
  );
}
