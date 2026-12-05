/* Vòng đời nút gọi Photoshop: idle → bf-busy (tối thiểu 450 ms) → bf-done (1200 ms) | bf-error (1600 ms) → idle.
   js/panel.js gọi begin() khi một lệnh bắt đầu chạy và end(res) khi Photoshop trả kết quả; nút được gắn là nút
   người dùng vừa bấm trong cùng lượt sự kiện. Lệnh nối tiếp (nạp bộ Action rồi chạy) nằm chung một vòng đời.
   Chuyển thể từ src/app/btn-flow.js của SCCTLM_Vector (Apache-2.0, xem NOTICE.md); icon tick/X dựa trên Lucide (ISC). */
(function () {
    'use strict';

    var MIN_BUSY = 450, DONE_MS = 1200, ERR_MS = 1600, SETTLE_MS = 150;
    var ICONS = {
        check: '<path class="bf-check" d="M20 6 9 17l-5-5"/>',
        x: '<g class="bf-xx"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></g>'
    };
    var OK = /^SCCTLM_(OK|EXISTS)$/;
    var CANCEL = 'SCCTLM_CANCEL';

    var clicked = null;
    var flow = null;

    // Nút vừa bấm chỉ có giá trị trong lượt sự kiện hiện tại: onclick gọi lệnh đồng bộ ngay sau đó
    document.addEventListener('click', function (event) {
        var b = event.target && event.target.closest ? event.target.closest('button') : null;
        if (!b || (b.closest && b.closest('.scctlm-foto-dialog, .tab-bar, .panel-header'))) return;
        clicked = b;
        setTimeout(function () { if (clicked === b) clicked = null; }, 0);
    }, true);

    function mark(b, name) {
        var old = b.querySelector('svg.bf-ic');
        if (old) old.parentNode.removeChild(old);
        if (!name) return;
        var holder = document.createElement('span');
        holder.innerHTML = '<svg class="bf-ic" viewBox="0 0 24 24" aria-hidden="true" data-bf="' + name + '">' + ICONS[name] + '</svg>';
        b.insertBefore(holder.firstChild, b.firstChild);
    }

    function setState(b, state) {
        b.classList.remove('bf-busy', 'bf-done', 'bf-error');
        if (state) b.classList.add('bf-' + state);
        if (state === 'busy') b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy');
        mark(b, state === 'done' ? 'check' : state === 'error' ? 'x' : null);
    }

    function finish(f) {
        if (flow === f) flow = null;
        var wait = Math.max(0, MIN_BUSY - (Date.now() - f.started));
        setTimeout(function () {
            if (f.cancelled && !f.failed) { setState(f.btn, null); return; }
            setState(f.btn, f.failed ? 'error' : 'done');
            setTimeout(function () {
                if (!f.btn.classList.contains('bf-busy')) setState(f.btn, null);
            }, f.failed ? ERR_MS : DONE_MS);
        }, wait);
    }

    // Gọi ngay khi panel.js bắt đầu gửi lệnh; trả về vòng đời đang chạy (hoặc null nếu không có nút)
    function begin() {
        var b = clicked;
        clicked = null;
        if (flow && (!b || b === flow.btn)) {
            if (flow.settle) { clearTimeout(flow.settle); flow.settle = 0; }
            flow.pending += 1;
            return flow;
        }
        if (flow && flow.settle) { clearTimeout(flow.settle); flow.settle = 0; finish(flow); }
        if (!b || !document.body.contains(b)) return null;
        flow = { btn: b, pending: 1, started: Date.now(), failed: false, cancelled: false, settle: 0 };
        setState(b, 'busy');
        return flow;
    }

    function end(f, res) {
        if (!f) return;
        f.pending -= 1;
        if (res === CANCEL) f.cancelled = true;
        else if (!OK.test(String(res))) f.failed = true;
        if (f.pending > 0) return;
        // Chờ một chút: lệnh nối tiếp (Action vừa nạp rồi chạy) gọi begin() trong khoảng này và giữ trạng thái bận
        f.settle = setTimeout(function () { f.settle = 0; finish(f); }, SETTLE_MS);
    }

    window.scctlmFotoButtonFlow = { begin: begin, end: end, setState: setState };
}());
