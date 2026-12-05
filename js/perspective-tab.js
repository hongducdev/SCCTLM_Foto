/*
 * Tab Phối cảnh: dựng hộp bằng cách kéo điểm hoặc chọn mẫu 1/2/3 điểm tụ, xem trước lưới trên ảnh đang mở, rồi tạo nhóm layer
 * lưới phủ kín canvas trong Photoshop. Hình học nằm ở js/perspective-geometry.js, vẽ preview ở js/perspective-preview.js,
 * vẽ layer thật ở jsx/perspective-draw.jsx (qua window.scctlmFotoRunPerspective).
 */
(function () {
    'use strict';

    var STORE_KEY = 'scctlmFotoPerspective';
    var DEFAULT_W = 3000;
    var DEFAULT_H = 2000;
    var THUMB_SIDE = 640;
    var POLL_MS = 1500;
    var STATUS_MS = 3000;
    var DEFAULT_PREFS = { kind: 2, axis: 'free', lens: 'straight', density: 18, color: '#00c8ff', opacity: 70, showImage: true };
    var HEX = /^#[0-9a-fA-F]{6}$/;
    var NO_SCRIPT = 'SCCTLM_MISSING';

    var P, cs, preview;
    var el = {};
    var prefs = {};
    var state = null;
    var doc = { key: '', has: false, w: DEFAULT_W, h: DEFAULT_H, mode: '' };
    var syncing = false;
    var lastSync = 0;

    function loadPrefs() {
        var saved = {}, out = {};
        try { saved = JSON.parse(window.localStorage.getItem(STORE_KEY)) || {}; } catch (e) { saved = {}; }
        Object.keys(DEFAULT_PREFS).forEach(function (key) { out[key] = saved[key] !== undefined ? saved[key] : DEFAULT_PREFS[key]; });
        if ([1, 2, 3].indexOf(out.kind) === -1) out.kind = DEFAULT_PREFS.kind;
        if (P.AXES.indexOf(out.axis) === -1) out.axis = 'free';
        if (P.LENSES.indexOf(out.lens) === -1) out.lens = 'straight';
        out.density = Math.max(P.DENSITY.min, Math.min(P.DENSITY.max, parseInt(out.density, 10) || P.DENSITY.def));
        out.opacity = Math.max(1, Math.min(100, parseInt(out.opacity, 10) || DEFAULT_PREFS.opacity));
        if (typeof out.color !== 'string' || !HEX.test(out.color)) out.color = DEFAULT_PREFS.color;
        out.showImage = out.showImage !== false;
        return out;
    }

    function savePrefs() {
        try { window.localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (e) { window.console.warn('SCCTLM_Foto phối cảnh: không lưu được thiết lập', e); }
    }

    function status(text, isError) {
        if (!window.scctlmFotoStatus) return;
        window.scctlmFotoStatus(text, isError);
        if (!isError && text) setTimeout(function () { window.scctlmFotoStatus(''); }, STATUS_MS);
    }

    function busy() { return !!(window.scctlmFotoIsBusy && window.scctlmFotoIsBusy()); }

    function clone(value) { return JSON.parse(JSON.stringify(value)); }

    // ---------- hiển thị ----------
    function setPressed(group, value) {
        Array.prototype.forEach.call(group.querySelectorAll('.persp-opt'), function (button) {
            var on = button.getAttribute('data-value') === String(value);
            button.classList.toggle('is-active', on);
            button.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function paintSlider(slider, output, text) {
        var span = Number(slider.max) - Number(slider.min);
        slider.style.setProperty('--fill', ((Number(slider.value) - Number(slider.min)) / span * 100) + '%');
        output.textContent = text;
    }

    function refreshControls() {
        setPressed(el.groups.preset, state.kind);
        setPressed(el.groups.axis, state.axis);
        setPressed(el.groups.lens, state.lens);
        setPressed(el.groups.vertical, state.kind === 1 ? '' : state.kind);
        el.density.value = String(state.density);
        paintSlider(el.density, el.densityValue, String(state.density));
        el.opacity.value = String(prefs.opacity);
        paintSlider(el.opacity, el.opacityValue, prefs.opacity + '%');
        el.color.value = prefs.color;
        el.colorHex.textContent = prefs.color.toUpperCase();
        el.showImage.checked = prefs.showImage;
        // Dọc 90° chỉ có nghĩa khi có cạnh đứng riêng; một điểm tụ thì cạnh đứng luôn thẳng
        el.groups.axis.querySelector('[data-value="horizontal"]').disabled = state.kind === 1;
        el.groups.axis.querySelector('[data-value="vertical"]').disabled = state.kind === 1;
    }

    function refreshDocNote() {
        var text;
        if (!doc.has) text = 'Chưa mở ảnh. Đang dùng khung mẫu ' + doc.w + ' × ' + doc.h + ' px.';
        else if (doc.mode && doc.mode !== 'RGB') text = 'Ảnh ' + doc.mode + ' (' + doc.w + ' × ' + doc.h + ' px). Tạo lưới cần ảnh RGB.';
        else text = 'Ảnh đang mở: ' + doc.w + ' × ' + doc.h + ' px.';
        el.docNote.textContent = text;
        el.docNote.classList.toggle('is-warn', doc.has && !!doc.mode && doc.mode !== 'RGB');
    }

    function pushPreview() {
        preview.set({ state: state, color: prefs.color, opacity: prefs.opacity, showImage: prefs.showImage });
    }

    function render() {
        refreshControls();
        refreshDocNote();
        pushPreview();
    }

    // ---------- ảnh đang mở ----------
    function resetState() {
        state = P.defaults(doc.w, doc.h, prefs.kind, prefs);
    }

    function fileUrl(path) {
        var clean = String(path).replace(/\\/g, '/');
        return (clean.charAt(0) === '/' ? 'file://' : 'file:///') + encodeURI(clean) + '?t=' + Date.now();
    }

    function loadThumbnail() {
        if (!doc.has || !prefs.showImage) { preview.set({ image: null }); return; }
        var wanted = doc.key;
        cs.evalScript('typeof $._ext_PERSPECTIVE==="object"?$._ext_PERSPECTIVE.thumbnail(' + THUMB_SIDE + '):"' + NO_SCRIPT + '"', function (res) {
            var parts = String(res || '').split('|'), image;
            if (parts.length !== 4 || wanted !== doc.key) return;
            image = new Image();
            image.onload = function () { if (wanted === doc.key) preview.set({ image: image }); };
            image.onerror = function () { if (wanted === doc.key) preview.set({ image: null }); };
            image.src = fileUrl(parts[0]);
        });
    }

    function parseInfo(res) {
        var parts = String(res || '').split('|'), w = parseInt(parts[1], 10), h = parseInt(parts[2], 10);
        if (parts.length !== 4 || !(w > 0) || !(h > 0)) return null;
        return { key: parts[0] + '|' + w + '|' + h, has: true, w: w, h: h, mode: parts[3] };
    }

    // Hỏi Photoshop ảnh nào đang mở; đổi ảnh hoặc đổi kích thước thì dựng lại khung và chụp lại nền
    function syncDoc(force, done) {
        if (syncing || busy()) { if (done) done(false); return; }
        syncing = true;
        lastSync = Date.now();
        try {
            cs.evalScript('typeof $._ext_PERSPECTIVE==="object"?$._ext_PERSPECTIVE.info():"' + NO_SCRIPT + '"', function (res) {
                syncing = false;
                var next = parseInfo(res), changed = false;
                if (next) {
                    changed = force || next.key !== doc.key;
                    doc = next;
                } else if (doc.has || force) {
                    changed = true;
                    doc = { key: '', has: false, w: DEFAULT_W, h: DEFAULT_H, mode: '' };
                }
                if (changed) {
                    resetState();
                    preview.set({ image: null });
                    render();
                    loadThumbnail();
                } else if (next && next.mode !== doc.mode) {
                    refreshDocNote();
                }
                if (done) done(changed);
            });
        } catch (e) {
            syncing = false;
            if (done) done(false);
        }
    }

    function pollSoon() {
        if (document.querySelector('.tab-pane[data-tab="perspective"]').hidden) return;
        if (Date.now() - lastSync > POLL_MS) syncDoc(false);
    }

    // ---------- điều khiển ----------
    function onChange(next) { state = next; }

    function commit() { render(); }

    function setKind(kind, reset) {
        prefs.kind = kind;
        state = reset ? P.defaults(doc.w, doc.h, kind, state) : P.setKind(state, kind);
        savePrefs();
        render();
    }

    function setAxis(axis) {
        var next = clone(state);
        next.axis = axis;
        state = P.constrain(next, 'VL');
        prefs.axis = axis;
        savePrefs();
        render();
    }

    function setLens(lens) {
        var next = clone(state);
        next.lens = lens;
        state = P.constrain(next, 'T');
        prefs.lens = lens;
        savePrefs();
        render();
    }

    function create() {
        if (busy() || el.create.disabled) return;
        el.create.disabled = true;
        // Tạo lưới theo đúng ảnh đang mở: nếu ảnh vừa đổi thì cập nhật khung và để người dùng xem lại trước khi vẽ
        cs.evalScript('typeof $._ext_PERSPECTIVE==="object"?$._ext_PERSPECTIVE.info():"' + NO_SCRIPT + '"', function (res) {
            var now = parseInfo(res);
            if ((now && now.key !== doc.key) || (!now && doc.has)) {
                el.create.disabled = false;
                syncDoc(true);
                status('Ảnh đã đổi. Đã cập nhật khung, hãy xem lại rồi bấm Tạo lưới.', true);
                return;
            }
            var spec = P.makeSpec(state, { color: prefs.color, opacity: prefs.opacity });
            window.scctlmFotoRunPerspective(spec, function (result) {
                el.create.disabled = false;
                if (result === 'SCCTLM_OK') status('✓ Đã tạo lưới phối cảnh');
            });
        });
    }

    function bind(root) {
        Array.prototype.forEach.call(root.querySelectorAll('.persp-segment'), function (group) {
            group.addEventListener('click', function (event) {
                var button = event.target.closest ? event.target.closest('.persp-opt') : null;
                if (!button || button.disabled) return;
                var key = group.getAttribute('data-key'), value = button.getAttribute('data-value');
                if (key === 'preset') setKind(parseInt(value, 10), true);
                else if (key === 'vertical') setKind(parseInt(value, 10), state.kind === 1);
                else if (key === 'axis') setAxis(value);
                else if (key === 'lens') setLens(value);
            });
        });
        el.density.addEventListener('input', function () {
            var next = clone(state);
            next.density = parseInt(el.density.value, 10);
            state = P.constrain(next, 'T');
            prefs.density = state.density;
            paintSlider(el.density, el.densityValue, String(state.density));
            pushPreview();
        });
        el.density.addEventListener('change', function () { savePrefs(); });
        el.opacity.addEventListener('input', function () {
            prefs.opacity = parseInt(el.opacity.value, 10);
            paintSlider(el.opacity, el.opacityValue, prefs.opacity + '%');
            pushPreview();
        });
        el.opacity.addEventListener('change', function () { savePrefs(); });
        el.color.addEventListener('input', function () {
            if (!HEX.test(el.color.value)) return;
            prefs.color = el.color.value;
            el.colorHex.textContent = prefs.color.toUpperCase();
            pushPreview();
        });
        el.color.addEventListener('change', function () { savePrefs(); });
        el.showImage.addEventListener('change', function () {
            prefs.showImage = el.showImage.checked;
            savePrefs();
            pushPreview();
            if (prefs.showImage) loadThumbnail(); else preview.set({ image: null });
        });
        el.refresh.addEventListener('click', function () {
            if (syncing || busy()) return;
            el.refresh.classList.add('is-loading');
            syncDoc(true, function () { el.refresh.classList.remove('is-loading'); });
        });
        el.create.addEventListener('click', create);

        var tabButton = document.querySelector('.tab-button[data-tab="perspective"]');
        if (tabButton) tabButton.addEventListener('click', function () { setTimeout(function () { preview.redraw(); syncDoc(false); }, 0); });
        window.addEventListener('focus', pollSoon);
        root.addEventListener('mouseenter', pollSoon);
    }

    window.scctlmFotoInitPerspective = function () {
        var root = document.querySelector('.persp');
        P = window.scctlmFotoPerspective;
        if (!root || !P || !window.scctlmFotoPerspectivePreview || !window.CSInterface) return;
        cs = new window.CSInterface();
        el.groups = {};
        Array.prototype.forEach.call(root.querySelectorAll('.persp-segment'), function (group) { el.groups[group.getAttribute('data-key')] = group; });
        ['density', 'opacity', 'color', 'color-hex', 'show-image', 'refresh', 'create', 'doc'].forEach(function (name) {
            var camel = name.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
            el[camel === 'doc' ? 'docNote' : camel] = root.querySelector('.persp-' + (name === 'color' ? 'color-input' : name));
        });
        el.densityValue = root.querySelector('.persp-density-value');
        el.opacityValue = root.querySelector('.persp-opacity-value');
        el.density.min = String(P.DENSITY.min);
        el.density.max = String(P.DENSITY.max);
        prefs = loadPrefs();
        preview = window.scctlmFotoPerspectivePreview.create(root.querySelector('.persp-canvas'), { onChange: onChange, onCommit: commit });
        resetState();
        bind(root);
        // Không hỏi Photoshop lúc khởi động: chụp ảnh nền nhân đôi tài liệu, chỉ làm khi người dùng mở tab
        render();
    };
}());
