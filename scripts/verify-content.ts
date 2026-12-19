import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { pages } from "../content/pages";
import { services, service, divisions } from "../content/catalogue";
import { demos, goals } from "../content/workflows";
import { industries, articles } from "../content/editorial";
import { possibleDate } from "../content/booking";
assert.equal(services.length, 23);
assert.equal(divisions.length, 6);
assert.equal(industries.length, 6);
assert.equal(new Set(services.map((s) => s.id)).size, 23);
for (const d of divisions) assert(existsSync("public/" + d.art + ".webp"));
for (const s of services) {
  assert(divisions[s.group] && demos[s.demo]);
  assert(
    pages["services/" + s.id] && s.first && s.example && s.metric && s.ongoing,
  );
}
for (const goal of goals) for (const id of goal.slice(2)) assert(service(id));
for (const item of [...articles, ...industries])
  for (const id of item.related) assert(service(id));
for (const item of demos) assert(service(item.service));
assert.equal(possibleDate("2026-02-30"), false);
assert.equal(possibleDate("2099-02-01"), false);
assert.equal(possibleDate("2099-02-02"), true);
console.log(
  "Verified " +
    (1 + Object.keys(pages).length) +
    " public-facing routes, all service references, visual assets and weekday validation.",
);

import { scrollFrame } from "../lib/frame";
for (const name of new Set([
  "architecture",
  ...divisions.map((d) => d.art),
  ...articles.map((a) => a.art),
])) {
  for (const ext of ["mp4", "webp"])
    assert(existsSync("public/motion/" + name + "." + ext));
}
const heroFrame = (y: number) => scrollFrame(0, 1150, 900, y, 4200, 108);
assert.deepEqual(
  [0, 10, 110, 550, 550, 110, 10, 0].map(heroFrame),
  [0, 1, 11, 55, 55, 11, 1, 0],
);
assert.equal(heroFrame(-40), 0);
assert.equal(heroFrame(2000), 107);
const cardFrame = (y: number) => scrollFrame(1800, 2250, 800, y, 1950, 96);
assert.equal(cardFrame(1000), 0);
assert.equal(cardFrame(1475), 48);
assert.equal(cardFrame(1950), 95);
assert.equal(scrollFrame(100, 400, 820, 0, 0, 96), 0);
console.log(
  "Verified four motion sets and mapping for slow, fast, paused, reversed and clamped scroll.",
);
