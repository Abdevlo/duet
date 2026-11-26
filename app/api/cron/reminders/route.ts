import { createHash, timingSafeEqual } from "node:crypto";
import { pushDueReminders } from "@/lib/cron";

export const dynamic = "force-dynamic";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** GET with `Authorization: Bearer $CRON_SECRET`. Add `?mode=daily` when called only once a day. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const daily = new URL(request.url).searchParams.get("mode") === "daily";
  return Response.json(await pushDueReminders(daily));
}
