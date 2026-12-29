import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const disallow = ["/admin", "/api/", "/docforclient", "/docforreview"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Search and citation crawlers are separate from model-training crawlers.
      { userAgent: "OAI-SearchBot", allow: "/", disallow },
      { userAgent: "Claude-SearchBot", allow: "/", disallow },
      { userAgent: "PerplexityBot", allow: "/", disallow },
      { userAgent: "Googlebot", allow: "/", disallow },
      { userAgent: "Bingbot", allow: "/", disallow },
      // Align with the existing Cloudflare managed no-training policy.
      { userAgent: ["GPTBot", "ClaudeBot", "CCBot"], disallow: "/" },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
