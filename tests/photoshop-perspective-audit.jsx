// Live check for jsx/perspective-draw.jsx. Run inside Photoshop (File > Scripts > Browse, or COM DoJavaScriptFile).
// Uses scratch documents only, closes them without saving and restores the user's active document.
// Result: report in $.scctlmFotoPerspectiveReport and in <temp>/scctlm-perspective-audit.txt, ending with "AUDIT PASS" or "AUDIT FAIL".
// The lines below are synthetic (curved fans, like a fisheye grid) so the audit does not depend on js/perspective-geometry.js.
#target photoshop
(function () {
    var report = [], failed = 0;
    function check(ok, text) { report.push((ok ? 'ok   ' : 'FAIL ') + text); if (!ok) failed += 1; }

    var here = new File($.fileName).parent.parent;
    $.evalFile(new File(here + '/jsx/perspective-draw.jsx'));
    var PD = $._ext_PERSPECTIVE;

    // Fan of n curved polylines per group (pointsPerLine points each), all inside w x h
    function fan(group, n, pointsPerLine, w, h, tilt) {
        var lines = [], i, j, pts, t, x0, y0, x1, y1;
        for (i = 0; i < n; i += 1) {
            x0 = (i + 0.5) / n * w; y0 = 0; x1 = w - x0 + tilt * w; y1 = h;
            pts = [];
            for (j = 0; j < pointsPerLine; j += 1) {
                t = j / (pointsPerLine - 1);
                pts.push([Math.max(0, Math.min(w, x0 + (x1 - x0) * t)), Math.max(0, Math.min(h, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * h * 0.04))]);
            }
            lines.push({ group: group, points: pts });
        }
        return lines;
    }
    function makeSpec(w, h, n, points) {
        var lines = [].concat(fan('box', 9, 2, w, h, 0.05), fan('horizon', 1, 2, w, h, 0.5), fan('vp1', n, points, w, h, 0.1), fan('vp2', n, points, w, h, -0.1), fan('vp3', n, points, w, h, 0.3));
        return { v: 1, width: w, height: h, color: '#00c8ff', opacity: 80, thickness: 2, lines: lines };
    }
    function scratch(w, h, bits, name) {
        var doc = app.documents.add(w, h, 72, name, NewDocumentMode.RGB, DocumentFill.WHITE);
        doc.bitsPerChannel = bits === 16 ? BitsPerChannelType.SIXTEEN : BitsPerChannelType.EIGHT;
        return doc;
    }
    function ms(fn) { var t = new Date().getTime(); fn(); return new Date().getTime() - t; }

    var original = app.documents.length ? app.activeDocument : null;
    var oldUnits = app.preferences.rulerUnits, oldDialogs = app.displayDialogs, docsBefore = app.documents.length;
    var doc = null;
    try {
        app.preferences.rulerUnits = Units.PIXELS;
        app.displayDialogs = DialogModes.NO;
        var bits, spec, states, elapsed, group;

        for (bits = 8; bits <= 16; bits += 8) {
            doc = scratch(1600, 1200, bits, 'Perspective audit ' + bits);
            spec = makeSpec(1600, 1200, 18, 40);
            states = doc.historyStates.length;
            elapsed = ms(function () { PD.run(spec); });
            check(doc.historyStates.length - states === 1, bits + '-bit: one history step (+' + (doc.historyStates.length - states) + ')');
            check(doc.layerSets.length === 1 && doc.layerSets[0].name === PD.GROUP_NAME, bits + '-bit: group "' + PD.GROUP_NAME + '" made');
            check(doc.layerSets[0].artLayers.length === 5, bits + '-bit: one layer per group (' + doc.layerSets[0].artLayers.length + ')');
            check(Math.round(doc.layerSets[0].opacity) === 80, bits + '-bit: group opacity 80');
            check(doc.pathItems.length === 0, bits + '-bit: no work path left behind');
            report.push('     ' + bits + '-bit, ~' + spec.lines.length + ' lines: ' + elapsed + ' ms');

            PD.run(spec);
            check(doc.layerSets.length === 1, bits + '-bit: running again replaces the group (' + doc.layerSets.length + ' groups)');

            doc.activeHistoryState = doc.historyStates[states - 1 < 0 ? 0 : states - 1];
            check(doc.layerSets.length === 0, bits + '-bit: stepping back in History removes the grid');
            doc.close(SaveOptions.DONOTSAVECHANGES);
            doc = null;
        }

        // Worst case from the panel: 3 fans of 90 lines, 56 points each
        doc = scratch(4000, 3000, 8, 'Perspective audit large');
        spec = makeSpec(4000, 3000, 90, 56);
        elapsed = ms(function () { PD.run(spec); });
        report.push('     4000x3000, ' + spec.lines.length + ' lines: ' + elapsed + ' ms');
        check(elapsed < 15000, 'large canvas draws in under 15 s (' + elapsed + ' ms)');
        doc.close(SaveOptions.DONOTSAVECHANGES);
        doc = null;

        // A selection must survive and must not clip the grid
        doc = scratch(800, 600, 8, 'Perspective audit selection');
        doc.selection.select([[100, 100], [300, 100], [300, 250], [100, 250]]);
        PD.run(makeSpec(800, 600, 6, 8));
        var b = doc.selection.bounds;
        check(Math.round(b[0].as('px')) === 100 && Math.round(b[1].as('px')) === 100 && Math.round(b[2].as('px')) === 300 && Math.round(b[3].as('px')) === 250, 'selection restored');
        check(doc.channels.length === 3, 'no leftover channel (' + doc.channels.length + ' channels)');
        var layerBounds = doc.layerSets[0].artLayers[0].bounds;
        check(layerBounds[2].as('px') - layerBounds[0].as('px') > 400, 'grid is not clipped by the selection');
        doc.close(SaveOptions.DONOTSAVECHANGES);
        doc = null;

        // Size mismatch is refused, thumbnail + info work and leave the image alone
        doc = scratch(600, 400, 8, 'Perspective audit thumbnail');
        var refused = false;
        try { PD.run(makeSpec(601, 400, 4, 4)); } catch (e) { refused = true; }
        check(refused, 'spec for another size is refused');
        var info = PD.info().split('|');
        check(info.length === 4 && info[1] === '600' && info[2] === '400' && info[3] === 'RGB', 'info: ' + PD.info());
        states = doc.historyStates.length;
        var thumb = PD.thumbnail(200), parts = thumb.split('|');
        check(parts.length === 4 && new File(parts[0]).exists, 'thumbnail file written: ' + thumb);
        check(parts[1] === '600' && parts[2] === '400', 'thumbnail reports the original size');
        check(doc.historyStates.length === states && app.documents.length === docsBefore + 1, 'thumbnail leaves history and open images alone');
        check(app.activeDocument === doc, 'thumbnail keeps the same image active');
        doc.close(SaveOptions.DONOTSAVECHANGES);
        doc = null;
    } catch (e) {
        check(false, 'exception: ' + e + ' (line ' + e.line + ')');
    } finally {
        if (doc) { try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x) { } }
        if (original) { try { app.activeDocument = original; } catch (x2) { } }
        app.preferences.rulerUnits = oldUnits;
        app.displayDialogs = oldDialogs;
    }
    check(app.documents.length === docsBefore, 'scratch documents closed');
    report.push(failed ? 'AUDIT FAIL (' + failed + ')' : 'AUDIT PASS');
    $.scctlmFotoPerspectiveReport = report.join('\n');
    var out = new File(Folder.temp.fsName + '/scctlm-perspective-audit.txt');
    if (out.open('w')) { out.write($.scctlmFotoPerspectiveReport); out.close(); }
    if (typeof $.scctlmFotoNoAlert === 'undefined') alert($.scctlmFotoPerspectiveReport);
}());
