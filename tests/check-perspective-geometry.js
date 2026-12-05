// Run: node tests/check-perspective-geometry.js
// Runs the real js/perspective-geometry.js: vanishing points, axis locks, lenses, drag handles, view mapping and the spec validator.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const window = {};
const context = vm.createContext({ window });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/perspective-geometry.js'), 'utf8'), context);
const P = window.scctlmFotoPerspective;
const plain = (value) => JSON.parse(JSON.stringify(value));
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, (msg || 'near') + ': ' + a + ' vs ' + b);
const W = 3000, H = 2000;

// Intersection of the two box edges that run to a vanishing point must be that point
function onLine(p, a, b) { return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]); }

// 1. defaults for the three presets all have the same output shape
for (const kind of [1, 2, 3]) {
    const state = P.defaults(W, H, kind);
    const out = P.build(state);
    assert.equal(out.kind, kind);
    assert.equal(out.vanishing.length, kind, 'vanishing points for kind ' + kind);
    assert.ok(out.lines.length > 10, 'lines for kind ' + kind);
    for (const line of out.lines) {
        assert.ok(P.GROUPS.includes(line.group), 'known group');
        assert.ok(line.points.length >= 2 && line.points.length <= P.MAX_LINE_POINTS);
        for (const p of line.points) {
            assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]));
            assert.ok(p[0] >= -P.CLIP_MARGIN - 1 && p[0] <= W + P.CLIP_MARGIN + 1 && p[1] >= -P.CLIP_MARGIN - 1 && p[1] <= H + P.CLIP_MARGIN + 1, 'inside canvas');
        }
    }
    const groups = new Set(out.lines.map((l) => l.group));
    for (const g of ['box', 'horizon', 'vp1', 'vp2', 'vp3']) assert.ok(groups.has(g), 'group ' + g + ' for kind ' + kind);
    assert.equal(P.spec.test(JSON.stringify(P.makeSpec(state, { color: '#ff8800', opacity: 60 }))), true, 'spec valid for kind ' + kind);
}

// 2. two-point: the box edges toward VL meet at VL (top edge and bottom edge are collinear with VL)
{
    const s = P.defaults(W, H, 2), k = P.corners(s);
    assert.ok(onLine(s.VL, s.T, k.TL) < 1e-6 && onLine(s.VL, s.B, k.BL) < 1e-6, 'left edges meet at VL');
    assert.ok(onLine(s.VR, s.T, k.TR) < 1e-6 && onLine(s.VR, s.B, k.BR) < 1e-6, 'right edges meet at VR');
    // far vertical edges are parallel to the front edge in two-point mode
    const front = [s.B[0] - s.T[0], s.B[1] - s.T[1]], far = [k.BL[0] - k.TL[0], k.BL[1] - k.TL[1]];
    near(front[0] * far[1] - front[1] * far[0], 0, 1e-6, 'parallel verticals');
    assert.ok(k.TBack && k.BBack, 'back corners exist');
}

// 3. three-point: far vertical edges run to VZ, B stays on the line T -> VZ
{
    const s = P.defaults(W, H, 3), k = P.corners(s);
    assert.ok(onLine(s.VZ, s.T, s.B) < 1e-6, 'B on T-VZ');
    assert.ok(onLine(s.VZ, k.TL, k.BL) < 1e-6, 'left far vertical runs to VZ');
    const moved = P.dragHandle(s, 'VZ', [W * 0.8, H * 3]);
    assert.ok(onLine(moved.VZ, moved.T, moved.B) < 1e-6, 'B follows VZ');
    const lower = P.dragHandle(s, 'B', [W * 0.55, H * 0.9]);
    assert.ok(onLine(lower.VZ, lower.T, lower.B) < 1e-6, 'VZ follows B');
}

