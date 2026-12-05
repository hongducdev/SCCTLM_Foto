// Pure ExtendScript bridge for Canvas-rendered Chrome (Distance Field + Environment Reflection).
// Must remain free of host bridge APIs and non-ASCII characters.
(function () {
    var C = charIDToTypeID;
    var MAX_SIDE = 1400;

    function hasSelection(doc) {
        try {
            var b = doc.selection.bounds;
            return b && b.length === 4;
        } catch (e) {
            return false;
        }
    }

    function requireRgbDoc() {
        if (!app.documents.length) throw new Error('Open an image first');
        var doc = app.activeDocument;
        if (doc.mode !== DocumentMode.RGB) {
            throw new Error('SCCTLM_NOT_RGB:' + String(doc.mode));
        }
        if (doc.bitsPerChannel === BitsPerChannelType.THIRTYTWO) {
            throw new Error('Eye Candy Chrome requires RGB 8-bit or 16-bit');
        }
        return doc;
    }

    function escJson(s) {
        return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    }

    $._ext_EC_CHROME_PREP = {
        run: function () {
            var prevUnits = app.preferences.rulerUnits;
            app.preferences.rulerUnits = Units.PIXELS;
            var tmpDoc = null;
            try {
                var doc = requireRgbDoc();
                var src = doc.activeLayer;
                var selActive = hasSelection(doc);

                // Duplicate target layer (or selection) into a temporary document to extract tight transparent PNG
                tmpDoc = app.documents.add(doc.width.as('px'), doc.height.as('px'), doc.resolution, 'EC_CHROME_TMP', NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
                app.activeDocument = doc;
                var dup = null;
                if (selActive && src.typename === 'ArtLayer' && src.kind === LayerKind.NORMAL) {
                    executeAction(C('CpTL'), undefined, DialogModes.NO);
                    dup = doc.activeLayer.duplicate(tmpDoc, ElementPlacement.PLACEATBEGINNING);
                    doc.activeLayer.remove();
                } else {
                    dup = src.duplicate(tmpDoc, ElementPlacement.PLACEATBEGINNING);
                }

                app.activeDocument = tmpDoc;
                if (dup.typename === 'LayerSet') dup = dup.merge();
                if (dup.isBackgroundLayer) dup.isBackgroundLayer = false;
                if (dup.kind !== LayerKind.NORMAL) dup.rasterize(RasterizeType.ENTIRELAYER);

                var b = dup.bounds;
                var x1 = Math.max(0, Math.floor(b[0].as('px')));
                var y1 = Math.max(0, Math.floor(b[1].as('px')));
                var x2 = Math.min(tmpDoc.width.as('px'), Math.ceil(b[2].as('px')));
                var y2 = Math.min(tmpDoc.height.as('px'), Math.ceil(b[3].as('px')));
                var w = x2 - x1;
                var h = y2 - y1;
                if (w <= 0 || h <= 0) {
                    throw new Error('Empty layer: no content to render Chrome');
                }

                // Pad slightly so bevel/edge anti-aliasing has room
                var pad = 4;
                var cx1 = Math.max(0, x1 - pad);
                var cy1 = Math.max(0, y1 - pad);
                var cx2 = Math.min(tmpDoc.width.as('px'), x2 + pad);
                var cy2 = Math.min(tmpDoc.height.as('px'), y2 + pad);
                tmpDoc.crop([UnitValue(cx1, 'px'), UnitValue(cy1, 'px'), UnitValue(cx2, 'px'), UnitValue(cy2, 'px')]);

                var cw = cx2 - cx1;
                var ch = cy2 - cy1;
                var scale = 1;
                var longest = Math.max(cw, ch);
                if (longest > MAX_SIDE) {
                    scale = MAX_SIDE / longest;
                    tmpDoc.resizeImage(UnitValue(Math.round(cw * scale), 'px'), UnitValue(Math.round(ch * scale), 'px'), null, ResampleMethod.BILINEAR);
                }

                var ts = new Date().getTime();
                var dir = Folder.temp.fsName.replace(/\\/g, '/');
                var inPath = dir + '/scctlm-ec-in-' + ts + '.png';
                var outPath = dir + '/scctlm-ec-out-' + ts + '.png';
                var inFile = new File(inPath);
                var pngOpts = new PNGSaveOptions();
                pngOpts.compression = 4;
                pngOpts.interlaced = false;
                tmpDoc.saveAs(inFile, pngOpts, true, Extension.LOWERCASE);
                tmpDoc.close(SaveOptions.DONOTSAVECHANGES);
                tmpDoc = null;
                app.activeDocument = doc;

                $.scctlmFotoEcChromeJob = {
                    docId: doc.id,
                    srcId: src.id,
                    x: cx1,
                    y: cy1,
                    w: cw,
                    h: ch,
                    inPath: inPath,
                    outPath: outPath
                };

                return '{"ok":true,"inPath":"' + escJson(inPath) + '","outPath":"' + escJson(outPath) + '"}';
            } catch (err) {
                if (tmpDoc) { try { tmpDoc.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {} }
                return '{"ok":false,"error":"' + escJson(err.message || err) + '"}';
            } finally {
                app.preferences.rulerUnits = prevUnits;
            }
        }
    };

    $._ext_EC_CHROME_APPLY = {
        run: function () {
            var job = $.scctlmFotoEcChromeJob;
            $.scctlmFotoEcChromeJob = null;
            if (!job) throw new Error('Missing Chrome job metadata');

            var doc = requireRgbDoc();
            var prevUnits = app.preferences.rulerUnits;
            app.preferences.rulerUnits = Units.PIXELS;
            var outFile = new File(job.outPath);
            var inFile = new File(job.inPath);
            if (!outFile.exists) throw new Error('Missing rendered Chrome output');

            $.scctlmFotoEcChromeApplyBody = function () {
                var renderedDoc = app.open(outFile);
                var pasted = null;
                try {
                    if (renderedDoc.width.as('px') !== job.w || renderedDoc.height.as('px') !== job.h) {
                        renderedDoc.resizeImage(UnitValue(job.w, 'px'), UnitValue(job.h, 'px'), null, ResampleMethod.BICUBIC);
                    }
                    pasted = renderedDoc.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
                } finally {
                    renderedDoc.close(SaveOptions.DONOTSAVECHANGES);
                }
                app.activeDocument = doc;
                pasted.name = 'EC - Chrome';

                // Place above original layer
                var target = doc.activeLayer;
                for (var i = 0; i < doc.layers.length; i++) {
                    if (doc.layers[i].id === job.srcId) {
                        target = doc.layers[i];
                        break;
                    }
                }
                if (target !== pasted) {
                    pasted.move(target, ElementPlacement.PLACEBEFORE);
                }
                doc.activeLayer = pasted;

                var b = pasted.bounds;
                var curX = b[0].as('px');
                var curY = b[1].as('px');
                pasted.translate(job.x - curX, job.y - curY);
            };

            try {
                doc.suspendHistory('EC - Chrome', '$.scctlmFotoEcChromeApplyBody()');
            } finally {
                $.scctlmFotoEcChromeApplyBody = null;
                app.preferences.rulerUnits = prevUnits;
                try { if (inFile.exists) inFile.remove(); } catch (e) {}
                try { if (outFile.exists) outFile.remove(); } catch (e) {}
            }
        }
    };
}());
