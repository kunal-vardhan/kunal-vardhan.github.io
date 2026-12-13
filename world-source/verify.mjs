import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { FontLoader, TextGeometry } from "three-stdlib";
import {
  at,
  path,
  cameraAt,
  configurePath,
  hoops,
  typography,
  letterPose,
  progress,
  project,
  cardGeometry,
} from "./journey.mjs";
const source = await readFile("../index.html", "utf8");
const previous = execFileSync("git", ["show", "76864a2:index.html"], {
  encoding: "utf8",
});
const links = (s) =>
  new Set(Array.from(s.matchAll(/<a\b[^>]*href="([^"]+)"/g), (m) => m[1]));
const current = links(source);
for (const href of links(previous))
  assert.ok(current.has(href), "Missing link " + href);
const images = (s) =>
  new Set(Array.from(s.matchAll(/<img\b[^>]*src="([^"]+)"/g), (m) => m[1]));
for (const img of images(previous))
  assert.ok(images(source).has(img), "Missing image " + img);
for (let local of source.matchAll(/(?:src|href)="(\/[^"#?]+)/g))
  await access(".." + decodeURI(local[1]));
assert.equal((source.match(/class="stop"/g) || []).length, 7);
assert.equal((source.match(/class="sample"/g) || []).length, 3);
assert.equal((source.match(/class="feedback-panel"/g) || []).length, 3);
assert.match(source, /<strong>5<\/strong><span>years of experience/);
assert.match(source, /<strong>70\+<\/strong>/);
assert.doesNotMatch(source, /10\+ clients|4\.5 years/);
console.log(
  "Homepage checks passed for original links, images, counts and local references.",
);
const data = JSON.parse(
  await readFile("../world-assets/gentilis-regular.json", "utf8"),
);
const font = new FontLoader().parse(data);
const chars = new Set();
assert.ok(path.isCatmullRomCurve3);
for (const [w, h] of [
  [1440, 900],
  [1024, 768],
  [390, 844],
  [320, 700],
  [812, 375],
]) {
  configurePath(w, h);
  let last = at(0);
  for (let k = 1; k <= 6000; k++) {
    const t = progress(k / 1000),
      cam = cameraAt(t, w, h);
    assert.ok(cam.position.distanceTo(last) < 0.31, "Path jump");
    assert.ok(cam.matrixWorld.elements.every(Number.isFinite));
    last = cam.position;
  }
  for (const { p, r, name } of hoops(w, h)) {
    let closest = Infinity;
    for (let i = 0; i <= 1000; i++)
      closest = Math.min(closest, p.distanceTo(at(3 + i / 1000)));
    assert.ok(
      closest < 0.85 * r,
      name +
        " clearance at " +
        w +
        " x " +
        h +
        " distance " +
        closest +
        " radius " +
        r,
    );
  }
  const letters = typography(w, h, data);
  for (let section = 0; section <= 6; section++) {
    const group = letters.filter((l) => l.i === section);
    assert.ok(group.length);
    for (let l of group) {
      const { alpha, pos } = letterPose(l, section, 0);
      const [x, y, , z] = project(cameraAt(section, w, h), pos, w, h);
      assert.ok(
        x > 0 && x < w && y > 0 && y < h && z > 0 && alpha === 1,
        "Heading outside viewport",
      );
      chars.add(l.c);
    }
  }
  let wall = cardGeometry(w, h);
  assert.ok(wall[0].p.z > wall[1].p.z && wall[0].angle === -wall[2].angle);
}
for (const letter of chars) {
  const geometry = new TextGeometry(letter, {
    font,
    size: 3,
    height: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
  });
  geometry.computeBoundingBox();
  assert.ok(geometry.attributes.position.count > 30);
  assert.ok(geometry.boundingBox.max.z - geometry.boundingBox.min.z > 0.5);
  geometry.dispose();
}
console.log(
  "Passed all seven headings, " +
    chars.size +
    " extruded glyphs, five viewport paths, three ring crossings and card curvature.",
);
