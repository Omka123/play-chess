import { PUBLIC_ROUTES } from "@/lib/publicRoutes";
import { siteUrl } from "@/lib/site";
export default function sitemap() {
  const base = siteUrl();
  if (!base) return [];
  return PUBLIC_ROUTES
    .map((path) => ({ url: `${base}${path}` }));
}
