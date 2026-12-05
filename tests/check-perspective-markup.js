// Run: node tests/check-perspective-markup.js
// Keeps the Perspective tab's pieces in step: every class the tab script queries exists in index.html, the segment buttons only offer values
// the geometry accepts, scripts load in dependency order, panel.js starts the tab, and the line weights agree between preview and ExtendScript.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const tabSource = read('js/perspective-tab.js');

const window = {};
vm.runInContext(read('js/perspective-geometry.js'), vm.createContext({ window }));
const plain = (value) => JSON.parse(JSON.stringify(value));
const P = window.scctlmFotoPerspective;

// 1. tab button and pane exist once, in the right place (right after Artboard)
const tabs = [...html.matchAll(/<button class="tab-button[^"]*" role="tab" data-tab="([a-z]+)"/g)].map((m) => m[1]);
assert.deepEqual(tabs, ['retouch', 'artboard', 'perspective', 'frame', 'explore'], 'tab order');
assert.equal((html.match(/<div class="tab-pane" role="tabpanel" data-tab="perspective" hidden>/g) || []).length, 1, 'one hidden pane');
const pane = html.slice(html.indexOf('data-tab="perspective" hidden>'), html.indexOf('data-tab="frame" hidden>'));

// 2. classes the script queries are in the pane
const queried = new Set([...tabSource.matchAll(/'\.persp-([a-z-]+)'/g)].map((m) => m[1]));
for (const name of ['density', 'opacity', 'color-input', 'color-hex', 'show-image', 'refresh', 'create', 'doc', 'segment', 'canvas', 'density-value', 'opacity-value']) queried.add(name);
for (const name of queried) assert.ok(new RegExp('class="[^"]*\\bpersp-' + name + '\\b').test(pane), 'pane has .persp-' + name);
assert.ok(/class="persp"/.test(pane), 'root .persp');

// 3. segment buttons: keys and values the script handles, values the geometry accepts
const segments = {};
for (const group of pane.matchAll(/<div class="persp-segment"[^>]*data-key="([a-z]+)">([\s\S]*?)<\/div>/g)) {
    segments[group[1]] = [...group[2].matchAll(/data-value="([^"]+)"/g)].map((m) => m[1]);
}
assert.deepEqual(Object.keys(segments).sort(), ['axis', 'lens', 'preset', 'vertical']);
assert.deepEqual(segments.axis, plain(P.AXES));
assert.deepEqual(segments.lens, plain(P.LENSES));
assert.deepEqual(segments.preset, ['1', '2', '3']);
assert.deepEqual(segments.vertical, ['2', '3']);

// 4. slider ranges agree with the geometry
const density = pane.match(/class="persp-density" min="(\d+)" max="(\d+)"/);
assert.deepEqual([Number(density[1]), Number(density[2])], [P.DENSITY.min, P.DENSITY.max], 'density range');
assert.match(pane, /class="persp-opacity" min="1" max="100"/);

// 5. scripts in dependency order, stylesheet linked, panel.js starts the tab
const order = ['perspective-geometry.js', 'perspective-preview.js', 'perspective-tab.js'].map((name) => html.indexOf('./js/' + name));
assert.ok(order.every((i) => i > 0) && order[0] < order[1] && order[1] < order[2], 'script order');
assert.ok(order[2] < html.indexOf('./js/panel.js'), 'tab script loads before panel.js');
assert.ok(html.includes('href="css/perspective.css"'), 'stylesheet linked');
assert.match(read('js/panel.js'), /if \(window\.scctlmFotoInitPerspective\) window\.scctlmFotoInitPerspective\(\);/);
assert.match(tabSource, /window\.scctlmFotoInitPerspective = function/);

// 6. line weights: ExtendScript, preview and geometry-facing groups agree
const previewWindow = {};
vm.runInContext(read('js/perspective-preview.js'), vm.createContext({ window: previewWindow }));
const weights = plain(previewWindow.scctlmFotoPerspectivePreview.WEIGHT);
assert.deepEqual(Object.keys(weights).sort(), plain(P.GROUPS).sort(), 'preview weights cover every group');
const sandbox = { $: { _ext: {} } };
vm.runInContext(read('jsx/perspective-draw.jsx'), vm.createContext(sandbox));
assert.deepEqual(JSON.parse(JSON.stringify(sandbox.$._ext_PERSPECTIVE.WEIGHT)), weights, 'jsx and preview weights agree');
assert.deepEqual([...sandbox.$._ext_PERSPECTIVE.ORDER].sort(), plain(P.GROUPS).sort(), 'jsx draws every group');
assert.deepEqual(Object.keys(sandbox.$._ext_PERSPECTIVE.LAYER_NAMES).sort(), plain(P.GROUPS).sort(), 'jsx names every group');

console.log('PASS: perspective markup, scripts and weights are in step');
