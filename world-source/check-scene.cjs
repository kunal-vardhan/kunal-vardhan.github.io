global.self = global;
global.cancelAnimationFrame = () => {};
const { buildSync } = require("esbuild");
const fs = require("fs");
const React = require("react"),
  mock = require("@react-three/test-renderer"),
  T = require("three");
global.IS_REACT_ACT_ENVIRONMENT = true;
const font = JSON.parse(fs.readFileSync("../studio/type.json", "utf8"));
buildSync({
  stdin: {
    contents: fs.readFileSync("world.jsx", "utf8") + "\nexport {Scene}",
    loader: "jsx",
    resolveDir: process.cwd(),
  },
  outfile: "mock-scene.cjs",
  format: "cjs",
  bundle: true,
  platform: "node",
  packages: "external",
});
const { Scene } = require("./mock-scene.cjs");
fs.unlinkSync("mock-scene.cjs");
const assert = require("node:assert/strict");
const fake = () => ({
  getBoundingClientRect: () => ({
    top: 268,
    left: 80,
    x: 80,
    y: 268,
    height: 60,
    width: 480,
    bottom: 328,
  }),
  classList: { add() {}, remove() {} },
});
const rows = [
  "Hello",
  "Three ways to help",
  "DigitalAPI",
  "5",
  "What I do",
  "Where I can help",
  "Process",
  "Feedback",
  "Tell me",
];
(async () => {
  const { cameraAt } = await import("./journey.mjs");
  let s = {
    x: 0,
    y: 0,
    t: 0,
    zoom: 0,
    w: 1280,
    h: 780,
    refresh() {},
    fail() {},
    stages: rows.map((text) => ({
      querySelectorAll: () => [{ ...fake(), text }],
    })),
    cards: [0, 1, 2].map(() => ({
      roll: {
        querySelectorAll: () => [
          {
            loading: "lazy",
            decode() {},
            naturalHeight: 2750,
            naturalWidth: 550,
          },
        ],
      },
      window: { ...fake(), clientWidth: 340, clientHeight: 375 },
      dim: 0,
      offset: 0.1,
    })),
  };
  s.cam = cameraAt(0, 1280, 780);
  global.NodeFilter = { SHOW_TEXT: 4 };
  global.getComputedStyle = (e) => ({
    lineHeight: "58px",
    fontSize: "52px",
    color: "rgb(12, 21, 49)",
  });
  const renderer = await mock.create(React.createElement("group"));
  global.document = {
    createRange() {
      let i;
      return {
        setStart(e, k) {
          i = k;
        },
        setEnd() {},
        getBoundingClientRect: () => ({
          top: 10,
          width: 21,
          left: i * 21,
          right: (i + 1) * 21,
        }),
      };
    },
    createTreeWalker(e) {
      let first = true;
      return {
        nextNode() {
          if (first) {
            first = false;
            return { data: e.text, length: e.text.length };
          }
        },
      };
    },
    documentElement: fake(),
    createElement() {
      return { getContext: () => ({ drawImage() {} }) };
    },
  };
  await renderer.update(React.createElement(Scene, { s, font }));
  for (let i = 0; i < 9; i++) {
    s.t = i;
    s.cam = cameraAt(i, 1280, 780);
    await mock.act(async () => {
      await renderer.advanceFrames(2, 1 / 60);
    });
    await mock.act(async () => {
      await renderer.advanceFrames(3, 1 / 60);
    });
    const meshes = renderer.scene.findAll((a) => !!a.instance?.isMesh);
    console.log("Stage", i, "meshes", meshes.length);
    assert.ok(meshes.length >= 3);
    for (let m of meshes) {
      assert.ok(m.instance.position.toArray().every(Number.isFinite));
      assert.ok(m.instance.scale.toArray().every(Number.isFinite));
    }
  }
  await renderer.unmount();
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
