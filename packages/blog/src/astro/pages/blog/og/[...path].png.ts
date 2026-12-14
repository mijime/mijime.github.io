export const prerender = true;

import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";
import { renderOgImage } from "../../../../og/image";

export async function getStaticPaths() {
  const entries: CollectionEntry<"blog">[] = await getCollection("blog");
  return entries
    .filter((p) => !p.data.IsDraft && p.id.split("/").length === 3)
    .map((p) => {
      const [category, ym, slugMd] = p.id.split("/");
      const slug = slugMd.replace(/\.md$/u, "");
      return {
        params: { path: `${category}/${ym}/${slug}` },
        props: { entry: p },
      };
    });
}

export async function GET({ props }: { props: { entry: CollectionEntry<"blog"> } }) {
  const { entry } = props;
  const [category, ym] = entry.id.split("/");
  const png = await renderOgImage({
    title: entry.data.Title,
    description: entry.data.Description,
    category,
    tags: entry.data.Tags,
    date: (entry.data.CreatedAt ?? ym).slice(0, 10),
    siteName: (import.meta.env.BLOG_SITE_NAME as string | undefined) ?? "mijime",
    siteUrl: (import.meta.env.BLOG_SITE_URL as string | undefined) ?? "https://mijime.github.io",
  });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
