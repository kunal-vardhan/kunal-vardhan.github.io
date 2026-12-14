# Kunal Vardhan’s portfolio

Serve the repository root over HTTP. GitHub Pages uses the checked-in HTML, studio assets and world-assets modules. Run these commands in world-source to rebuild the homepage scene.

```sh
npm ci
npm run build
node verify.mjs
node check-scene.cjs
```

The link regression test uses the original portfolio at 76864a2 and needs that commit in the clone. The scene test uses synthetic measurements and mock textures. It does not measure GPU frame time. Check the hardware path in a WebGL2 browser, including the document headings at different zoom levels, keyboard focus on samples, and scrolling back through the work wall. Open /?hero=off to check other sections without the book.

## Rendering

HTML supplies the content and links. The shared studio styles and script handle page layouts, keyboard controls, parallax, examples, dialogs, menu, motion settings and responsive behavior. The full work page uses preview-glide.js. The artwork consists of transparent pre-rendered WebP layers shared across pages.

On the homepage, GSAP ticks Lenis and the camera follows the nine document sections along a Catmull-Rom spline. On capable desktops, React Three Fiber draws extruded type, the work wall, sheets and beads into a transparent multisampled canvas. The work textures share their scroll position with the HTML fallback. Coarse pointers, limited hardware and unavailable WebGL use the lighter layout. The motion toggle and reduced-motion preference disable automatic motion.

## Optional asset production

Run from the repository root. The checked-in renders and outline data are sufficient for deployment. To produce an individual model, for example the book, use Blender with Cycles followed by Python with oidn, NumPy and Pillow. The two scripts exchange the RGBA render in /tmp. The type converter uses FontTools and Brotli.

```sh
blender -b -P world-source/studio.py -- book 1400 32
python world-source/finish.py book
python world-source/type.py
```

Font licenses are beside the fonts in studio. Keep the attached license files beside the generated JavaScript modules.
