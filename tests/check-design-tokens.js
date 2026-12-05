// Run: node tests/check-design-tokens.js
// Keeps the shared SCCTLM design system in step: token values, no weight 500, reduced-motion rules for every new animation,
// load order of the motion scripts, tab bar markup, and the button lifecycle (busy, done, error, chained commands, cancel).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const layout = read('css/layout.css');
const flowCss = read('css/button-flow.css');

// Tokens
const token = (name) => (layout.match(new RegExp('--' + name + ':\\s*([^;]+);')) || [])[1];
assert.equal(token('commit'), '#44ba76', 'commit green');
assert.equal(token('commit-ink'), '#04301a', 'text on commit green');
assert.equal(token('select'), '#e4e4e2', 'selected state');
assert.equal(token('select-ink'), '#151515', 'text on selected state');
assert.equal(token('primary'), 'var(--commit)', 'legacy --primary follows commit');
assert.equal(token('ink'), 'var(--select)', 'legacy --ink follows select');
assert.equal(token('green'), '#15c671', 'brand green stays for status dots');
for (const [name, value] of Object.entries({ 'h-sm': '20px', 'h-md': '26px', 'h-lg': '32px', 'r-lg': '18px', 'r-full': '999px', 'lu-sw': '1.75' })) {
    assert.equal(token(name), value, name);
}

// Segoe UI on Windows has no 500 weight
for (const file of fs.readdirSync(path.join(root, 'css')).filter((f) => f.endsWith('.css'))) {
    assert.doesNotMatch(read('css/' + file), /font(-weight)?:\s*500\b/, file + ' uses font weight 500');
}

