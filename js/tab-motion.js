/* Thanh tab co giãn: icon 2 lớp theo màu định danh của từng tab và pill màu trượt theo tab đang chọn.
   Chuyển thể từ src/app/tab-icons.js của SCCTLM_Vector (Apache-2.0, xem NOTICE.md); path icon dựa trên Lucide (ISC). */
(function (root) {
    'use strict';

    var A = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    var F = 'fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"';
    // Nét khoét: cùng màu rãnh tab (--tc) nên trông như thủng xuống nền mà không cần <mask>
    var K = 'fill="none" stroke="var(--tc, #151515)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    var KF = 'fill="var(--tc, #151515)" stroke="var(--tc, #151515)" stroke-width="1" stroke-linejoin="round"';

    var SQ = 'M3.5 9.5a6 6 0 0 1 6-6h5a6 6 0 0 1 6 6v5a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6z';
    var FRONT = 'M8.5 13a4.5 4.5 0 0 1 4.5-4.5h3a4.5 4.5 0 0 1 4.5 4.5v3a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 8.5 16z';
    var BACK = 'M15.5 5.6A3.6 3.6 0 0 0 12.2 3.5H7.6A4.1 4.1 0 0 0 3.5 7.6v4.6a3.6 3.6 0 0 0 2.1 3.3';
    var CUBE = 'M10.6 3.6a2.8 2.8 0 0 1 2.8 0l5.4 3.1a2.8 2.8 0 0 1 1.4 2.4v5.8a2.8 2.8 0 0 1-1.4 2.4l-5.4 3.1a2.8 2.8 0 0 1-2.8 0l-5.4-3.1a2.8 2.8 0 0 1-1.4-2.4V9.1a2.8 2.8 0 0 1 1.4-2.4z';
    var SPARK = 'M12 7.6l1.1 3.3 3.3 1.1-3.3 1.1L12 16.4l-1.1-3.3L7.6 12l3.3-1.1z';
    var NEEDLE = 'M15.2 8.8l-1.7 4.7-4.7 1.7 1.7-4.7z';

    var ICONS = {
        retouch: {
            o: '<path class="ti-shape" d="' + SQ + '" ' + A + '/><path class="ti-detail" d="' + SPARK + '" ' + A + '/>',
            f: '<path class="ti-shape" d="' + SQ + '" ' + F + '/><path class="ti-detail" d="' + SPARK + '" ' + KF + '/>'
        },
        artboard: {
            o: '<path class="ti-back" d="' + BACK + '" ' + A + '/><path class="ti-shape" d="' + FRONT + '" ' + A + '/><path class="ti-detail" d="M12.8 14.5h3.4" ' + A + '/>',
            f: '<path class="ti-back" d="' + BACK + '" ' + A + '/><path class="ti-shape" d="' + FRONT + '" ' + F + '/><path class="ti-detail" d="M12.8 14.5h3.4" ' + K + '/>'
        },
        perspective: {
            o: '<path class="ti-shape" d="' + CUBE + '" ' + A + '/><path class="ti-detail" d="M4.4 7.9 12 12.2l7.6-4.3M12 12.2v8.4" ' + A + '/>',
            f: '<path class="ti-shape" d="' + CUBE + '" ' + F + '/><path class="ti-detail" d="M4.4 7.9 12 12.2l7.6-4.3M12 12.2v8.4" ' + K + '/>'
        },
        frame: {
            o: '<path class="ti-shape" d="' + SQ + '" ' + A + '/><path class="ti-detail" d="M6.8 16.4l3.4-4.2 2.6 3 1.7-1.9 2.7 3.1" ' + A + '/>',
            f: '<path class="ti-shape" d="' + SQ + '" ' + F + '/><path class="ti-detail" d="M6.8 16.4l3.4-4.2 2.6 3 1.7-1.9 2.7 3.1" ' + K + '/>'
        },
        explore: {
            o: '<circle class="ti-shape" cx="12" cy="12" r="8.6" ' + A + '/><path class="ti-detail" d="' + NEEDLE + '" ' + A + '/>',
            f: '<circle class="ti-shape" cx="12" cy="12" r="8.6" ' + F + '/><path class="ti-detail" d="' + NEEDLE + '" ' + KF + '/>'
        }
    };
    var DUR = 300;

    function svg(tab) {
        var d = ICONS[tab];
        return '<svg class="tab-ic ti" viewBox="0 0 24 24" aria-hidden="true" data-ti="' + tab + '">' +
            '<g class="ti-o">' + d.o + '</g><g class="ti-f">' + d.f + '</g></svg>';
    }

    function mount(bar) {
        Array.prototype.forEach.call(bar.querySelectorAll('.tab-button[data-tab]'), function (b) {
            var t = b.getAttribute('data-tab');
            var label = b.querySelector('.tab-label');
            if (label && !b.getAttribute('title')) b.setAttribute('title', label.textContent);
            if (!ICONS[t]) return;
            var holder = document.createElement('span');
            holder.innerHTML = svg(t);
            var old = b.querySelector('svg.tab-icon');
            if (old) b.replaceChild(holder.firstChild, old); else b.insertBefore(holder.firstChild, b.firstChild);
        });
    }

    // Tab đổi rộng bằng CSS transition trong lúc pill di chuyển, nên transition CSS trên pill sẽ nhắm vào
    // hộp tab còn đang thay đổi và lệch mép. Pill bám hộp sống của tab đang chọn cộng một độ lệch
    // (chỗ pill đang đứng trừ chỗ tab bắt đầu) giảm về 0 theo cùng đường cong ease-out cubic 300 ms.
    function pill(bar) {
        var p = document.createElement('span');
        p.className = 'tab-pill no-anim';
        p.setAttribute('aria-hidden', 'true');
        bar.insertBefore(p, bar.firstChild);
        bar.classList.add('has-pill');
        var cur = null, lastOn = null, anim = 0, from = null, start = null, t0 = 0;
        var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
        var now = window.performance && performance.now ? function () { return performance.now(); } : function () { return Date.now(); };

        function boxOf(el) { return { x: el.offsetLeft, w: el.offsetWidth }; }
        function paint(r) {
            cur = r;
            p.style.width = r.w + 'px';
            p.style.transform = 'translateX(' + r.x + 'px)';
            p.style.webkitTransform = p.style.transform;
        }
        function step() {
            // performance.now() thay cho timestamp của rAF: timestamp là đầu frame, có thể lệch tick với t0
            var k = Math.max(0, Math.min(1, (now() - t0) / DUR));
            var left = Math.pow(1 - k, 3);
            var live = boxOf(lastOn);
            paint({ x: live.x + (from.x - start.x) * left, w: live.w + (from.w - start.w) * left });
            anim = k < 1 ? requestAnimationFrame(step) : 0;
        }
        function place() {
            var on = bar.querySelector('.tab-button.is-active');
            // Tab Ủng hộ mở từ header: không tab nào trong rãnh được chọn, các tab chia đều rãnh
            bar.classList.toggle('is-idle', !on);
            if (!on || !on.offsetWidth) {
                p.classList.add('is-off');
                if (anim) { cancelAnimationFrame(anim); anim = 0; }
                lastOn = null;
                cur = null;
                return;
            }
            p.classList.remove('is-off');
            p.style.backgroundColor = on.getAttribute('data-color') || '#4cc479';
            var moved = lastOn && on !== lastOn;
            lastOn = on;
            if (moved && cur && !still.matches) {
                if (anim) cancelAnimationFrame(anim);
                from = cur;
                start = boxOf(on);
                t0 = now();
                anim = requestAnimationFrame(step);
            } else if (!anim) {
                paint(boxOf(on));
            }
        }

        place();
        requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.remove('no-anim'); }); });
        if (window.MutationObserver) {
            // Chỉ nghe class của nút tab; class của chính pill (is-off, no-anim) không được kích place() lặp lại
            new MutationObserver(function (list) {
                for (var i = 0; i < list.length; i += 1) {
                    if (list[i].target !== p && list[i].target.parentNode === bar) { place(); return; }
                }
            }).observe(bar, { attributes: true, subtree: true, attributeFilter: ['class'] });
        } else {
            bar.addEventListener('click', function () { setTimeout(place, 0); });
        }
        // Chốt đúng hộp khi transition rộng của tab kết thúc, phòng trường hợp chạy trễ một frame
        bar.addEventListener('transitionend', function (e) {
            if (!anim && lastOn && e.propertyName === 'flex-grow') paint(boxOf(lastOn));
        });
        // Đổi tab có thể bật/tắt thanh cuộn và bắn resize giữa chừng; đang trượt thì mỗi frame đã đọc lại hộp
        window.addEventListener('resize', function () { if (!anim && lastOn) paint(boxOf(lastOn)); });
        return place;
    }

    function init() {
        var bar = document.querySelector('.tab-bar');
        if (!bar || bar.querySelector('.tab-pill')) return;
        mount(bar);
        root.scctlmFotoPlaceTabPill = pill(bar);
    }

    root.scctlmFotoTabMotion = { icons: ICONS, svg: svg, init: init };
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    }
}(typeof window !== 'undefined' ? window : this));