// 4. axis locks
{
    let s = P.defaults(W, H, 2);
    s = P.setKind(P.dragHandle(Object.assign(plain(s), { axis: 'horizontal' }), 'VL', [-W * 0.4, H * 0.55]), 2);
    assert.equal(s.VL[1], s.VR[1], 'horizontal lock: both VPs share y');
    const s2 = P.dragHandle(s, 'VR', [W * 1.2, H * 0.2]);
    assert.equal(s2.VL[1], 0.2 * H, 'moved VP wins');
    let v = Object.assign(plain(P.defaults(W, H, 2)), { axis: 'vertical' });
    v = P.dragHandle(v, 'B', [W * 0.6, H * 0.7]);
    assert.equal(v.T[0], v.B[0], 'vertical lock: front edge is vertical');
    assert.equal(v.T[0], W * 0.6, 'moved handle wins');
    const free = P.dragHandle(P.defaults(W, H, 2), 'B', [W * 0.6, H * 0.7]);
    assert.notEqual(free.T[0], free.B[0], 'free axis allows a tilted edge');
}

// 5. nearly parallel edges / extreme drags never give NaN or Infinity
{
    let s = P.defaults(W, H, 2);
    s = P.dragHandle(s, 'VL', [-1e12, 1e12]);
    s = P.dragHandle(s, 'VR', [1e12, -1e12]);
    for (const key of ['T', 'B', 'VL', 'VR', 'VZ']) assert.ok(s[key].every(Number.isFinite), key + ' finite');
    assert.ok(Math.abs(s.VL[0]) <= 3 * W + 2.5 * W + 1, 'VL clamped');
    const out = P.build(s);
    assert.ok(out.lines.every((l) => l.points.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))));
    assert.deepEqual(plain(P.dragHandle(s, 'T', [NaN, 5])), plain(s), 'NaN drag ignored');
}

// 6. lenses: straight lines have two points, curved lines have more; handles round-trip through the distortion
{
    const base = P.defaults(W, H, 2);
    const straight = P.build(base);
    assert.ok(straight.lines.every((l) => l.points.length === 2), 'straight lens keeps two-point lines');
    for (const lens of ['wide', 'fisheye']) {
        const s = Object.assign(plain(base), { lens });
        const out = P.build(s);
        assert.ok(out.lines.some((l) => l.points.length > 8), lens + ' bends lines');
        assert.ok(out.lines.length >= straight.lines.length - 4, lens + ' still covers the canvas');
        for (const p of [[100, 200], [W - 50, H - 70], [W / 2, H / 2], [-400, 900]]) {
            const back = P.undistort(s, P.distort(s, p));
            near(back[0], p[0], 1e-6, lens + ' x');
            near(back[1], p[1], 1e-6, lens + ' y');
        }
    }
    const fish = Object.assign(plain(base), { lens: 'fisheye' });
    const centre = P.distort(fish, [W / 2, H / 2]);
    near(centre[0], W / 2, 1e-9);
    const corner = P.distort(fish, [W, H]);
    assert.ok(Math.hypot(corner[0] - W / 2, corner[1] - H / 2) < Math.hypot(W / 2, H / 2), 'fisheye pulls the corner inward');
}

// 7. density, caps and the spec size stay bounded in the worst case
{
    for (const kind of [1, 2, 3]) {
        const s = Object.assign(plain(P.defaults(W, H, kind)), { lens: 'fisheye', density: 60 });
        const spec = P.makeSpec(s, {});
        const points = spec.lines.reduce((n, l) => n + l.points.length, 0);
        assert.ok(spec.lines.length <= P.MAX_LINES, 'lines <= cap for kind ' + kind + ': ' + spec.lines.length);
        assert.ok(points <= P.MAX_TOTAL_POINTS, 'points <= cap for kind ' + kind + ': ' + points);
        assert.equal(P.spec.test(JSON.stringify(spec)), true);
    }
    const sparse = P.build(Object.assign(plain(P.defaults(W, H, 2)), { density: 4 }));
    const dense = P.build(Object.assign(plain(P.defaults(W, H, 2)), { density: 30 }));
    assert.ok(dense.lines.length > sparse.lines.length, 'density adds lines');
    assert.equal(P.constrain(Object.assign(plain(P.defaults(W, H, 2)), { density: 9999 }), 'T').density, P.DENSITY.max, 'density clamped');
}

