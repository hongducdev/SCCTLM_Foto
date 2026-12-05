/*
 * Phối cảnh: hình học thuần (không DOM, không Photoshop) cho tab Phối cảnh.
 * Dùng chung cho xem trước trong panel và cho bản vẽ gửi sang jsx/perspective-draw.jsx, nên hai bên không thể lệch nhau.
 *
 * Mô hình (toạ độ px của canvas Photoshop, gốc ở góc trên trái):
 *   kind 1  một điểm tụ VL. T và B là hai góc đối nhau của mặt trước (hình chữ nhật thẳng hàng với khung); dl là độ sâu về phía VL.
 *   kind 2  hai điểm tụ VL, VR. Cạnh trước đứng là T (trên) -> B (dưới); cạnh đứng song song nhau; dl / dr là độ sâu về phía VL / VR.
 *   kind 3  như kind 2 nhưng các cạnh đứng cũng hội tụ về điểm tụ thứ ba VZ (B luôn nằm trên đường T -> VZ).
 * Điểm tụ là giao của hai cạnh song song trong thế giới thực (hình học xạ ảnh công khai); lưới là các tia đều theo góc quanh
 * từng điểm tụ, cắt theo canvas. Ống kính Góc rộng / Mắt cá bẻ cong đường bằng phép nén xuyên tâm r' = F * atan(r / F):
 * xấp xỉ về mặt thị giác, không mô phỏng một ống kính cụ thể.
 */
