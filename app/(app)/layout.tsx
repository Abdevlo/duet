import { ReminderWatcher } from "@/components/reminders/reminder-watcher";
import { Nav } from "@/components/shell/nav";
import { ACCENTS } from "@/lib/constants";
import { getContext, getUnreadCount } from "@/lib/data";
import { publicUser } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { me, partner } = await getContext();
  const unread = await getUnreadCount();
  return (
    <>
      <style>{`:root{--accent:${ACCENTS[me.prefs.accent] ?? ACCENTS.rose}}`}</style>
      <Nav me={publicUser(me)} partner={publicUser(partner)} unread={unread} />
      <ReminderWatcher />
      <main className="w-full px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-32 sm:px-6 lg:pt-8 lg:pr-8 lg:pb-10 lg:pl-[17rem]">
        {children}
      </main>
    </>
  );
}