// 8. depth handles slide along the box edges
{
    const s = P.defaults(W, H, 2);
    const next = P.dragHandle(s, 'DL', [s.VL[0] * 0.5 + s.T[0] * 0.5 + 40, s.VL[1] * 0.5 + s.T[1] * 0.5 + 10]);
    assert.ok(next.dl > 0.05 && next.dl < 0.95 && next.dl !== s.dl, 'depth changes');
    assert.equal(P.dragHandle(s, 'DL', [-1e9, 0]).dl, 0.95, 'depth clamps');
    assert.equal(P.handles(P.defaults(W, H, 1)).map((h) => h.id).join(), 'T,B,VL,DL');
    assert.equal(P.handles(P.defaults(W, H, 3)).map((h) => h.id).join(), 'T,B,VL,VR,VZ,DL,DR');
}

// 9. kind switching
{
    const two = P.defaults(W, H, 2);
    const three = P.setKind(two, 3);
    assert.equal(three.kind, 3);
    assert.deepEqual(plain(three.T), plain(two.T), 'T kept from 2 to 3');
    assert.equal(P.setKind(three, 2).kind, 2);
    assert.equal(P.setKind(two, 1).kind, 1);
    assert.equal(P.setKind(two, 2), two, 'same kind is a no-op');
}

// 10. view mapping round-trips
{
    const view = P.makeView(W, H, 280, 200, 0.35);
    for (const p of [[0, 0], [W, H], [W / 2, 123], [-700, 2500]]) {
        const back = view.toModel(view.toView(p));
        near(back[0], p[0], 1e-6); near(back[1], p[1], 1e-6);
    }
    const a = view.toView([0, 0]), b = view.toView([W, H]);
    near((b[0] - a[0]) / (b[1] - a[1]), W / H, 1e-9, 'aspect kept');
    assert.ok(a[0] > 0 && b[0] < 280 && a[1] > 0 && b[1] < 200, 'canvas sits inside the viewport');
}

// 11. spec validator rejects bad data
{
    const good = P.makeSpec(P.defaults(W, H, 2), { color: '#112233', opacity: 50 });
    const ok = (mut) => { const s = plain(good); mut(s); return P.spec.test(JSON.stringify(s)); };
    assert.equal(ok(() => {}), true);
    assert.equal(ok((s) => { s.opacity = 0; }), false);
    assert.equal(ok((s) => { s.opacity = 101; }), false);
    assert.equal(ok((s) => { s.opacity = 55.5; }), false);
    assert.equal(ok((s) => { s.color = 'red'; }), false);
    assert.equal(ok((s) => { s.color = '#12345'; }), false);
    assert.equal(ok((s) => { s.lines[0].group = 'evil'; }), false);
    assert.equal(ok((s) => { s.lines[0].points[0] = [null, 3]; }), false);
    assert.equal(ok((s) => { s.lines[0].points[0] = [W * 9, 3]; }), false);
    assert.equal(ok((s) => { s.lines[0].points = [[1, 1]]; }), false);
    assert.equal(ok((s) => { s.lines = []; }), false);
    assert.equal(ok((s) => { s.thickness = 0; }), false);
    assert.equal(ok((s) => { s.width = 0; }), false);
    assert.equal(ok((s) => { s.v = 2; }), false);
    assert.equal(ok((s) => { s.lines = new Array(P.MAX_LINES + 1).fill(s.lines[0]); }), false);
    assert.equal(P.spec.test('not json'), false);
    assert.equal(P.spec.test(null), false);
    assert.equal(P.spec.test('{"v":1'), false);
}

console.log('PASS: perspective geometry (presets, vanishing points, axis locks, lenses, handles, view, spec)');
