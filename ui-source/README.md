# Portfolio interactions
The public pages are static HTML with normal links and published paths. The selected-work rail is a local React island to manage drag, snap, and track state; its source is in this directory. The homepage contains working links without the bundle. Run `npm ci` and `npm run build` here to regenerate `modern-shelf.js`. Increment its version parameter in `modern-entry.js` after changing the bundle.

The portfolio's hero adapts the studio reflection pattern from ThreeUI Community's [Liquid Form shader](https://github.com/MengTo/threeui/blob/main/src/shaders/liquid-form/liquidFormShaders.ts). The geometry, lighting colors, animation, and HTML are tailored for the portfolio. The shader is locally hosted and renders only while approaching a new pointer position. Licensing text is in `/licenses`.

The work library's captures, book pages, workbook, and evidence pages retain their original assets and URLs. No runtime framework is required to read them or switch pages.
