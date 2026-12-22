import {
  getEmDashCollection,
  getTaxonomyTerms,
  type TaxonomyTerm,
  type ContentEntry,
  type InferCollectionData,
} from "emdash";

import seed from "../../seed/seed.json";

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