// Every keyframe animation can be switched off
assert.match(flowCss, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.panel \*, \.panel \*::before, \.panel \*::after \{\s*animation: none !important;\s*transition: none !important;/, 'one reduced-motion block covers the panel');
assert.match(flowCss, /prefers-reduced-motion[\s\S]*\.bf-check \{ stroke-dashoffset: 0; \}/, 'tick stays drawn without motion');

// Load order: stylesheet before the focus ring, motion scripts after the tab switcher, button flow before panel.js
const order = (a, b, why) => assert.ok(html.indexOf(a) !== -1 && html.indexOf(a) < html.indexOf(b), why);
order('css/button-flow.css', 'css/focus-ring.css', 'button-flow.css before focus-ring.css');
order('js/tab-switcher.js', 'js/tab-motion.js', 'tab-motion.js after tab-switcher.js');
order('js/tab-motion.js', 'js/segment-motion.js', 'segment-motion.js after tab-motion.js');
order('js/button-flow.js', 'js/panel.js', 'button-flow.js before panel.js');

// Tab bar: every tab has a colour, a label span, and an icon in tab-motion.js
const tabs = [...html.matchAll(/<button class="tab-button[^"]*" role="tab" data-tab="([a-z]+)" data-color="(#[0-9a-f]{6})"[^>]*>[\s\S]*?<span class="tab-label">[^<]+<\/span><\/button>/g)];
assert.deepEqual(tabs.map((m) => m[1]), ['retouch', 'artboard', 'perspective', 'frame', 'explore'], 'tab markup');
const motionWindow = {};
vm.runInContext(read('js/tab-motion.js'), vm.createContext({ window: motionWindow }));
for (const [, tab, color] of tabs) {
    assert.ok(motionWindow.scctlmFotoTabMotion.icons[tab], 'icon for ' + tab);
    assert.match(layout, new RegExp('data-tab="' + tab + '"\\] \\{ --tc-on: ' + color + '; \\}'), 'fallback colour for ' + tab);
}

// Button lifecycle with a fake DOM and fake clock
function makeEnv() {
    let now = 0;
    let timers = [];
    const listeners = {};
    const body = { contains: () => true };
    const document = {
        body,
        addEventListener: (type, fn) => { listeners[type] = fn; },
        createElement: () => {
            const holder = { innerHTML: '' };
            Object.defineProperty(holder, 'firstChild', { get: () => ({ svg: holder.innerHTML }) });
            return holder;
        }
    };
    const button = () => {
        const classes = new Set();
        const attrs = {};
        const b = {
            children: [],
            classList: {
                add: (...c) => c.forEach((x) => classes.add(x)),
                remove: (...c) => c.forEach((x) => classes.delete(x)),
                contains: (c) => classes.has(c)
            },
            setAttribute: (k, v) => { attrs[k] = v; },
            removeAttribute: (k) => { delete attrs[k]; },
            querySelector: () => b.children[0] || null,
            insertBefore: (node) => { node.parentNode = { removeChild: () => b.children.shift() }; b.children.unshift(node); },
            closest: (sel) => (sel === 'button' ? b : null),
            classes,
            attrs
        };
        return b;
    };
    const context = {
        window: {},
        document,
        Date: { now: () => now },
        setTimeout: (fn, ms) => { const t = { at: now + (ms || 0), fn }; timers.push(t); return t; },
        clearTimeout: (t) => { timers = timers.filter((x) => x !== t); }
    };
    vm.runInContext(read('js/button-flow.js'), vm.createContext(context));
    const advance = (ms) => {
        const until = now + ms;
        for (;;) {
            timers.sort((a, b) => a.at - b.at);
            const next = timers[0];
            if (!next || next.at > until) break;
            timers.shift();
            now = next.at;
            next.fn();
        }
        now = until;
    };
    const click = (b) => listeners.click({ target: b });
    return { flow: context.window.scctlmFotoButtonFlow, button, click, advance };
}
const state = (b) => ['bf-busy', 'bf-done', 'bf-error'].filter((c) => b.classes.has(c)).join() || 'idle';

{
    const env = makeEnv();
    const b = env.button();
    env.click(b);
    const f = env.flow.begin();
    assert.equal(state(b), 'bf-busy', 'busy on click');
    assert.equal(b.attrs['aria-busy'], 'true');
    env.flow.end(f, 'SCCTLM_OK');
    env.advance(300);
    assert.equal(state(b), 'bf-busy', 'stays busy for at least 450 ms');
    env.advance(200);
    assert.equal(state(b), 'bf-done', 'done after a fast success');
    assert.match(b.children[0].svg, /data-bf="check"/, 'tick icon');
    env.advance(1200);
    assert.equal(state(b), 'idle', 'back to idle');
    assert.equal(b.children.length, 0, 'tick removed');
}
{
    const env = makeEnv();
    const b = env.button();
    env.click(b);
    const first = env.flow.begin();
    env.advance(1000);
    env.flow.end(first, 'SCCTLM_OK');
    const second = env.flow.begin(); // chained command started from the done callback, no click
    assert.equal(second, first, 'chained command joins the same flow');
    env.advance(1000);
    assert.equal(state(b), 'bf-busy', 'still busy while the chained command runs');
    env.flow.end(second, 'SCCTLM_ERROR#1: x');
    env.advance(200);
    assert.equal(state(b), 'bf-error', 'error when any step fails');
    assert.match(b.children[0].svg, /data-bf="x"/, 'x icon');
    env.advance(1600);
    assert.equal(state(b), 'idle');
}
{
    const env = makeEnv();
    const b = env.button();
    env.click(b);
    const f = env.flow.begin();
    env.advance(600);
    env.flow.end(f, 'SCCTLM_CANCEL');
    env.advance(200);
    assert.equal(state(b), 'idle', 'cancel returns to idle without a tick');
}
{
    const env = makeEnv();
    env.advance(10);
    assert.equal(env.flow.begin(), null, 'no flow without a clicked button (keyboard shortcut)');
}

// Round 2 polish: picker 4 dots, segment icons, keyframes, and toast behaviour
for (const cls of ['brush-pill', 'rim-pill']) {
    const m = html.match(new RegExp('<label class="' + cls + '"[\\s\\S]*?<\\/label>'));
    assert.ok(m, cls + ' exists');
    assert.equal((m[0].match(/<circle\b/g) || []).length, 4, cls + ' palette icon has 4 circles');
}
for (const keyframe of ['pkTilt', 'pkDot', 'pkSpin', 'pkDip', 'fo-spin']) {
    assert.match(flowCss, new RegExp('@keyframes ' + keyframe + '\\b'), keyframe + ' keyframe in button-flow.css');
}
assert.match(layout, /@keyframes seg-kick\b/, 'seg-kick keyframe in layout.css');

const iconSegments = [
    ['persp-segment[preset]', /<div class="persp-segment"[^>]*data-key="preset">([\s\S]*?)<\/div>/],
    ['persp-segment[lens]', /<div class="persp-segment"[^>]*data-key="lens">([\s\S]*?)<\/div>/],
    ['ef-segment', /<div class="ef-segment"[^>]*>([\s\S]*?)<\/div>/]
];
for (const [name, re] of iconSegments) {
    const seg = html.match(re);
    assert.ok(seg, name + ' exists');
    const buttons = [...seg[1].matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)];
    assert.ok(buttons.length >= 2, name + ' has buttons');
    for (const [, inner] of buttons) {
        assert.match(inner, /<svg class="seg-ic"/, name + ' button has svg.seg-ic');
    }
}

assert.match(html, /<div class="panel-toast" hidden>[\s\S]*?<div class="panel-status" role="status"><\/div>[\s\S]*?<button[^>]*class="panel-toast-close"/, 'panel-status and close button live inside panel-toast');

// Toast behaviour in panel.js with a minimal fake DOM and fake clock
{
    let now = 0;
    let timers = [];
    let rafs = [];
    let reduce = false;
    let footerHeight = 64;
    const classes = new Set();
    const attrs = {};
    const styles = {};
    let closeHandler = null;
    const statusBox = { textContent: '', className: 'panel-status', hidden: false };
    const toast = {
        hidden: true,
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            contains: (c) => classes.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = v; },
        style: { setProperty: (k, v) => { styles[k] = v; } }
    };
    const closeBtn = { addEventListener: (type, fn) => { if (type === 'click') closeHandler = fn; } };
    const footer = { getBoundingClientRect: () => ({ width: footerHeight ? 288 : 0, height: footerHeight }) };
    const panelCtx = {
        CSInterface: function () {
            this.getSystemPath = () => '';
            this.evalScript = () => {};
        },
        SystemPath: { EXTENSION: 'extension' },
        document: {
            body: { classList: { add() {}, remove() {} } },
            documentElement: { clientWidth: 300 },
            querySelector: (sel) => ({ '.panel-status': statusBox, '.panel-toast': toast, '.panel-toast-close': closeBtn }[sel] || null),
            querySelectorAll: (sel) => (sel.includes('.ab-footer') ? [footer] : [])
        },
        window: {
            location: { pathname: '' },
            console: { warn() {} },
            matchMedia: () => ({ matches: reduce }),
            requestAnimationFrame: (fn) => rafs.push(fn)
        },
        alert: () => {},
        setTimeout: (fn, ms) => { const t = { at: now + (ms || 0), fn }; timers.push(t); return t; },
        clearTimeout: (t) => { timers = timers.filter((x) => x !== t); }
    };
    vm.runInContext(read('js/panel.js'), vm.createContext(panelCtx));
    const flushTimers = (ms) => {
        const until = now + ms;
        while (timers.length) {
            timers.sort((a, b) => a.at - b.at);
            if (timers[0].at > until) break;
            const next = timers.shift();
            now = next.at;
            next.fn();
        }
        now = until;
    };

    panelCtx.window.scctlmFotoStatus('Đã lưu');
    assert.equal(toast.hidden, false, 'toast becomes visible');
    assert.equal(attrs['data-kind'], 'info', 'info kind');
    assert.equal(statusBox.textContent, 'Đã lưu');
    assert.equal(styles['--toast-bottom'], '72px', 'toast lifts above visible sticky footer');
    while (rafs.length) rafs.shift()();
    assert.equal(classes.has('is-in'), true, 'toast animates in');

    footerHeight = 0;
    panelCtx.window.scctlmFotoStatus('Lỗi mạng', true);
    assert.equal(attrs['data-kind'], 'error', 'error kind');
    assert.match(statusBox.className, /\bis-error\b/);
    assert.equal(styles['--toast-bottom'], '8px', 'toast sits 8px from bottom when no sticky footer is visible');

    assert.equal(typeof closeHandler, 'function', 'close button wired');
    closeHandler();
    assert.equal(statusBox.textContent, '', 'close clears status text');
    assert.equal(classes.has('is-in'), false, 'close starts fade-out');
    flushTimers(200);
    assert.equal(toast.hidden, true, 'toast hidden after 200ms fade-out');

    reduce = true;
    panelCtx.window.scctlmFotoStatus('Nhanh');
    assert.equal(classes.has('is-in'), true, 'reduced motion shows immediately');
    panelCtx.window.scctlmFotoStatus('');
    assert.equal(toast.hidden, true, 'reduced motion hides immediately');
}

// Round 3 full parity: neutral --select, Artboard v2 card, no hardcoded Segoe UI stack, primary button heights, dialog commit button, 4px cp-list scrollbar, tab-switcher data-tab
assert.equal(token('select'), '#e4e4e2', '--select stays neutral #e4e4e2 like SCCTLM_Vector');
for (const id of ['ab2-card', 'ab2-stage', 'ab2-cats', 'ab2-chips', 'ab2-bgs', 'ab2-doc', 'ab2-create']) {
    assert.ok(html.includes('id="' + id + '"'), 'Artboard v2 has #' + id);
}
for (const file of fs.readdirSync(path.join(root, 'css')).filter((f) => f.endsWith('.css'))) {
    const css = read('css/' + file).replace(/--font-ui:[^;]+;/g, '');
    assert.doesNotMatch(css, /"Segoe UI",\s*Tahoma,\s*sans-serif/, file + ' still hardcodes Segoe UI stack');
}
assert.match(read('css/color-presets.css'), /\.cp-mix-apply\s*\{[\s\S]*?height:\s*var\(--h-lg\)/, 'cp-mix-apply uses --h-lg');
assert.match(read('css/color-presets.css'), /\.cp-list::-webkit-scrollbar\s*\{\s*width:\s*4px;/, 'cp-list scrollbar is 4px');
assert.match(read('css/explore.css'), /\.explore\s+\.explore-red\s*\{[\s\S]*?height:\s*var\(--h-lg\)/, 'explore-red uses --h-lg');
assert.match(layout, /\.scctlm-foto-dialog-actions button\.is-primary\s*\{[\s\S]*?background:\s*var\(--commit\)/, 'dialog primary button uses --commit');
assert.match(read('js/tab-switcher.js'), /document\.body\.setAttribute\('data-tab'/, 'tab-switcher syncs body[data-tab]');
