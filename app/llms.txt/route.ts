import { buildLlmsTxt } from "@/lib/llms";

/** Nothing here reads the request, so it is baked at build time like robots.txt. */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
