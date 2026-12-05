// Run: node tests/check-perspective-draw.js
// Runs the real jsx/perspective-draw.jsx against a small fake of the Photoshop objects it touches. It checks this file's own logic
// (stroke polygons, layer order, replacing the old group, selection save/restore, cleanup on failure). What Photoshop does with the
// calls is checked by tests/photoshop-perspective-audit.jsx, which needs a live Photoshop.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup(options) {
    options = options || {};
    const log = [];
    class SolidColor { constructor() { this.rgb = {}; } }
    class SubPathInfo {}
    class PathPointInfo {}
    const fakeLayer = (name, kind) => ({ name, kind, opacity: 100, parent: null, move(target) { log.push('move ' + this.name + ' -> ' + target.name); this.parent = target; } });
    const doc = {
        width: { as: () => 1000 }, height: { as: () => 800 },
        selected: options.selection || false, activeLayer: null,
        suspendHistory(name, code) { log.push('history ' + name); vm.runInContext(code, context); },
        pathItems: { add(name, subs) { const p = { subs, remove() { log.push('path-'); }, fillPath(color, mode, opacity, keep, feather, whole, aa) { log.push('fill ' + this.subs.length + ' ' + color.rgb.red + ',' + color.rgb.green + ',' + color.rgb.blue + ' aa=' + aa); } }; log.push('path+'); if (options.failFill) p.fillPath = () => { throw new Error('boom'); }; return p; } },
        layerSets: Object.assign([], { add() { const g = fakeLayer('', 'set'); g.remove = function () { log.push('removed ' + this.name); const i = doc.layerSets.indexOf(this); doc.layerSets.splice(i, 1); }; doc.layerSets.unshift(g); log.push('group+'); return g; } }),
        channels: { add() { const c = { name: '', remove() { log.push('channel-'); } }; log.push('channel+'); return c; } },
        selection: {
            get bounds() { if (!doc.selected) throw new Error('no selection'); return [1, 2, 3, 4]; },
            store() { log.push('selection stored'); }, deselect() { doc.selected = false; log.push('deselect'); },
            load() { doc.selected = true; log.push('selection loaded'); }
        }
    };
    const layerList = [];
    Object.defineProperty(doc, 'layers', { get: () => layerList });
    doc.artLayers = { add() { const l = fakeLayer('', 'art'); layerList.unshift(l); log.push('layer+'); return l; } };
    const app = { activeDocument: doc, preferences: { rulerUnits: null }, displayDialogs: 'ALL', documents: [doc] };
    const context = vm.createContext({
        $: { _ext: {} }, app, SolidColor, SubPathInfo, PathPointInfo, Math, parseInt, Error,
        Units: { PIXELS: 'px' }, DialogModes: { NO: 'NO' }, PointKind: { CORNERPOINT: 'corner' }, ShapeOperation: { SHAPEADD: 'add' },
        ColorBlendMode: { NORMAL: 'normal' }, ElementPlacement: { INSIDE: 'inside' }, ChannelType: { SELECTEDAREA: 'selected' }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../jsx/perspective-draw.jsx'), 'utf8'), context);
    return { PD: context.$._ext_PERSPECTIVE, doc, app, log, context };
}

const area = (poly) => Math.abs(poly.reduce((sum, p, i) => { const q = poly[(i + 1) % poly.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const spec = (lines) => ({ v: 1, width: 1000, height: 800, color: '#00c8ff', opacity: 80, thickness: 4, lines });

// 1. stroke polygon: straight line = length * thickness; bent line stays close to it; degenerate input does not throw
{
    const { PD } = setup();
    const straight = PD.strip([[0, 0], [100, 0]], 2);
    assert.equal(straight.length, 4);
    assert.ok(Math.abs(area(straight) - 400) < 1e-6, 'straight strip area ' + area(straight));
    const bent = PD.strip([[0, 0], [50, 0], [100, 50]], 2);
    assert.equal(bent.length, 6);
    assert.ok(Math.abs(area(bent) - 4 * (50 + Math.hypot(50, 50))) < 25, 'bent strip area close to length * thickness: ' + area(bent));
    assert.ok(bent.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])));
    assert.equal(PD.strip([[5, 5], [5, 5]], 2).length, 0, 'zero-length line gives no polygon');
    const sharp = PD.strip([[0, 0], [100, 0], [0, 1]], 2);
    assert.ok(sharp.every((p) => Math.abs(p[0]) < 400 && Math.abs(p[1]) < 400), 'mitre is capped on a sharp turn');
    const dup = PD.strip([[0, 0], [0, 0], [100, 0]], 2);
    assert.ok(dup.length >= 4 && area(dup) > 300, 'duplicate point is skipped');
}

// 2. colour parsing
{
    const { PD } = setup();
    const c = PD.color('#1080ff');
    assert.deepEqual([c.rgb.red, c.rgb.green, c.rgb.blue], [16, 128, 255]);
}

// 3. run: group on top holding layers in order, opacity on the group, one history step, one fill per group
{
    const { PD, doc, log } = setup();
    const lines = [
        { group: 'box', points: [[0, 0], [100, 100]] }, { group: 'vp1', points: [[0, 10], [900, 20]] }, { group: 'vp1', points: [[0, 30], [900, 40]] },
        { group: 'vp3', points: [[10, 0], [20, 700]] }, { group: 'horizon', points: [[0, 400], [1000, 400]] }
    ];
    PD.run(spec(lines));
    assert.equal(log.filter((l) => l.startsWith('history ')).length, 1, 'one history step');
    assert.equal(log.filter((l) => l.startsWith('fill ')).length, 4, 'one fill per non-empty group');
    assert.ok(log.some((l) => l === 'fill 2 0,200,255 aa=true'), 'both vp1 lines share one fill: ' + log.join(' | '));
    assert.equal(doc.layerSets.length, 1);
    assert.equal(doc.layerSets[0].name, PD.GROUP_NAME);
    assert.equal(doc.layerSets[0].opacity, 80);
    const moved = log.filter((l) => l.startsWith('move ')).map((l) => l.split(' ')[1]);
    assert.equal(moved.length, 4);
    assert.equal(log.filter((l) => l === 'path-').length, 4, 'every work path removed');
    assert.ok(log.indexOf('group+') > log.lastIndexOf('layer+'), 'group made after its layers');
}

// 4. running again replaces the old group
{
    const { PD, doc, log } = setup();
    const one = spec([{ group: 'box', points: [[0, 0], [100, 100]] }]);
    PD.run(one);
    PD.run(one);
    assert.equal(doc.layerSets.length, 1, 'still one group');
    assert.equal(log.filter((l) => l.startsWith('removed ')).length, 1, 'old group removed once');
}

// 5. a selection is stored, cleared while drawing and loaded back; nothing is left behind
{
    const { PD, doc, log } = setup({ selection: true });
    PD.run(spec([{ group: 'box', points: [[0, 0], [100, 100]] }]));
    const stored = log.indexOf('selection stored'), cleared = log.indexOf('deselect'), filled = log.findIndex((l) => l.startsWith('fill ')), loaded = log.indexOf('selection loaded');
    assert.ok(stored !== -1 && stored < cleared && cleared < filled && filled < loaded, 'store, clear, fill, load: ' + log.join(' | '));
    assert.ok(log.includes('channel-'), 'temp channel removed');
    assert.equal(doc.selected, true);
    const none = setup();
    none.PD.run(spec([{ group: 'box', points: [[0, 0], [100, 100]] }]));
    assert.ok(!none.log.includes('selection stored'), 'no selection, nothing stored');
}

// 6. failing fill still removes the work path and restores the selection and dialog mode
{
    const { PD, doc, app, log } = setup({ selection: true, failFill: true });
    assert.throws(() => PD.run(spec([{ group: 'box', points: [[0, 0], [100, 100]] }])), /boom/);
    assert.ok(log.includes('path-'), 'work path removed after failure');
    assert.ok(log.includes('selection loaded'), 'selection restored after failure');
    assert.equal(app.displayDialogs, 'ALL');
    assert.equal(doc.layerSets.length, 0, 'no half-built group');
}

// 7. wrong canvas size is refused before anything is drawn
{
    const { PD, log } = setup();
    assert.throws(() => PD.run(Object.assign(spec([{ group: 'box', points: [[0, 0], [1, 1]] }]), { width: 999 })), /kích thước/);
    assert.equal(log.length, 0);
}

console.log('PASS: perspective-draw (stroke polygons, layer order, replace, selection, cleanup, size guard)');
