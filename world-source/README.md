# Words in Space: first section

The first stage replaces the homepage hero with a React Three Fiber scene. All existing content after the hero and all original link destinations remain intact. The separate work library keeps its existing hover previews.

## Build

Run `npm ci` then `npm run build` from this directory. Generated assets in `../world-assets` are checked in because GitHub Pages serves the repository root. Only the small entry script loads immediately; the Three.js scene is imported after WebGL2 capability detection. Fonts and the book texture are self-hosted. The Gentilis font is subset to basic Latin and retains its upstream license.

Run `node verify.mjs` for the stage-one preservation, camera-path, metrics, and font-geometry checks.

## Implemented

- A CatmullRomCurve3 camera route, driven by Lenis scroll and a GSAP easing function.
- Individually extruded serif letters that assemble and disperse around the camera's passage.
- Instanced floating pages, a small book prop, sparse dust, a route line, lighting, fog, soft shadows and subtle desktop postprocessing.
- Stationary semantic HTML introduction and links.
- Five years of experience and 70+ brands. No separate client count.
- Reduced-motion preference and a visible motion toggle; fewer objects and capped resolution on mobile/weak devices; rendering pauses outside the stage.
- Readable HTML fallback when WebGL2, the scene, or the graphics context fails.

## Validation limits

The available preview browser reports WebGL2 unavailable. Its fallback, content and navigation were visually checked. Production build, preservation checks, camera continuity and real font geometry were verified. The animated view, hover light, reduced-motion rendering and frame rate still need a GPU-enabled browser check. Do not claim 60 fps or a completed full-world acceptance test.

## Next stages

This is the first section, not the completed rebuild. Extend the same world and curve through About, Skills, Services, Work, Results and Contact one section at a time. Work cards must use full-page screenshot textures with eased texture-offset movement over about 25 seconds. Retain every logo and testimonial; keep the existing content and URLs. Final acceptance includes the whole-world hero-removal test.

Append `?hero=off` to omit both the name sculpture and book while retaining the page field, route line, lighting, dust and camera movement. This is a diagnostic mode for the ongoing build, not evidence that the final seven-section test has passed.
