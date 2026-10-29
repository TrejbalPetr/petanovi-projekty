import { buildRssResponse } from "@/lib/rss";

export const dynamic = "force-static";

export function GET() {
  return buildRssResponse("en");
}
