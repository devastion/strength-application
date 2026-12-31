import { MetadataRoute } from "next";

// Required by `output: "export"` since Next.js 15.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://strength-application.devastion.com/sitemap.xml",
  };
}
