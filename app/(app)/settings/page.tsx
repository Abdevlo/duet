import type { Metadata } from "next";
import { IconDownload } from "@tabler/icons-react";
import { CycleSettings } from "@/components/settings/cycle-settings";
import { LookAndTime } from "@/components/settings/look-and-time";
import { Notifications } from "@/components/settings/notifications";
import { PetName } from "@/components/settings/pet-name";
import { Privacy } from "@/components/settings/privacy";
import { Profile } from "@/components/settings/profile";
import { Account } from "@/components/settings/account";
import { Section } from "@/components/settings/section";
import { PageHeader } from "@/components/ui/display";
import { getContext } from "@/lib/data";
import { pushConfigured } from "@/lib/push";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { me, partner } = await getContext();
  const { prefs } = me;
  const zones = [...new Set([prefs.timezone, "UTC", ...Intl.supportedValuesOf("timeZone")])].sort();

  return (
    <>
      <PageHeader eyebrow="Make it yours" title="Settings" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <Profile role={me.role} name={me.name} />
          {me.role === "him" && <PetName petName={prefs.petName} partnerName={partner.name} />}
          <LookAndTime accent={prefs.accent} timezone={prefs.timezone} weekStartsMonday={prefs.weekStartsMonday} zones={zones} />
          {me.role === "her" && (
            <CycleSettings defaultCycle={prefs.defaultCycle} defaultPeriod={prefs.defaultPeriod} lutealLength={prefs.lutealLength} />
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <Privacy partnerName={partner.name} shareDetails={prefs.shareDetails} shareNotes={prefs.shareNotes} />
          <Notifications publicKey={pushConfigured() ? process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY! : null} />
          <Section emoji="📦" title="Your data" hint="A JSON copy of what you've added. Your partner's private entries are never included.">
            <a href="/api/export" download className="inline-flex h-11 items-center gap-2 rounded-full bg-accent/10 px-5 font-medium transition hover:bg-accent/20 active:scale-95">
              <IconDownload size={17} />Export my data
            </a>
          </Section>
          <Account />
        </div>
      </div>
    </>
  );
}
