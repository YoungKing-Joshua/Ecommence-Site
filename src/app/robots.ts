import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/email";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/cart", "/order/", "/wishlist"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}