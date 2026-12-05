/* Pill trượt cho nhóm nút chọn một (segmented): Artboard, Phối cảnh, Watermark.
   Chuyển thể từ src/app/seg-motion.js của SCCTLM_Vector (Apache-2.0, xem NOTICE.md). */
(function () {
    'use strict';

    var ROWS = ['.ab2-seg', '.ab2-album-seg', '.ab2-doc', '.persp-segment', '.ef-mode', '.ef-segment'];
    var placers = [];

    function buttonsOf(row) {
        return Array.prototype.filter.call(row.children, function (el) { return el.tagName === 'BUTTON'; });
    }
    function activeOf(row) {
        var list = buttonsOf(row);
        for (var i = 0; i < list.length; i += 1) if (list[i].classList.contains('is-active')) return list[i];
        return null;
    }

    function restartIcon(button) {
        var icon = button.querySelector('svg.seg-ic');
        if (!icon) return;
        icon.classList.remove('seg-kick');
        icon.classList.add('seg-reset');
        void icon.getBoundingClientRect();
        icon.classList.remove('seg-reset');
        icon.classList.add('seg-kick');
    }

    function setup(row) {
        if (row.querySelector('.seg-pill')) return;
        var pill = document.createElement('span');
        pill.className = 'seg-pill no-anim';
        pill.setAttribute('aria-hidden', 'true');
        row.insertBefore(pill, row.firstChild);
        row.classList.add('has-seg-pill');
        var last = null;

        function place() {
            var on = activeOf(row);
            // Pane đang ẩn hoặc chưa có lựa chọn: kích thước 0, ẩn pill thay vì đặt sai chỗ
            if (!on || !on.offsetWidth) { pill.classList.add('is-off'); last = null; return; }
            pill.classList.remove('is-off');
            pill.style.top = on.offsetTop + 'px';
            pill.style.height = on.offsetHeight + 'px';
            pill.style.width = on.offsetWidth + 'px';
            pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
            pill.style.webkitTransform = pill.style.transform;
            if (last && last !== on) restartIcon(on);
            last = on;
        }
        // Lần đầu và khi kích thước đổi: đặt thẳng, không trượt giả; tháo .no-anim sau 2 frame
        function placeNoAnim() {
            pill.classList.add('no-anim');
            place();
            requestAnimationFrame(function () { requestAnimationFrame(function () { pill.classList.remove('no-anim'); }); });
        }

        placeNoAnim();
        if (window.MutationObserver) {
            new MutationObserver(function (list) {
                for (var i = 0; i < list.length; i += 1) {
                    if (list[i].target !== pill && list[i].target.parentNode === row) { place(); return; }
                }
            }).observe(row, { attributes: true, subtree: true, attributeFilter: ['class'] });
        }
        if (window.ResizeObserver) new ResizeObserver(placeNoAnim).observe(row);
        row.addEventListener('animationend', function (e) {
            if (e.animationName === 'seg-kick' && e.target.classList) e.target.classList.remove('seg-kick');
        });
        placers.push(placeNoAnim);
    }

    function refresh() { placers.forEach(function (fn) { fn(); }); }

    function init() {
        ROWS.forEach(function (sel) {
            Array.prototype.forEach.call(document.querySelectorAll(sel), setup);
        });
        // Không có ResizeObserver (CEP đời cũ): đặt lại khi cửa sổ đổi cỡ hoặc sau mỗi cú bấm (đổi tab, mở nhóm)
        if (!window.ResizeObserver) {
            window.addEventListener('resize', refresh);
            document.addEventListener('click', function () { setTimeout(refresh, 0); }, true);
        }
    }

    window.scctlmFotoSegmentMotion = { setup: setup, refresh: refresh };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
