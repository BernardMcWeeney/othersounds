import type { Article } from "./articles";

type MenuLink = { label: string; url: string };

export function guideLinks(items: MenuLink[]) {
  return items.flatMap(({ label, url }) => {
    if (!/^https:\/\//i.test(url) || !URL.canParse(url) || !label.trim()) return [];
    const [name, detail] = label.split(/\s+[—–-]\s+(.+)/);
    return [{ name: name.trim(), detail: detail?.trim(), url }];
  });
}

// Use the playlist link in the published Feature, never arbitrary embed HTML.
export function playlistId(post: Article) {
  for (const block of post.data.content ?? []) {
    if (!Array.isArray(block.markDefs)) continue;
    for (const mark of block.markDefs) {
      if (mark?._type !== "link" || typeof mark.href !== "string") continue;
      const match = mark.href.match(
        /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([a-zA-Z0-9]{22})\/?(?:[?#].*)?$/,
      );
      if (match) return match[1];
    }
  }
}

export function homepageSections(
  recent: Article[],
  picks: Article[],
  reviews: Article[],
  features: Article[] = [],
  oldest: Article[] = [],
  today = new Date(),
) {
  const slides: Article[] = [];
  const shown = new Set<string>();
  function addSlide(article: Article) {
    if (slides.length === 3 || !article.data.featured_image || shown.has(article.id)) return;
    slides.push(article);
    shown.add(article.id);
  }
  picks.forEach(addSlide);

  // The editor's pins come first. Give the playlist and an older story their
  // own space before filling the remaining slides from recent coverage.
  let playlist: { post: Article; id: string } | undefined;
  for (const post of features) {
    if (shown.has(post.id)) continue;
    const id = playlistId(post);
    if (id) {
      playlist = { post, id };
      break;
    }
  }

  const cutoff = new Date(today);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
  let archive = oldest.find(
    ({ id, data }) =>
      !shown.has(id) &&
      id !== playlist?.post.id &&
      data.publishedAt &&
      data.publishedAt <= cutoff &&
      (data.featured_image || data.cover_art),
  );

  const candidates = recent.filter(
    (post) => post.id !== archive?.id && post.id !== playlist?.post.id,
  );
  // A press photograph can be shared across several reviews.
  for (const post of candidates) {
    if (post.data.featured_image?.id !== archive?.data.featured_image?.id) addSlide(post);
  }
  candidates.forEach(addSlide);
  recent.forEach(addSlide);
  if (archive && shown.has(archive.id)) archive = undefined;
  if (playlist && shown.has(playlist.post.id)) playlist = undefined;
  if (archive) shown.add(archive.id);
  if (playlist) shown.add(playlist.post.id);

  const sleeves = reviews.filter((post) => post.data.cover_art && !shown.has(post.id)).slice(0, 4);
  const records = sleeves.length >= 2 ? sleeves : [];
  for (const post of records) shown.add(post.id);
  const latest = recent.filter((post) => !shown.has(post.id)).slice(0, 6);
  return { slides, latest, records, archive, playlist };
}
