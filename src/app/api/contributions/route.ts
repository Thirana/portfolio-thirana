import { getCachedContributions } from "@/lib/get-cached-contributions";

export const dynamic = "force-dynamic";

/** Lets a home page saved on an earlier day catch up to today. */
export async function GET() {
  try {
    return Response.json(await getCachedContributions(), {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=300" },
    });
  } catch {
    return Response.json(
      { error: "Contributions are unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