(function (root) {
    'use strict';

    var GROUPS = ['box', 'horizon', 'vp1', 'vp2', 'vp3'];
    var AXES = ['free', 'horizontal', 'vertical'];
    var LENSES = ['straight', 'wide', 'fisheye'];
    // F = hệ số * nửa đường chéo canvas; nhỏ hơn thì cong nhiều hơn
    var LENS_FACTOR = { wide: 2.2, fisheye: 1 };
    var LENS_SEGMENTS = { straight: 1, wide: 24, fisheye: 32 };
    var RAY_POINTS = { straight: 2, wide: 40, fisheye: 56 };
    var DENSITY = { min: 4, max: 60, def: 18 };
    var MAX_RAYS = 90;
    var MAX_LINES = 420;
    var MAX_LINE_POINTS = 96;
    var MAX_TOTAL_POINTS = 20000;
    var MAX_SIDE = 60000;
    var CLIP_MARGIN = 4;          // px: đường nhô ra ngoài mép canvas để phủ kín
    var FAR = 2.5;                // điểm tụ cách tâm tối đa FAR * cạnh dài
    var MIN_DEPTH = 0.05;
    var MAX_DEPTH = 0.95;
    var MIN_EDGE = 6;
    var EPS = 1e-9;
    var HEX = /^#[0-9a-fA-F]{6}$/;

    // ---------- vector ----------
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
    function mul(a, k) { return [a[0] * k, a[1] * k]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
    function cross(a, b) { return a[0] * b[1] - a[1] * b[0]; }
    function len(a) { return Math.sqrt(dot(a, a)); }
    function unit(a) { var l = len(a); return l < EPS ? [0, 1] : [a[0] / l, a[1] / l]; }
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function finite(v) { return typeof v === 'number' && isFinite(v); }
    function round2(v) { return Math.round(v * 100) / 100; }
    function copy(p) { return [p[0], p[1]]; }

    // Giao của đường (p, d) và đường (q, e); null nếu song song
    function intersect(p, d, q, e) {
        var den = cross(d, e);
        if (Math.abs(den) < EPS) return null;
        var t = cross(sub(q, p), e) / den;
        return add(p, mul(d, t));
    }

    // Liang-Barsky: đoạn p + t*d, t trong [t0, t1], cắt theo hình chữ nhật [x0, y0, x1, y1]; null nếu ngoài
    function clipParam(p, d, rect, t0, t1) {
        var edges = [[-d[0], p[0] - rect[0]], [d[0], rect[2] - p[0]], [-d[1], p[1] - rect[1]], [d[1], rect[3] - p[1]]], i, pk, qk, r;
        for (i = 0; i < 4; i += 1) {
            pk = edges[i][0]; qk = edges[i][1];
            if (Math.abs(pk) < EPS) { if (qk < 0) return null; continue; }
            r = qk / pk;
            if (pk < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return t0 > t1 ? null : [t0, t1];
    }

    // Cắt một đường gấp khúc theo hình chữ nhật; có thể ra nhiều đoạn
    function clipPolyline(points, rect) {
        var out = [], cur = null, i, a, b, c;
        for (i = 0; i + 1 < points.length; i += 1) {
            a = points[i]; b = points[i + 1];
            c = clipParam(a, sub(b, a), rect, 0, 1);
            if (!c) { cur = null; continue; }
            var s = lerp(a, b, c[0]), e = lerp(a, b, c[1]);
            if (cur && c[0] <= EPS) { cur.push(e); } else { cur = [s, e]; out.push(cur); }
            if (c[1] < 1 - EPS) cur = null;
        }
        return out;
    }

    // ---------- ống kính ----------
    function frame(width, height) { return { c: [width / 2, height / 2], r: Math.sqrt(width * width + height * height) / 2 }; }

    function lensF(state) {
        var f = LENS_FACTOR[state.lens];
        return f ? f * frame(state.width, state.height).r : 0;
    }

    function distort(state, p) {
        var F = lensF(state);
        if (!F) return copy(p);
        var c = frame(state.width, state.height).c, v = sub(p, c), r = len(v);
        if (r < EPS) return copy(p);
        return add(c, mul(v, F * Math.atan(r / F) / r));
    }

    function undistort(state, p) {
        var F = lensF(state);
        if (!F) return copy(p);
        var c = frame(state.width, state.height).c, v = sub(p, c), r = len(v);
        if (r < EPS) return copy(p);
        return add(c, mul(v, F * Math.tan(Math.min(r / F, Math.PI / 2 - 0.02)) / r));
    }

    // ---------- trạng thái ----------
    function defaults(width, height, kind, keep) {
        var W = width, H = height, s = {
            width: W, height: H, kind: kind,
            axis: keep && keep.axis || 'free', lens: keep && keep.lens || 'straight', density: keep && keep.density || DENSITY.def,
            T: [W * 0.5, H * 0.3], B: [W * 0.5, H * 0.65], VL: [-W * 0.25, H * 0.4], VR: [W * 1.25, H * 0.4], VZ: [W * 0.5, H * 1.4],
            dl: 0.2, dr: 0.2
        };
        if (kind === 1) { s.T = [W * 0.3, H * 0.3]; s.B = [W * 0.7, H * 0.65]; s.VL = [W * 0.5, H * 0.45]; s.dl = 0.5; }
        return constrain(s, 'T');
    }

    function setKind(state, kind) {
        if (kind === state.kind) return state;
        var s = clone(state);
        if (kind === 1 || state.kind === 1) return defaults(state.width, state.height, kind, state);
        s.kind = kind;
        if (kind === 3) {
            var dir = unit(sub(s.B, s.T));
            s.VZ = add(s.T, mul(dir, Math.max(state.height * 1.1, len(sub(s.B, s.T)) * 3)));
        }
        return constrain(s, 'VZ');
    }

    function clone(s) { return JSON.parse(JSON.stringify(s)); }

    // Giữ điểm trong vùng làm việc, áp khoá cạnh trục và ràng buộc B nằm trên đường T -> VZ
    function constrain(input, moved) {
        var s = clone(input), W = s.width, H = s.height, big = FAR * Math.max(W, H), c = frame(W, H).c, key, v, d, L, u, x, y;
        function box(p, lo, hi) { p[0] = clamp(p[0], lo[0], hi[0]); p[1] = clamp(p[1], lo[1], hi[1]); }
        function fixNaN(p, fallback) { if (!finite(p[0]) || !finite(p[1])) { p[0] = fallback[0]; p[1] = fallback[1]; } }
        fixNaN(s.T, [W / 2, H * 0.3]); fixNaN(s.B, [W / 2, H * 0.65]); fixNaN(s.VL, [W / 2, H * 0.45]);
        fixNaN(s.VR, [W * 1.5, H * 0.4]); fixNaN(s.VZ, [W / 2, H * 2.4]);
        s.dl = clamp(finite(s.dl) ? s.dl : 0.55, MIN_DEPTH, MAX_DEPTH);
        s.dr = clamp(finite(s.dr) ? s.dr : 0.55, MIN_DEPTH, MAX_DEPTH);
        s.density = Math.round(clamp(finite(s.density) ? s.density : DENSITY.def, DENSITY.min, DENSITY.max));
        if (AXES.indexOf(s.axis) === -1) s.axis = 'free';
        if (LENSES.indexOf(s.lens) === -1) s.lens = 'straight';
        for (key in { T: 1, B: 1 }) box(s[key], [-W * 0.5, -H * 0.5], [W * 1.5, H * 1.5]);
        for (key in { VL: 1, VR: 1, VZ: 1 }) box(s[key], [c[0] - big, c[1] - big], [c[0] + big, c[1] + big]);

        if (s.kind === 1) {
            if (Math.abs(s.B[0] - s.T[0]) < MIN_EDGE) s.B[0] = s.T[0] + MIN_EDGE;
            if (Math.abs(s.B[1] - s.T[1]) < MIN_EDGE) s.B[1] = s.T[1] + MIN_EDGE;
            return s;
        }
        if (s.axis === 'horizontal') {
            y = moved === 'VR' ? s.VR[1] : s.VL[1];
            s.VL[1] = y; s.VR[1] = y;
        }
        if (s.axis === 'vertical') {
            x = moved === 'B' ? s.B[0] : moved === 'VZ' && s.kind === 3 ? s.VZ[0] : s.T[0];
            s.T[0] = x; s.B[0] = x;
            if (s.kind === 3) s.VZ[0] = x;
        }
        if (len(sub(s.B, s.T)) < MIN_EDGE) s.B = [s.T[0], s.T[1] + MIN_EDGE];
        if (s.kind === 3) {
            if (moved !== 'B' && len(sub(s.VZ, s.T)) > MIN_EDGE) {
                u = unit(sub(s.VZ, s.T));
                s.B = add(s.T, mul(u, dot(sub(s.B, s.T), u)));
            }
            L = len(sub(s.B, s.T));
            if (L < MIN_EDGE) { s.B = [s.T[0], s.T[1] + MIN_EDGE]; L = MIN_EDGE; }
            v = unit(sub(s.B, s.T));
            d = dot(sub(s.VZ, s.T), v);
            // VZ không được nằm giữa T và B (hộp sẽ bị lật)
            if (d > -0.15 * L && d < 1.15 * L) d = d > 0.5 * L ? 1.15 * L : -0.15 * L;
            s.VZ = add(s.T, mul(v, d));
        }
        return s;
    }

    // Điểm kéo được trên preview: id, toạ độ mô hình (chưa méo)
    function corners(s) {
        var TL, TR, BL, BR, vl, vr, F, R;
        if (s.kind === 1) {
            F = [[s.T[0], s.T[1]], [s.B[0], s.T[1]], [s.B[0], s.B[1]], [s.T[0], s.B[1]]];
            R = F.map(function (p) { return lerp(p, s.VL, s.dl); });
            return { front: F, rear: R };
        }
        TL = lerp(s.T, s.VL, s.dl);
        TR = lerp(s.T, s.VR, s.dr);
        vl = s.kind === 3 ? sub(s.VZ, TL) : sub(s.B, s.T);
        vr = s.kind === 3 ? sub(s.VZ, TR) : sub(s.B, s.T);
        BL = intersect(s.B, sub(s.VL, s.B), TL, vl);
        BR = intersect(s.B, sub(s.VR, s.B), TR, vr);
        return {
            TL: TL, TR: TR, BL: BL, BR: BR,
            TBack: intersect(TL, sub(s.VR, TL), TR, sub(s.VL, TR)),
            BBack: BL && BR ? intersect(BL, sub(s.VR, BL), BR, sub(s.VL, BR)) : null
        };
    }

    function handles(state) {
        var s = state, k = corners(s), list = [];
        list.push({ id: 'T', point: copy(s.T) });
        list.push({ id: 'B', point: copy(s.B) });
        list.push({ id: 'VL', point: copy(s.VL), vanishing: true });
        if (s.kind >= 2) list.push({ id: 'VR', point: copy(s.VR), vanishing: true });
        if (s.kind === 3) list.push({ id: 'VZ', point: copy(s.VZ), vanishing: true });
        list.push({ id: 'DL', point: copy(s.kind === 1 ? k.rear[0] : k.TL) });
        if (s.kind >= 2) list.push({ id: 'DR', point: copy(k.TR) });
        return list;
    }

    // Kéo điểm id tới toạ độ mô hình pt (chưa méo); trả trạng thái mới đã ràng buộc
    function dragHandle(state, id, pt) {
        var s = clone(state), anchor, vp, uvec, t, l2;
        if (!finite(pt[0]) || !finite(pt[1])) return state;
        if (id === 'DL' || id === 'DR') {
            anchor = s.T;
            vp = id === 'DL' ? s.VL : s.VR;
            uvec = sub(vp, anchor);
            l2 = dot(uvec, uvec);
            if (l2 < EPS) return state;
            t = clamp(dot(sub(pt, anchor), uvec) / l2, MIN_DEPTH, MAX_DEPTH);
            s[id === 'DL' ? 'dl' : 'dr'] = t;
            return s;
        }
        if (['T', 'B', 'VL', 'VR', 'VZ'].indexOf(id) === -1) return state;
        s[id] = copy(pt);
        return constrain(s, id);
    }

    // ---------- đường ----------
    function sampleLine(a, b, n) {
        var pts = [], i;
        for (i = 0; i <= n; i += 1) pts.push(lerp(a, b, i / n));
        return pts;
    }

    function emit(out, state, group, pts, rect) {
        var bent = pts.map(function (p) { return distort(state, p); }), parts = clipPolyline(bent, rect);
        parts.forEach(function (part) {
            if (part.length >= 2) out.push({ group: group, points: part.map(function (p) { return [round2(p[0]), round2(p[1])]; }) });
        });
    }

    // Hướng các tia từ điểm tụ vp. Trong canvas: đều quanh 360 độ. Ngoài canvas: đều trên góc nhìn tới canvas
    // (nới thêm khi có ống kính vì phép nén kéo cả những tia lệch ra ngoài vào lại trong canvas).
    function raysFrom(vp, density, sample, rect) {
        function corners4(r) { return [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]; }
        function inRect(r) { return vp[0] >= r[0] && vp[0] <= r[2] && vp[1] >= r[1] && vp[1] <= r[3]; }
        function span(r, base) {
            var lo = Infinity, hi = -Infinity;
            corners4(r).forEach(function (p) {
                var v = sub(p, vp), g = Math.atan2(cross(base, v), dot(base, v));
                if (g < lo) lo = g;
                if (g > hi) hi = g;
            });
            return { lo: lo, hi: hi };
        }
        var dirs = [], count, i, a, base, visible, wide, lo, hi, ratio;
        if (inRect(rect)) {
            count = Math.min(MAX_RAYS, density);
            for (i = 0; i < count; i += 1) { a = 2 * Math.PI * i / count; dirs.push([Math.cos(a), Math.sin(a)]); }
            return dirs;
        }
        base = unit(sub([(rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2], vp));
        visible = span(rect, base);
        if (inRect(sample)) {
            // điểm tụ nằm trong vùng lấy mẫu nhưng ngoài canvas: lấy góc nhìn tới canvas, nới 25%
            var pad = (visible.hi - visible.lo) * 0.125;
            lo = visible.lo - pad; hi = visible.hi + pad;
        } else {
            wide = span(sample, base);
            lo = wide.lo; hi = wide.hi;
        }
        ratio = (hi - lo) / Math.max(visible.hi - visible.lo, 1e-6);
        count = Math.min(MAX_RAYS, Math.max(2, Math.ceil(density * ratio)));
        for (i = 0; i < count; i += 1) {
            a = lo + (hi - lo) * (i + 0.5) / count;
            dirs.push([base[0] * Math.cos(a) - base[1] * Math.sin(a), base[0] * Math.sin(a) + base[1] * Math.cos(a)]);
        }
        return dirs;
    }

    function parallelLines(dir, density, sample) {
        var nrm = [-dir[1], dir[0]], cs = [[sample[0], sample[1]], [sample[2], sample[1]], [sample[2], sample[3]], [sample[0], sample[3]]];
        var lo = Infinity, hi = -Infinity, out = [], i, off;
        cs.forEach(function (p) { var o = dot(nrm, p); if (o < lo) lo = o; if (o > hi) hi = o; });
        for (i = 0; i < density; i += 1) {
            off = lo + (hi - lo) * (i + 0.5) / density;
            out.push({ p: mul(nrm, off), d: dir });
        }
        return out;
    }

    // Vùng lấy mẫu trước khi nén: đủ lớn để sau khi nén vẫn phủ hết vùng cắt
    function sampleRect(state, rect) {
        var F = lensF(state), fr = frame(state.width, state.height), far, need, h;
        if (!F) return rect;
        far = Math.max.apply(null, [[rect[0], rect[1]], [rect[2], rect[1]], [rect[2], rect[3]], [rect[0], rect[3]]]
            .map(function (p) { return len(sub(p, fr.c)); }));
        need = F * Math.tan(Math.min(far * 1.02 / F, Math.PI / 2 - 0.05));
        h = Math.max(need, far);
        return [fr.c[0] - h, fr.c[1] - h, fr.c[0] + h, fr.c[1] + h];
    }

    // build(state, { rect }): rect = vùng cắt [x0, y0, x1, y1]; mặc định là canvas + lề CLIP_MARGIN
    function build(state, opts) {
        var s = state, W = s.width, H = s.height, rect = opts && opts.rect || [-CLIP_MARGIN, -CLIP_MARGIN, W + CLIP_MARGIN, H + CLIP_MARGIN];
        var sample = sampleRect(s, rect), out = [], k = corners(s), segN = LENS_SEGMENTS[s.lens], rayN = RAY_POINTS[s.lens];
        var edges = [], vps = [], i;

        function seg(a, b, group) { if (a && b) emit(out, s, group, sampleLine(a, b, segN), rect); }
        function rays(vp, group) {
            raysFrom(vp, s.density, sample, rect).forEach(function (d) {
                var t = clipParam(vp, d, sample, 0, Infinity), a, b;
                if (!t) return;
                a = add(vp, mul(d, t[0])); b = add(vp, mul(d, t[1]));
                emit(out, s, group, sampleLine(a, b, rayN - 1), rect);
            });
        }
        function parallels(dir, group) {
            parallelLines(dir, s.density, sample).forEach(function (l) {
                var t = clipParam(l.p, l.d, sample, -Infinity, Infinity), a, b;
                if (!t) return;
                a = add(l.p, mul(l.d, t[0])); b = add(l.p, mul(l.d, t[1]));
                emit(out, s, group, sampleLine(a, b, rayN - 1), rect);
            });
        }

        if (s.kind === 1) {
            for (i = 0; i < 4; i += 1) {
                edges.push([k.front[i], k.front[(i + 1) % 4]]);
                edges.push([k.rear[i], k.rear[(i + 1) % 4]]);
                edges.push([k.front[i], k.rear[i]]);
            }
        } else {
            edges = [[s.T, s.B], [s.T, k.TL], [s.T, k.TR], [s.B, k.BL], [s.B, k.BR], [k.TL, k.BL], [k.TR, k.BR], [k.TL, k.TBack], [k.TR, k.TBack]];
        }
        edges.forEach(function (e) { seg(e[0], e[1], 'box'); });

        if (s.kind === 1) {
            seg([sample[0], s.VL[1]], [sample[2], s.VL[1]], 'horizon');
        } else {
            var hd = unit(sub(s.VR, s.VL)), ht = clipParam(s.VL, hd, sample, -Infinity, Infinity);
            if (ht) seg(add(s.VL, mul(hd, ht[0])), add(s.VL, mul(hd, ht[1])), 'horizon');
        }

        rays(s.VL, 'vp1'); vps.push({ id: 'VL', point: copy(s.VL) });
        if (s.kind === 1) {
            parallels([1, 0], 'vp2');
            parallels([0, 1], 'vp3');
        } else {
            rays(s.VR, 'vp2'); vps.push({ id: 'VR', point: copy(s.VR) });
            if (s.kind === 3) { rays(s.VZ, 'vp3'); vps.push({ id: 'VZ', point: copy(s.VZ) }); }
            else parallels(unit(sub(s.B, s.T)), 'vp3');
        }
        return { kind: s.kind, vanishing: vps, lines: out };
    }

    // ---------- khung nhìn preview <-> px canvas ----------
    // Khung nhìn = canvas nới ra pad (tỉ lệ theo cạnh dài) mỗi phía, vừa vào pxW x pxH, giữ tỉ lệ
    function makeView(width, height, pxW, pxH, pad) {
        var m = Math.max(width, height) * (pad === undefined ? 0.35 : pad);
        var vw = width + 2 * m, vh = height + 2 * m, scale = Math.min(pxW / vw, pxH / vh);
        var ox = (pxW - vw * scale) / 2 + m * scale, oy = (pxH - vh * scale) / 2 + m * scale;
        return {
            scale: scale, rect: [-ox / scale, -oy / scale, (pxW - ox) / scale, (pxH - oy) / scale],
            toView: function (p) { return [p[0] * scale + ox, p[1] * scale + oy]; },
            toModel: function (p) { return [(p[0] - ox) / scale, (p[1] - oy) / scale]; }
        };
    }

    // ---------- gói gửi sang Photoshop ----------
    function thicknessFor(width, height) { return Math.max(1, Math.round(Math.max(width, height) / 1500)); }

    function makeSpec(state, style) {
        var built = build(state), st = style || {};
        return {
            v: 1, width: state.width, height: state.height,
            color: HEX.test(st.color) ? st.color.toLowerCase() : '#00c8ff',
            opacity: Math.round(clamp(finite(st.opacity) ? st.opacity : 70, 1, 100)),
            thickness: finite(st.thickness) ? st.thickness : thicknessFor(state.width, state.height),
            lines: built.lines
        };
    }

    function validSpec(spec) {
        var total = 0, i, j, line, p, lo, hiX, hiY;
        if (!spec || typeof spec !== 'object' || spec.v !== 1) return false;
        if (!Number.isInteger(spec.width) || !Number.isInteger(spec.height) || spec.width < 1 || spec.height < 1 || spec.width > MAX_SIDE || spec.height > MAX_SIDE) return false;
        if (typeof spec.color !== 'string' || !HEX.test(spec.color)) return false;
        if (!Number.isInteger(spec.opacity) || spec.opacity < 1 || spec.opacity > 100) return false;
        if (!finite(spec.thickness) || spec.thickness < 0.5 || spec.thickness > 50) return false;
        if (!Array.isArray(spec.lines) || spec.lines.length < 1 || spec.lines.length > MAX_LINES) return false;
        lo = -(CLIP_MARGIN + 1); hiX = spec.width + CLIP_MARGIN + 1; hiY = spec.height + CLIP_MARGIN + 1;
        for (i = 0; i < spec.lines.length; i += 1) {
            line = spec.lines[i];
            if (!line || GROUPS.indexOf(line.group) === -1 || !Array.isArray(line.points)) return false;
            if (line.points.length < 2 || line.points.length > MAX_LINE_POINTS) return false;
            total += line.points.length;
            if (total > MAX_TOTAL_POINTS) return false;
            for (j = 0; j < line.points.length; j += 1) {
                p = line.points[j];
                if (!Array.isArray(p) || p.length !== 2 || !finite(p[0]) || !finite(p[1])) return false;
                if (p[0] < lo || p[0] > hiX || p[1] < lo || p[1] > hiY) return false;
            }
        }
        return true;
    }

    // panel.js đưa spec dạng đối tượng; chuỗi JSON cũng được nhận (test, công cụ ngoài)
    var validator = {
        test: function (input) {
            var spec = input;
            if (typeof input === 'string') {
                try { spec = JSON.parse(input); } catch (e) { return false; }
            }
            return validSpec(spec);
        }
    };

    root.scctlmFotoPerspective = {
        GROUPS: GROUPS, AXES: AXES, LENSES: LENSES, DENSITY: DENSITY, MAX_LINES: MAX_LINES, MAX_LINE_POINTS: MAX_LINE_POINTS,
        MAX_TOTAL_POINTS: MAX_TOTAL_POINTS, CLIP_MARGIN: CLIP_MARGIN,
        defaults: defaults, setKind: setKind, constrain: constrain, handles: handles, dragHandle: dragHandle, corners: corners,
        distort: distort, undistort: undistort, build: build, makeView: makeView, makeSpec: makeSpec, thicknessFor: thicknessFor, spec: validator
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.scctlmFotoPerspective;
}(typeof window !== 'undefined' ? window : this));
