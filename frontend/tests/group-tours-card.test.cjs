const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { ChakraProvider } = require("@chakra-ui/react");
const { transformSync } = require("next/dist/build/swc");

const root = path.resolve(__dirname, "..");
const cache = new Map();

// Render the production component without starting Next.js or a database.
function loadSource(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const compiled = transformSync(fs.readFileSync(filename, "utf8"), {
    filename,
    jsc: { parser: { syntax: "ecmascript", jsx: true }, transform: { react: { runtime: "automatic" } } },
    module: { type: "commonjs" },
  }).code;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (id) => {
    if (id.startsWith("@/")) return loadSource(path.join(root, "src", `${id.slice(2)}.js`));
    if (id.startsWith(".")) return loadSource(path.resolve(path.dirname(filename), `${id}.js`));
    return originalRequire(id);
  };
  cache.set(filename, loaded);
  loaded._compile(compiled, filename);
  return loaded.exports;
}

const Card = loadSource(path.join(root, "src/app/components/Events/InstagramCardGroupTours.jsx")).default;

function renderCard(count) {
  const tours = Array.from({ length: count }, (_, index) => ({
    date_id: index + 1,
    name: `Экскурсия ${index + 1}: История и архитектура Буэнос-Айреса`,
    raw_date: `2026-11-${String(index + 2).padStart(2, "0")}`,
    time: "10:30",
    duration: 150,
    cost: "50 USD",
  }));
  return renderToStaticMarkup(React.createElement(ChakraProvider, null,
    React.createElement("main", { style: { width: 1080, height: 1350 } },
      React.createElement(Card, { tours, startDate: "2026-11-02", endDate: "2026-11-08" }))));
}

if (process.env.GROUP_TOURS_PREVIEW_PORT) {
  require("node:http").createServer((request, response) => {
    if (request.url.startsWith("/instagram_title/")) {
      response.setHeader("Content-Type", "image/png");
      fs.createReadStream(path.join(root, "public/instagram_title/group-tours.png")).pipe(response);
      return;
    }
    const count = Number(new URL(request.url, "http://localhost").searchParams.get("count") || 1);
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.end(`<!doctype html><html><body>${renderCard(count)}</body></html>`);
  }).listen(Number(process.env.GROUP_TOURS_PREVIEW_PORT), "127.0.0.1");
} else {
  const { test } = require("node:test");

  for (const count of [1, 2, 3, 4, 5, 6]) {
    test(`${count} tours: all dates, finish times and prices remain visible in the markup`, () => {
      const html = renderCard(count);
      assert.equal((html.match(/data-testid="tour-item"/g) || []).length, count);
      for (let index = 1; index <= count; index++) assert.ok(html.includes(`Экскурсия ${index}:`));
      assert.equal((html.match(/10:30 - 13:00/g) || []).length, count);
      assert.equal((html.match(/50 USD/g) || []).length, count);
      assert.ok(html.includes("Запись в директ или под постом"));
      assert.ok(html.includes("индивидуальную экскурсию"));
      assert.ok(html.includes("anastasiaenargentina"));
    });
  }

  for (const count of [1, 2]) {
    test(`${count} tours: larger photo and stretched single-column list`, () => {
      const html = renderCard(count);
      assert.ok(html.includes(`height:${count === 2 ? 460 : 380}px`));
      assert.ok(html.includes("grid-auto-rows:1fr"));
      assert.ok(html.includes("repeat(1, minmax(0, 1fr))") || html.includes("repeat(1,minmax(0,1fr))"));
    });
  }

  test("three tours: larger photo with date and time on the same line", () => {
    const html = renderCard(3);
    assert.ok(html.includes("height:380px"));
    assert.equal((html.match(/ · 🕒 /g) || []).length, 3);
  });

  for (const count of [4, 5, 6]) {
    test(`${count} tours: exactly two grid rows without dropping tours`, () => {
      const html = renderCard(count);
      const compact = html.replace(/\s/g, "");
      assert.ok(compact.includes("grid-template-rows:repeat(2,minmax(0,1fr))"));
      assert.ok(compact.includes(`grid-template-columns:repeat(${Math.ceil(count / 2)},minmax(0,1fr))`));
    });
  }

  test("empty week: show the empty state and booking information", () => {
    const html = renderCard(0);
    assert.ok(html.includes("На этой неделе групповые экскурсии не запланированы."));
    assert.ok(html.includes("Запись в директ или под постом"));
    assert.equal((html.match(/data-testid="tour-item"/g) || []).length, 0);
  });
}
