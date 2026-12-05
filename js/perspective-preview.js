/*
 * Phối cảnh: xem trước trên <canvas>. Vẽ ảnh nền (nếu có), lưới, hộp, điểm tụ và các điểm kéo; kéo điểm bằng chuột / bút / cảm ứng
 * hoặc bàn phím (Space đổi điểm đang chọn, phím mũi tên dịch điểm). Mọi tính toán nằm ở js/perspective-geometry.js; file này chỉ vẽ
 * và đổi toạ độ màn hình <-> px canvas Photoshop. Không gọi Photoshop khi kéo.
 */
(function () {
    'use strict';

    var PAD = 0.3;              // khung nhìn nới ra quanh canvas (tỉ lệ cạnh dài) để điểm tụ gần vẫn kéo được
    var HIT = 14;               // px màn hình: bán kính bắt điểm
    var KEY_STEP = 3;           // px màn hình mỗi lần bấm mũi tên (Shift: gấp 5)
    var WEIGHT = { box: 1.6, horizon: 1.3, vp1: 1, vp2: 1, vp3: 1 };
    var HANDLE_COLOR = { box: '#15c671', vanishing: '#ff7a1a' };

    function create(canvas, options) {
        var P = window.scctlmFotoPerspective;
        var ctx = canvas.getContext('2d');
        var model = { state: null, image: null, showImage: true, color: '#00c8ff', opacity: 70 };
        var cssW = 0, cssH = 0, dpr = 1, view = null, active = null, dragging = false, queued = false;

        function size() {
            var box = canvas.getBoundingClientRect();
            var w = Math.max(40, Math.round(box.width)), h = Math.max(40, Math.round(box.height));
            var ratio = window.devicePixelRatio || 1;
            if (w !== cssW || h !== cssH || ratio !== dpr) {
                cssW = w; cssH = h; dpr = ratio;
                canvas.width = Math.round(w * ratio);
                canvas.height = Math.round(h * ratio);
            }
        }

        function fit() {
            size();
            view = P.makeView(model.state.width, model.state.height, cssW, cssH, PAD);
        }

        function handlesOnScreen() {
            var s = model.state;
            return P.handles(s).map(function (h) {
                var screen = view.toView(P.distort(s, h.point));
                return { id: h.id, vanishing: !!h.vanishing, x: screen[0], y: screen[1] };
            });
        }

        function strokeLines(lines) {
            lines.forEach(function (line) {
                ctx.lineWidth = 1.2 * (WEIGHT[line.group] || 1);
                ctx.beginPath();
                line.points.forEach(function (p, i) {
                    var v = view.toView(p);
                    if (i) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]);
                });
                ctx.stroke();
            });
        }

        function draw() {
            queued = false;
            if (!model.state) return;
            fit();
            var s = model.state, a = view.toView([0, 0]), b = view.toView([s.width, s.height]);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            ctx.fillStyle = '#1d1d1d';
            ctx.fillRect(0, 0, cssW, cssH);
            // Canvas Photoshop: ảnh nền hoặc nền tối
            ctx.fillStyle = '#101010';
            ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
            if (model.showImage && model.image) ctx.drawImage(model.image, a[0], a[1], b[0] - a[0], b[1] - a[1]);

            var built = P.build(s, { rect: view.rect });
            ctx.lineJoin = 'round';
            ctx.lineCap = 'butt';
            ctx.strokeStyle = model.color;
            // Ngoài canvas: mờ; trong canvas: đúng độ mờ sẽ tạo ra
            ctx.globalAlpha = 0.28;
            strokeLines(built.lines);
            ctx.save();
            ctx.beginPath();
            ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
            ctx.clip();
            ctx.globalAlpha = Math.max(0.15, model.opacity / 100);
            strokeLines(built.lines);
            ctx.restore();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = 'rgba(255,255,255,.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(a[0] + 0.5, a[1] + 0.5, b[0] - a[0] - 1, b[1] - a[1] - 1);

            handlesOnScreen().forEach(function (h) {
                var on = h.id === active, r = on ? 7 : 5.5;
                ctx.beginPath();
                ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
                ctx.fillStyle = h.vanishing ? HANDLE_COLOR.vanishing : HANDLE_COLOR.box;
                ctx.fill();
                ctx.lineWidth = on ? 2 : 1.4;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
            });
        }

        function schedule() {
            if (queued) return;
            queued = true;
            (window.requestAnimationFrame || window.setTimeout)(draw, 16);
        }

        function pointer(event) {
            var box = canvas.getBoundingClientRect();
            return [event.clientX - box.left, event.clientY - box.top];
        }

        function nearest(pt) {
            var best = null, bestD = HIT * HIT;
            handlesOnScreen().forEach(function (h) {
                var d = (h.x - pt[0]) * (h.x - pt[0]) + (h.y - pt[1]) * (h.y - pt[1]);
                if (d <= bestD) { best = h.id; bestD = d; }
            });
            return best;
        }

        function moveTo(id, screenPt) {
            var next = P.dragHandle(model.state, id, P.undistort(model.state, view.toModel(screenPt)));
            if (next !== model.state) { model.state = next; if (options.onChange) options.onChange(next); }
            schedule();
        }

        canvas.addEventListener('pointerdown', function (event) {
            if (!model.state || event.button > 0) return;
            fit();
            var id = nearest(pointer(event));
            if (!id) return;
            active = id;
            dragging = true;
            try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* môi trường không hỗ trợ capture */ }
            canvas.focus();
            event.preventDefault();
            schedule();
        });
        canvas.addEventListener('pointermove', function (event) {
            if (!model.state) return;
            if (dragging && active) { moveTo(active, pointer(event)); return; }
            canvas.style.cursor = nearest(pointer(event)) ? 'grab' : 'default';
        });
        function release(event) {
            if (!dragging) return;
            dragging = false;
            try { canvas.releasePointerCapture(event.pointerId); } catch (e) { /* đã nhả */ }
            if (options.onCommit) options.onCommit(model.state);
        }
        canvas.addEventListener('pointerup', release);
        canvas.addEventListener('pointercancel', release);

        canvas.addEventListener('keydown', function (event) {
            if (!model.state) return;
            var ids = P.handles(model.state).map(function (h) { return h.id; }), at = ids.indexOf(active), step, dx = 0, dy = 0, h;
            if (event.key === ' ' || event.key === 'Enter') {
                active = ids[(at + 1) % ids.length];
                event.preventDefault();
                schedule();
                return;
            }
            if (event.key === 'ArrowLeft') dx = -1; else if (event.key === 'ArrowRight') dx = 1;
            else if (event.key === 'ArrowUp') dy = -1; else if (event.key === 'ArrowDown') dy = 1;
            else return;
            event.preventDefault();
            if (!active) active = ids[0];
            fit();
            step = KEY_STEP * (event.shiftKey ? 5 : 1);
            h = handlesOnScreen().filter(function (item) { return item.id === active; })[0];
            if (h) {
                moveTo(active, [h.x + dx * step, h.y + dy * step]);
                if (options.onCommit) options.onCommit(model.state);
            }
        });
        canvas.addEventListener('blur', function () { active = null; schedule(); });

        return {
            set: function (patch) {
                Object.keys(patch).forEach(function (key) { model[key] = patch[key]; });
                schedule();
            },
            state: function () { return model.state; },
            redraw: schedule
        };
    }

    window.scctlmFotoPerspectivePreview = { create: create, WEIGHT: WEIGHT };
}());
