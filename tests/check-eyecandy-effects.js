// Run: node tests/check-eyecandy-effects.js
// Verifies the 6 Eye Candy-inspired effects and the Canvas Distance-Field Chrome renderer.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const EFFECTS = ['EC_BACKLIGHT', 'EC_BEVEL', 'EC_CHROME', 'EC_SHADOW', 'EC_MOTION_TRAIL', 'EC_EXTRUDE'];

const html = read('index.html');
const guard = require(path.join(root, 'js/color-mode-guard.js'));
const panel = read('js/panel.js');
const jsx = read('jsx/eyecandy-effects.jsx');
const chromeJsx = read('jsx/eyecandy-chrome-gl.jsx');
const chromeEngine = require(path.join(root, 'js/eyecandy-chrome.js'));

for (const name of EFFECTS) {
    assert.ok(html.includes(name), `index.html missing button for ${name}`);
    assert.equal(guard.needsRgb('ext', name), true, `color-mode-guard must require RGB for ${name}`);
    assert.ok(panel.includes(name), `panel.js TRACKED_EXT must include ${name}`);
    assert.ok(jsx.includes(`$._ext_${name}`), `jsx/eyecandy-effects.jsx missing $._ext_${name}`);
}

assert.equal(guard.needsRgb('ext', 'EC_CHROME_APPLY'), true, 'color-mode-guard must require RGB for EC_CHROME_APPLY');
assert.ok(panel.includes('EC_CHROME_APPLY'), 'panel.js TRACKED_EXT must include EC_CHROME_APPLY');
assert.ok(chromeJsx.includes('$._ext_EC_CHROME_PREP') && chromeJsx.includes('$._ext_EC_CHROME_APPLY'), 'eyecandy-chrome-gl.jsx must define PREP and APPLY');
assert.ok(html.includes('group-effects'), 'index.html missing group-effects section');
assert.ok(!/<div class="action-grid" hidden>[\s\S]*EC_BACKLIGHT/.test(html), 'group-effects grid must not use hidden attribute (section-collapse uses is-collapsed)');

// Unit-test Distance Field + Chrome rendering on a 32x32 synthetic square (8..24)
const w = 32, h = 32;
const rgba = new Uint8ClampedArray(w * h * 4);
for (let y = 8; y < 24; y++) {
    for (let x = 8; x < 24; x++) {
        const p = (y * w + x) * 4;
        rgba[p] = 0; rgba[p + 1] = 0; rgba[p + 2] = 0; rgba[p + 3] = 255;
    }
}
const dist = chromeEngine.computeDistanceField(rgba, w, h);
assert.equal(dist[0], 0, 'outside pixel distance must be 0');
assert.ok(dist[16 * w + 16] >= 7, 'center pixel distance must be >= 7');

const out = chromeEngine.renderChrome(rgba, w, h, 8);
assert.equal(out[3], 0, 'outside pixel alpha must remain 0');
const center = (16 * w + 16) * 4;
const edge = (9 * w + 16) * 4;
assert.equal(out[center + 3], 255, 'inside pixel alpha must remain 255');
assert.ok(out[edge] !== out[center] || out[edge + 2] !== out[center + 2], 'bevel slope must produce metallic reflection variation');

console.log(`PASS: ${EFFECTS.length} Eye Candy effects + Canvas Chrome engine verified`);
