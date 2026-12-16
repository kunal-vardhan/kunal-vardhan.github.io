import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {FontLoader, TextGeometry} from 'three-stdlib';
import {cameraAt, points} from './camera.mjs';
import {advance, progress} from './journey.mjs';

const git = (...args) => execFileSync('git', args, {encoding:'utf8',cwd:'..'});
const htmlFiles = git('ls-files','*.html').trim().split('\n').filter(p=>!/^google[a-f0-9]+\.html$/.test(p));
const read = file => readFileSync('../'+file, 'utf8');
const aliases = htmlFiles.filter(p=>read(p).includes('http-equiv="refresh"'));
for (const alias of aliases) {
  const path = '/' + alias.replace(/\.html$/, '/');
  const body = read(alias);
  assert.ok(htmlFiles.includes(path.slice(1) + 'index.html'), alias);
  assert.ok(body.includes('location.replace("' + path + '" + location.search + location.hash)'), alias);
  assert.ok(body.includes('content="0; url=' + path + '"'), alias);
  assert.ok(body.includes('rel="canonical" href="https://kunal-vardhan.github.io' + path + '"'), alias);
}
const pages = htmlFiles.filter(p=>!aliases.includes(p));
const source = read('index.html');
const all = pages.map(read).join('\n');
const attrs = (s, re) => new Set(Array.from(s.matchAll(re), m=>m[1].replaceAll('&amp;', '&')));
const links = s => attrs(s, /<a\b[^>]*href="([^"]+)"/g);
const images = s => attrs(s, /<img\b[^>]*src="([^"]+)"/g);
const before = git('ls-tree','-r','--name-only','76864a2').trim().split('\n').filter(p=>p.endsWith('.html')).map(p=>git('show','76864a2:'+p)).join('\n');
const problems = [];
for (const href of links(before)) {
  const current = aliases.some(file=>href.split(/[?#]/)[0]==='/'+file) ? href.replace(/\.html(?=[?#]|$)/,'/') : href;
  if (!links(all).has(current)) problems.push('Missing link '+href);
}
for (const src of images(before)) {
  if (!images(all).has(src) && !src.endsWith('logo-lockup.svg')) problems.push('Missing image '+src);
}
for (const p of pages) {
  for (const src of attrs(read(p), /\b(?:href|src)="([^"]+)"/g)) {
    const url = new URL(src,'https://portfolio.test/'+p);
    if (url.origin !== 'https://portfolio.test') continue;
    let file = decodeURIComponent(url.pathname.slice(1));
    if (!file || file.endsWith('/')) file+='index.html';
    if (aliases.includes(file)) problems.push(p+' links to legacy URL '+src);
    if (!existsSync('../'+file)) problems.push(p+' missing '+src);
    else if (url.hash && file.endsWith('.html') && !read(file).includes('id="'+url.hash.slice(1)+'"'))
      problems.push(p+' missing target '+src);
  }
}
assert.deepEqual([...new Set(problems)],[]);
assert.equal([...images(source)].filter(p=>p.includes('/brand-logos/')).length,22);
assert.equal((source.match(/data-stage="/g)||[]).length,9);
assert.equal((source.match(/class="sample"/g)||[]).length,3);
assert.equal((source.match(/class="feedback-panel"/g)||[]).length,3);
assert.match(source, /<strong>5<\/strong><span>years of experience/);
assert.match(source, /<strong>70\+<\/strong>/);
assert.doesNotMatch(source, /10\+ clients|4\.5 years/);
console.log(pages.length,'HTML documents checked,',links(before).size,'original link targets retained.');
const font = new FontLoader().parse(JSON.parse(read('studio/type.json')));
for (const m of source.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/g)) {
  const text = m[1].replace(/<[^>]+>/g,'').replaceAll('&amp;','&');
  for (const c of text) assert.ok(font.data.glyphs[c], c);
  const geo = new TextGeometry(text,{font,size:1,height:0.043,curveSegments:14});
  geo.computeBoundingBox();
  assert.ok(geo.boundingBox.max.x>0 && geo.boundingBox.max.z>0);
  geo.dispose();
}
const centres = points.map((_, i)=>i*800);
for (const [i,pos] of points.entries()) {
  assert.equal(progress(centres[i],centres),i);
  assert.deepEqual(cameraAt(i,1440,900).position.toArray(),pos);
}
for(let t=0;t<=8;t+=0.01) {
  assert.ok(cameraAt(t,1280,768).matrixWorld.elements.every(Number.isFinite));
}
for(const hz of [30,60,120]) {
  const card = {offset:0,speed:0};
  const step = (secs,hover,calm=false)=>{
    for(let i=0;i<Math.round(secs*hz);i++) advance(card,1/hz,hover,calm);
  };
  step(12.5,true);
  assert.ok(Math.abs(card.offset-.5)<.01);
  step(12.8,true);
  assert.equal(card.offset,1);
  step(7,false);
  assert.equal(card.offset,0);
  step(2,true);
  step(1,true,true);
  assert.equal(card.offset,0);
}
console.log('Heading geometry, camera path, hover easing, rewind and reduced motion passed.');

// Attributed feedback may be shortened, but the words must be the client's.
const reviews = html => Array.from(html.matchAll(/<blockquote>“([^”]+)”<\/blockquote>\s*<(?:footer|figcaption)><strong>([^<]+)<\/strong>/g), m=>[m[2],m[1]]);
for (const file of ["about.html","index.html"]) {
  const previous = new Map(reviews(git('show','76864a2:'+file)));
  const current = reviews(read(file === 'about.html' ? 'about/index.html' : file));
  assert.equal(current.length,file==='about.html'?6:3);
  for(const [name,quote] of current) assert.ok(previous.get(name)?.includes(quote),name);
}
assert.match(read('about/index.html').replace(/<[^>]*>/g,''), /I have developed a personal grudge against em dashes\./);
assert.equal((read('services/index.html').match(/>Explore [^<]+<\/a>/g)||[]).length,4);
for (const name of ['reel','gamepad','dna','dash']) assert.ok(existsSync('../studio/'+name+'.webp'));
console.log('Testimonial excerpts, About punchline and service links passed.');

assert.doesNotMatch(all,/historical traffic estimate/i);
const stages = [...source.matchAll(/<section [^>]*data-stage="(\d)"[^>]*>/g)].map(m=>[m[0].match(/ id="([^"]+)"/)[1],m[1]]);
assert.deepEqual(stages,["home","results","selected-work","services","skills","working-together","feedback","about","contact"].map((id,i)=>[id,String(i)]));
for (const p of pages.filter(p=>/^case-studies\/[^/]+\/index\.html$/.test(p))) {
  const doc = read(p);
  for (const target of ["/work/#", "/results/", "/services/", "Read published page"]) assert.ok(doc.includes(target),p+target);
}
assert.ok(read("services/content-audit/index.html").includes("/sample-content-audit/"));
const meta = JSON.parse(read('world-source/build-meta.json'));
const entry = Object.values(meta.outputs).find(item=>item.entryPoint==='entry.jsx');
assert.ok(entry && entry.bytes<130000);
console.log('Content paths, proof links and lightweight entry passed.');

const origins = new Set();
const titles = new Set();
const descriptions = new Set();
const siteMap = attrs(read('sitemap.xml'), /<loc>([^<]+)<\/loc>/g);
for (const path of pages) {
  const body = read(path);
  assert.ok(body.match(/<title>[^<]+<\/title>/), path);
  if(body.includes('name="robots" content="noindex')) continue;
  const canonical = body.match(/rel="canonical" href="([^"]+)"/)?.[1];
  const title = body.match(/<title>([^<]+)<\/title>/)[1];
  const desc = body.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(desc && !descriptions.has(desc) && !titles.has(title),path);
  descriptions.add(desc);
  titles.add(title);
  assert.equal(canonical, 'https://kunal-vardhan.github.io/'+path.replace(/index\.html$/,''));
  assert.ok(body.includes('property="og:url" content="'+canonical+'"'));
  assert.ok(body.includes('/studio/activity.js'),path);
  assert.equal((body.match(/<h1\b/g)||[]).length,1,path);
  const linked = JSON.parse(body.match(/type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.ok(linked['@graph'].some(o=>o['@id']===canonical+'#page' && o.url===canonical));
  origins.add(canonical);
}
assert.deepEqual(origins, siteMap);
assert.equal(origins.size,19);
console.log(origins.size,'canonical pages checked against the sitemap, JSON-LD and social metadata.');

// Canvas is mounted only on capable devices. Its wrapper can opt back into
// hit testing via inline styles even when the parent ignores pointer events.
assert.match(source, /<div id="space"[^>]*\binert\b[^>]*><div id="solid"><\/div><\/div>/);
assert.match(read('studio/portfolio.css'), /#space,\s*#space \*\s*\{[^}]*pointer-events:\s*none\s*!important/);
console.log('Decorative canvas and wrapper cannot intercept homepage controls.');
