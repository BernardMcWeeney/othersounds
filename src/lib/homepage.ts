import type { Article } from "./articles";

// Keep the order chosen in EmDash, even for articles outside the latest page.
export function homepageSections(recent: Article[], picks: Article[], reviews: Article[]) {
  const shown = new Set<string>();
  const slides: Article[] = [];
  for (const article of [...picks, ...recent]) {
    if (!article.data.featured_image || shown.has(article.id)) continue;
    shown.add(article.id);
    slides.push(article);
    if (slides.length === 3) break;
  }

  const sleeves = reviews.filter((post) => post.data.cover_art && !shown.has(post.id)).slice(0, 4);
  // A single sleeve belongs in the ordinary grid until there's a row of reviews.
  const records = sleeves.length >= 2 ? sleeves : [];
  for (const post of records) shown.add(post.id);
  const latest = recent.filter((post) => !shown.has(post.id)).slice(0, 6);
  return { slides, latest, records };
}
