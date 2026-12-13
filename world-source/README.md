# Words in Space

The homepage follows a single camera path through the introduction, about, skills, services, work, results and contact. The original site pages remain at their existing URLs. The main copy, sample links, brand logos, testimonials and project email are in index.html.

## Build and check

From world-source, run `npm ci`, `npm run build` and `node verify.mjs`. The preservation checks use the pre-redesign commit 76864a2, which must be present in the local history. GitHub Pages serves the root directly, so commit the generated world-assets files and their license notices with changes to the source. The production build subsets Three.js's Gentilis font to basic Latin.

- entry.jsx connects the GSAP ticker to Lenis, native scroll positions, semantic navigation, dialogs, reduced motion and the roughly 25-second sample preview.
- journey.mjs defines the Catmull–Rom path, camera orientation, glyph transforms and section geometry. Camera and presentation layers use the same normalized progress.
- scene-model.mjs projects the background, route and keyword network, and supplies page textures and positions. It draws the alternate canvas presentation on devices without WebGL2.
- world.jsx loads on WebGL2 devices. React Three Fiber draws the beveled letters, paper meshes, instanced lights, rings, screenshot textures and email button. Desktop textures are assembled from the existing screenshot tiles on approach to the wall. Smaller screens use horizontally scrollable HTML cards. Reduced motion switches to discrete views. The underlying HTML remains available if rendering cannot start.

## Manual checks

Serve the repository root. Follow the journey with a wheel, touch, keyboard and the section controls. Append `?hero=off` to omit the hero letters while retaining the rest of the world. Hover each work sample, move away, and check the easing, return to the top and original destination. Check each dialog, the motion toggle, a narrow viewport, WebGL context loss and a hardware-accelerated desktop profile before release. The Node checks cover content, geometry and the path. They do not measure frame rates.
