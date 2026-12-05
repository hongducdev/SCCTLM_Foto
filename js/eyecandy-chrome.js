/*
 * Eye Candy-style Chrome renderer in CEP panel using 2D Euclidean Distance Transform,
 * 3D surface normal estimation, and procedural environment reflection mapping.
 * Also runnable in Node for unit tests (exports computeDistanceField, renderChrome).
 */
(function (root) {
    'use strict';

    var INF = 1e12;

    // 1D squared Euclidean distance transform (Felzenszwalb & Huttenlocher, O(n))
    function edt1d(f, n, d, v, z) {
        var k = 0;
        v[0] = 0;
        z[0] = -INF;
        z[1] = INF;
        for (var q = 1; q < n; q++) {
            var s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
            while (s <= z[k]) {
                k--;
                s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
            }
            k++;
            v[k] = q;
            z[k] = s;
            z[k + 1] = INF;
        }
        k = 0;
        for (var q2 = 0; q2 < n; q2++) {
            while (z[k + 1] < q2) k++;
            var dx = q2 - v[k];
            d[q2] = dx * dx + f[v[k]];
        }
    }

    function computeDistanceField(rgba, width, height) {
        var n = width * height;
        var grid = new Float32Array(n);
        for (var i = 0; i < n; i++) {
            grid[i] = rgba[i * 4 + 3] >= 128 ? INF : 0;
        }
        var maxDim = Math.max(width, height);
        var f = new Float32Array(maxDim);
        var d = new Float32Array(maxDim);
        var v = new Int32Array(maxDim);
        var z = new Float32Array(maxDim + 1);

        // Columns
        for (var x = 0; x < width; x++) {
            for (var y = 0; y < height; y++) f[y] = grid[y * width + x];
            edt1d(f, height, d, v, z);
            for (var y2 = 0; y2 < height; y2++) grid[y2 * width + x] = d[y2];
        }
        // Rows
        for (var r = 0; r < height; r++) {
            var rowOff = r * width;
            for (var c = 0; c < width; c++) f[c] = grid[rowOff + c];
            edt1d(f, width, d, v, z);
            for (var c2 = 0; c2 < width; c2++) grid[rowOff + c2] = Math.sqrt(d[c2]);
        }
        return grid;
    }

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function mix(a, b, t) { return a + (b - a) * t; }

    // Procedural studio/sky environment map sampled by reflected ray (rx, ry, rz)
    function sampleEnv(rx, ry, rz) {
        // Vertical coordinate in reflection hemisphere (-1 bottom ground .. +1 top sky)
        var elev = ry * 0.85 + rz * 0.15;
        var r, g, b;

        if (elev > 0.06) {
            // Sky band: deep zenith blue -> bright horizon cyan-white
            var t = clamp01((elev - 0.06) / 0.94);
            r = mix(248, 86, Math.pow(t, 0.7));
            g = mix(252, 132, Math.pow(t, 0.75));
            b = mix(255, 198, Math.pow(t, 0.85));
        } else if (elev > -0.06) {
            // Crisp bright horizon reflection band (signature Chrome look)
            var h = 1 - Math.abs(elev) / 0.06;
            r = mix(220, 255, h);
            g = mix(225, 255, h);
            b = mix(232, 255, h);
        } else {
            // Ground band: dark charcoal -> warm-slate reflection
            var gT = clamp01((-elev - 0.06) / 0.94);
            r = mix(36, 118, Math.pow(gT, 0.65));
            g = mix(42, 126, Math.pow(gT, 0.65));
            b = mix(54, 142, Math.pow(gT, 0.65));
        }

        // Studio specular key light at ~135 deg, 45 deg altitude
        var lx = -0.5, ly = -0.5, lz = 0.707;
        var spec = Math.max(0, rx * lx + ry * ly + rz * lz);
        var glints = Math.pow(spec, 28) * 140 + Math.pow(spec, 6) * 35;

        // Secondary rim band
        var band = Math.exp(-Math.pow((rx * 0.4 + ry * 0.9 - 0.35) * 6.5, 2)) * 48;

        return [
            Math.min(255, Math.round(r + glints + band)),
            Math.min(255, Math.round(g + glints + band)),
            Math.min(255, Math.round(b + glints + band))
        ];
    }

    function renderChrome(rgba, width, height, bevelWidth) {
        var dist = computeDistanceField(rgba, width, height);
        var bw = bevelWidth || Math.max(8, Math.min(28, Math.round(Math.min(width, height) * 0.08)));
        var heights = new Float32Array(width * height);

        // Circular dome bevel profile (like Eye Candy CustomCurve)
        for (var i = 0; i < heights.length; i++) {
            var u = Math.min(1, dist[i] / bw);
            var inv = 1 - u;
            heights[i] = Math.sqrt(Math.max(0, 1 - inv * inv)) * bw * 0.85;
        }

        var out = new Uint8ClampedArray(rgba.length);
        for (var y = 0; y < height; y++) {
            var ym = y > 0 ? y - 1 : 0;
            var yp = y < height - 1 ? y + 1 : height - 1;
            for (var x = 0; x < width; x++) {
                var idx = y * width + x;
                var p = idx * 4;
                var alpha = rgba[p + 3];
                if (alpha === 0) {
                    out[p] = 0; out[p + 1] = 0; out[p + 2] = 0; out[p + 3] = 0;
                    continue;
                }
                var xm = x > 0 ? x - 1 : 0;
                var xp = x < width - 1 ? x + 1 : width - 1;
                var gx = (heights[y * width + xp] - heights[y * width + xm]) * 0.5;
                var gy = (heights[yp * width + x] - heights[ym * width + x]) * 0.5;
                var nx = -gx, ny = -gy, nz = 1.0;
                var len = Math.sqrt(nx * nx + ny * ny + nz * nz);
                nx /= len; ny /= len; nz /= len;

                // Reflect view vector V = (0, 0, 1) across N: R = 2*(N.V)*N - V
                var rx = 2 * nz * nx;
                var ry = 2 * nz * ny;
                var rz = 2 * nz * nz - 1;

                var env = sampleEnv(rx, ry, rz);
                // Fresnel rim boost on curved edges
                var fresnel = Math.pow(1 - Math.max(0, nz), 2.5) * 28;
                out[p] = Math.min(255, env[0] + fresnel);
                out[p + 1] = Math.min(255, env[1] + fresnel);
                out[p + 2] = Math.min(255, env[2] + fresnel);
                out[p + 3] = alpha;
            }
        }
        return out;
    }

    function runChrome() {
        if (!window.cep || !window.cep.fs || typeof CSInterface === 'undefined') {
            if (window.onClickButton) window.onClickButton('EC_CHROME');
            return;
        }
        if (window.scctlmFotoIsBusy && window.scctlmFotoIsBusy()) return;

        var cs = new CSInterface();
        document.body.classList.add('is-busy');

        cs.evalScript('$._ext_EC_CHROME_PREP.run()', function (raw) {
            var meta = null;
            try { meta = JSON.parse(raw); } catch (e) {}
            if (!meta || !meta.ok) {
                document.body.classList.remove('is-busy');
                if (window.scctlmFotoReportError) {
                    window.scctlmFotoReportError(meta && meta.error ? meta.error : raw, { source: 'command', label: 'Kim loại' });
                }
                return;
            }

            var fileRes = window.cep.fs.readFile(meta.inPath, window.cep.encoding.Base64);
            if (fileRes.err) {
                document.body.classList.remove('is-busy');
                if (window.scctlmFotoReportError) window.scctlmFotoReportError('Không đọc được ảnh tạm (' + fileRes.err + ')', { source: 'command', label: 'Kim loại' });
                return;
            }

            var img = new Image();
            img.onload = function () {
                try {
                    var canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    var ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    var imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    var rendered = renderChrome(imgData.data, canvas.width, canvas.height);
                    imgData.data.set(rendered);
                    ctx.putImageData(imgData, 0, 0);

                    var b64 = canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
                    var writeRes = window.cep.fs.writeFile(meta.outPath, b64, window.cep.encoding.Base64);
                    document.body.classList.remove('is-busy');
                    if (writeRes.err) {
                        if (window.scctlmFotoReportError) window.scctlmFotoReportError('Không ghi được ảnh tạm (' + writeRes.err + ')', { source: 'command', label: 'Kim loại' });
                        return;
                    }
                    window.scctlmFotoRunCommand('EC_CHROME_APPLY');
                } catch (err) {
                    document.body.classList.remove('is-busy');
                    if (window.scctlmFotoReportError) window.scctlmFotoReportError(err, { source: 'command', label: 'Kim loại' });
                }
            };
            img.onerror = function () {
                document.body.classList.remove('is-busy');
                if (window.scctlmFotoReportError) window.scctlmFotoReportError('Không nạp được ảnh tạm để render Chrome', { source: 'command', label: 'Kim loại' });
            };
            img.src = 'data:image/png;base64,' + fileRes.data;
        });
    }

    root.scctlmFotoRunChrome = runChrome;
    root.scctlmFotoChromeEngine = { computeDistanceField: computeDistanceField, renderChrome: renderChrome };
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = root.scctlmFotoChromeEngine;
    }
}(typeof window !== 'undefined' ? window : this));
