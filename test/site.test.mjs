import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import seed from "../seed/seed.json" with { type: "json" };
import { matches, setupToken, validSetupToken, lifetime } from "../src/lib/setup.ts";
import { homepageSections } from "../src/lib/homepage.ts";
import { socialProfiles } from "../src/lib/social.ts";

test("the starter contains just the editorial schema and no imported content", () => {
  assert.equal(seed.settings.title, "Other Sounds");
  assert.deepEqual(
    seed.collections.map(({ slug }) => slug),
    ["posts", "pages"],
  );
  assert.deepEqual(
    seed.collections.map((c) => c.fields.map((f) => f.slug)),
    [
      ["title", "excerpt", "featured_image", "content", "short_title", "cover_art", "rating"],
      ["title", "content"],
    ],
  );
  assert.equal(seed.content, undefined);
  assert.equal(seed.bylines, undefined);
  assert.equal(seed.relations, undefined);
});

test("review scores and artwork are optional for ordinary articles", () => {
  const fields = seed.collections[0].fields;
  const rating = fields.find((field) => field.slug === "rating");
  assert.equal(rating.type, "number");
  assert.deepEqual(rating.validation, { min: 0, max: 10 });
  assert.equal(fields.find((field) => field.slug === "cover_art").type, "image");
  assert.deepEqual(
    fields.filter((field) => field.required).map((field) => field.slug),
    ["title"],
  );
});

test("each navigation link is backed by a page or a configured category", () => {
  const menu = seed.menus.find((m) => m.name === "primary");
  const terms = seed.taxonomies.find((t) => t.name === "category").terms;
  const paths = ["/", ...terms.map(({ slug }) => "/category/" + slug), "/posts", "/about"];
  assert.deepEqual(
    menu.items.map((i) => i.url),
    paths,
  );
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(existsSync(new URL("../src/pages/about.astro", import.meta.url)));
  assert.deepEqual(seed.menus.find((menu) => menu.name === "featured").items, []);
  for (const name of [
    "stage.webp",
    "sections/live.webp",
    "sections/interviews.webp",
    "sections/reviews.webp",
    "othersounds.svg",
  ]) {
    assert.ok(existsSync(new URL("../public/" + name, import.meta.url)));
  }
});

test("EmDash social fields accept handles or profile links and allow either link to be removed", () => {
  const expected = ["https://www.instagram.com/othersounds.ie/", "https://x.com/othersoundsie"];
  const links = (settings) => socialProfiles(settings).map(({ url }) => url);
  assert.deepEqual(links(seed.settings.social), expected);
  assert.deepEqual(links({ instagram: " @othersounds.ie ", twitter: "@othersoundsie" }), expected);
  assert.deepEqual(links({ instagram: expected[0] + "?igsh=abc", twitter: expected[1] }), expected);
  assert.deepEqual(links({ instagram: "", twitter: "https://twitter.com/othersoundsie/" }), [
    expected[1],
  ]);
  assert.deepEqual(links({ instagram: "new.name", twitter: "" }), [
    "https://www.instagram.com/new.name/",
  ]);
  assert.deepEqual(links({ instagram: "   ", twitter: "" }), []);
  assert.deepEqual(links({ instagram: "https://fake.example/other", twitter: "other.sounds" }), []);
  assert.deepEqual(links({ instagram: "javascript:alert(1)", twitter: "name/status/2" }), []);
});

test("the homepage honours the editor's order, fills empty slots, and shows each story once", () => {
  const article = (id) => ({ id, data: { featured_image: { id }, cover_art: { id } } });
  const older = article("pinned");
  const plain = { id: "plain", data: {} };
  const recent = Array.from({ length: 12 }, (_, i) => article(String(i)));
  const { slides, latest, records } = homepageSections(
    [plain, ...recent],
    [older, recent[2], plain, older],
    [older, ...recent],
  );
  const ids = (posts) => posts.map(({ id }) => id);
  assert.deepEqual(ids(slides), ["pinned", "2", "0"]);
  assert.deepEqual(ids(records), ["1", "3", "4", "5"]);
  assert.deepEqual(ids(latest), ["plain", "6", "7", "8", "9", "10"]);
});

test("empty, text-only and single-review homepages retain the archive and latest stories", () => {
  const empty = { slides: [], latest: [], records: [] };
  const plain = { id: "plain", data: {} };
  const review = { id: "review", data: { cover_art: { id: "sleeve" } } };
  assert.deepEqual(homepageSections([], [], []), empty);
  assert.deepEqual(homepageSections([plain, review], [], [review]), {
    ...empty,
    latest: [plain, review],
  });
});

test("registration only accepts the matching unexpired owner session", () => {
  const key = "local-test-key";
  const token = setupToken(key);
  assert.ok(matches(key, key));
  assert.ok(!matches(key, "another"));
  assert.ok(validSetupToken(token, key));
  assert.ok(!validSetupToken(token, "wrong-key"));
  assert.ok(!validSetupToken(token + "x", key));
  assert.ok(!validSetupToken(setupToken(key, Date.now() - 1), key));
  assert.ok(!validSetupToken("", key));
  assert.equal(lifetime, 1800);
  assert.match(
    readFileSync(new URL("../src/middleware.ts", import.meta.url), "utf8"),
    /OTHERSOUNDS_SETUP_KEY/,
  );
});
