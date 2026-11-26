import type { Metadata } from "next";
import { AchievementGrid } from "@/components/play/achievements";
import { BackLink } from "@/components/play/card";
import { PageHeader, Ring } from "@/components/ui/display";
import { getAchievements } from "@/lib/play/data";

export const metadata: Metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const badges = await getAchievements();
  const unlocked = badges.filter((b) => b.unlocked).length;
  return (
    <>
      <BackLink />
      <PageHeader eyebrow={`${unlocked} of ${badges.length} unlocked`} title="Achievements"
        action={<Ring value={unlocked / badges.length} size={64} stroke={7}><span className="text-sm font-semibold">{unlocked}</span></Ring>} />
      <AchievementGrid items={badges} />
    </>
  );
}
