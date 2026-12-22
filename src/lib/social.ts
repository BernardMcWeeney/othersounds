import type { SiteSettings } from "emdash";

// EmDash accepts free text. Only build profile URLs on the two known hosts.
export function socialProfiles(social: SiteSettings["social"]) {
  const instagram = social?.instagram
    ?.trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/?(?:[?#].*)?$/, "");
  const x = social?.twitter
    ?.trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?(?:x|twitter)\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/?(?:[?#].*)?$/, "");

  const profiles = [];
  if (instagram && /^(?!\.)(?!.*\.\.)(?!.*\.$)[\w.]{1,30}$/.test(instagram)) {
    profiles.push({
      icon: "instagram" as const,
      label: "Instagram",
      handle: instagram,
      url: `https://www.instagram.com/${instagram}/`,
    });
  }
  if (x && /^\w{1,15}$/.test(x)) {
    profiles.push({ icon: "x" as const, label: "X", handle: x, url: `https://x.com/${x}` });
  }
  return profiles;
}
