import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { FontLoader } from 'three-stdlib';
import { TextGeometry } from 'three-stdlib';
import { journeyPath } from './journey.mjs';

const previous = execFileSync('git', ['show', '76864a2:index.html'], { encoding: 'utf8' });
const current = await readFile('../index.html', 'utf8');
const from = '<section class="brand-ribbon"';
assert.equal(previous.slice(previous.indexOf(from), previous.indexOf('</body>')),
  current.slice(current.indexOf(from), current.indexOf('<script type="module" src="/world-assets/')),
  'The brand strip, samples, case studies, services, process and testimonials must remain intact in stage one.');
const links = html => new Set([...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]));
const retained = links(current);
for (const href of links(previous)) assert.ok(retained.has(href), `Missing existing link: ${href}`);
assert.match(current, /<strong>5<\/strong><span>years of experience/);
assert.match(current, /<strong>70\+<\/strong>/);
assert.doesNotMatch(current, /10\+ clients|4\.5 years/);
let previousPoint = journeyPath.getPointAt(0);
for (let i = 1; i <= 500; i++) {
  const point = journeyPath.getPointAt(i / 500);
  assert.ok(point.toArray().every(Number.isFinite), 'Camera coordinates must stay finite');
  assert.ok(point.z < previousPoint.z, 'The introductory flight must keep travelling forward');
  assert.ok(point.distanceTo(previousPoint) < .14, 'The curve must have no jumps');
  previousPoint = point;
}
const font = new FontLoader().parse(JSON.parse(await readFile('../world-assets/gentilis-regular.json', 'utf8')));
for (const letter of 'KUNALVARDHAN') {
  const geometry = new TextGeometry(letter, { font, size: 3.05, height: .52, bevelEnabled: true, bevelThickness: .025, bevelSize: .018 });
  geometry.computeBoundingBox();
  assert.ok(geometry.attributes.position.count > 100, 'Each character must have real geometry');
  assert.ok(geometry.boundingBox.max.z - geometry.boundingBox.min.z > .5, 'Each character must have volume');
  geometry.dispose();
}
console.log('PASS: existing content and links retained, approved figures, continuous camera path, volumetric serif glyphs.');
