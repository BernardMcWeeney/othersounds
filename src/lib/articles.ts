import {
  decodeSlug,
  getEmDashCollection,
  getEmDashEntry,
  getMenu,
  getTaxonomyTerms,
  type TaxonomyTerm,
  type ContentEntry,
  type InferCollectionData,
} from "emdash";

import seed from "../../seed/seed.json";
import { guideLinks, homepageSections } from "./homepage";

export type Section = Pick<TaxonomyTerm, "slug" | "label" | "description">;
export type Article = ContentEntry<InferCollectionData<"posts">>;

export function published(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export async function articles(limit: number, category?: string, cursor?: string) {
  const result = await getEmDashCollection("posts", {
    limit,
    cursor,
    where: category ? { category } : undefined,
    orderBy: { published_at: "desc" },
  });
  if (result.error) throw result.error;
  return result;
}

export function imageUrl(image: Article["data"]["featured_image"]) {
  const key = image?.meta?.storageKey;
  return (
    image?.src || (key ? `/_emdash/api/media/file/${encodeURIComponent(String(key))}` : undefined)
  );
}

export async function homepage() {
  const [{ entries, hasMore }, menu, rotation, venues] = await Promise.all([
    articles(15),
    getMenu("featured"),
    getMenu("rotation"),
    getMenu("gig-guide"),
  ]);
  const slugs = (menu?.items ?? []).flatMap(({ url }) => {
    const slug = decodeSlug(url.match(/^\/posts\/([^/?#]+)\/?$/)?.[1]);
    return slug ? [slug] : [];
  });
  const selected = Promise.all(
    [...new Set(slugs)].slice(0, 3).map(async (slug) => {
      const recent = entries.find((post) => post.id === slug);
      if (recent) return recent;
      const { entry, error } = await getEmDashEntry("posts", slug);
      if (error) throw error;
      return entry;
    }),
  );

  // When the whole back catalogue fits on the first page, reuse those posts.
  async function section(slug: string) {
    if (hasMore) return (await articles(9, slug)).entries;
    return entries.filter((post) => post.data.terms?.category?.some((term) => term.slug === slug));
  }
  async function archive() {
    if (!hasMore) return entries.toReversed();
    const result = await getEmDashCollection("posts", {
      limit: 8,
      orderBy: { published_at: "asc" },
    });
    if (result.error) throw result.error;
    return result.entries;
  }
  const [picks, reviews, features, oldest] = await Promise.all([
    selected,
    section("reviews"),
    section("features"),
    archive(),
  ]);
  return {
    ...homepageSections(
      entries,
      picks.filter((post) => post !== null),
      reviews,
      features,
      oldest,
    ),
    tracks: guideLinks(rotation?.items ?? []),
    venues: guideLinks(venues?.items ?? []),
  };
}

export async function categories(): Promise<Section[]> {
  const tree = await getTaxonomyTerms("category", { includeCounts: false });
  function flatten(terms: TaxonomyTerm[]): TaxonomyTerm[] {
    return terms.flatMap((term) => [term, ...flatten(term.children ?? [])]);
  }
  // The initial EmDash schema can exist before the first-run wizard adds terms.
  return tree.length
    ? flatten(tree)
    : (seed.taxonomies.find((t) => t.name === "category")?.terms ?? []);
}
