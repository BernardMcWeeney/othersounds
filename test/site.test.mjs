import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import seed from "../seed/seed.json" with { type: "json" };
import { matches, setupToken, validSetupToken, lifetime } from "../src/lib/setup.ts";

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
  const paths = ["/", ...terms.map(({ slug }) => "/category/" + slug), "/posts"];
  assert.deepEqual(
    menu.items.map((i) => i.url),
    paths,
  );
  assert.equal(new Set(paths).size, paths.length);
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
