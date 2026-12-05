/* Chuyển tab của panel (Retouch, Artboard, Phối cảnh, Watermark, Khám phá, Ủng hộ): mỗi .tab-button[data-tab] (và nút Ủng hộ trên header) hiện .tab-pane cùng data-tab. */
(function () {
    'use strict';

    function select(name) {
        var buttons = document.querySelectorAll('.tab-button, .support-button');
        var panes = document.querySelectorAll('.tab-pane');
        if (document.body) document.body.setAttribute('data-tab', name);
        Array.prototype.forEach.call(buttons, function (button) {
            var active = button.getAttribute('data-tab') === name;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        Array.prototype.forEach.call(panes, function (pane) {
            pane.hidden = pane.getAttribute('data-tab') !== name;
        });
        // Mỗi tab cao khác nhau: co cửa sổ panel theo tab đang mở
        if (window.scctlmFotoFitHeight) window.scctlmFotoFitHeight();
        // Pane vừa hiện mới có kích thước: đặt lại pill của các nhóm nút chọn một (js/segment-motion.js)
        if (window.scctlmFotoSegmentMotion) window.scctlmFotoSegmentMotion.refresh();
        // Đổi tab có thể đổi footer dính: tính lại vị trí đáy cho toast đang hiện
        if (window.scctlmFotoToastOffset) window.scctlmFotoToastOffset();
    }

    window.scctlmFotoInitTabs = function () {
        if (document.body && !document.body.getAttribute('data-tab')) {
            var active = document.querySelector('.tab-button.is-active');
            document.body.setAttribute('data-tab', (active && active.getAttribute('data-tab')) || 'retouch');
        }
        document.addEventListener('click', function (event) {
            var button = event.target.closest ? event.target.closest('.tab-button, .support-button') : null;
            if (button) select(button.getAttribute('data-tab'));
        });
    };
}());
