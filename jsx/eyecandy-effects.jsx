// Photoshop-native recreations of 6 Eye Candy 7 effects (parameter-aligned with .f1s presets; 1-step History, RGB 8/16-bit).
// Commands: EC_BACKLIGHT, EC_BEVEL, EC_CHROME, EC_SHADOW, EC_MOTION_TRAIL, EC_EXTRUDE
(function () {
    var C = charIDToTypeID;

    function requireRgbDoc() {
        if (!app.documents.length) throw new Error('Open an image first');
        var doc = app.activeDocument;
        if (doc.mode !== DocumentMode.RGB) {
            throw new Error('SCCTLM_NOT_RGB:' + String(doc.mode));
        }
        if (doc.bitsPerChannel === BitsPerChannelType.THIRTYTWO) {
            throw new Error('Eye Candy effects require RGB 8-bit or 16-bit');
        }
        return doc;
    }

    function hasSelection(doc) {
        try {
            var b = doc.selection.bounds;
            return b && b.length === 4;
        } catch (e) {
            return false;
        }
    }

    function cloneAsArtLayer(doc, src, name, rasterize) {
        var copy = null;
        if (hasSelection(doc) && src.typename === 'ArtLayer' && src.kind === LayerKind.NORMAL) {
            executeAction(C('CpTL'), undefined, DialogModes.NO);
            copy = doc.activeLayer;
        } else {
            copy = src.duplicate();
            if (copy.typename === 'LayerSet') {
                copy = copy.merge();
            }
        }
        if (copy.isBackgroundLayer) {
            copy.isBackgroundLayer = false;
        }
        if (rasterize && copy.kind !== LayerKind.NORMAL) {
            copy.rasterize(RasterizeType.ENTIRELAYER);
        }
        copy.name = name;
        doc.activeLayer = copy;
        return copy;
    }

    function placeBelow(doc, layer, target) {
        if (target.isBackgroundLayer) {
            target.isBackgroundLayer = false;
        }
        layer.move(target, ElementPlacement.PLACEAFTER);
        doc.activeLayer = layer;
    }

    function placeAbove(doc, layer, target) {
        layer.move(target, ElementPlacement.PLACEBEFORE);
        doc.activeLayer = layer;
    }

    function makeRgbColor(r, g, b) {
        var c = new ActionDescriptor();
        c.putDouble(C('Rd  '), r);
        c.putDouble(C('Grn '), g);
        c.putDouble(C('Bl  '), b);
        return c;
    }

    function applyLayerEffects(lefx) {
        var target = new ActionReference();
        target.putProperty(C('Prpr'), C('Lefx'));
        target.putEnumerated(C('Lyr '), C('Ordn'), C('Trgt'));
        var desc = new ActionDescriptor();
        desc.putReference(C('null'), target);
        lefx.putUnitDouble(C('Scl '), C('#Prc'), 100);
        desc.putObject(C('T   '), C('Lefx'), lefx);
        executeAction(C('setd'), desc, DialogModes.NO);
    }

    function buildCurveShape(name, points) {
        var shpc = new ActionDescriptor();
        shpc.putString(C('Nm  '), name);
        var crv = new ActionList();
        for (var i = 0; i < points.length; i++) {
            var pt = new ActionDescriptor();
            pt.putDouble(C('Hrzn'), points[i][0]);
            pt.putDouble(C('Vrtc'), points[i][1]);
            pt.putBoolean(C('Cnty'), true);
            crv.putObject(C('CrPt'), pt);
        }
        shpc.putList(C('Crv '), crv);
        return shpc;
    }

    function buildBevelDesc(depth, size, soften, angle, altitude, highlightOp, shadowOp, technique, glossCurve) {
        var ebbl = new ActionDescriptor();
        ebbl.putBoolean(C('enab'), true);
        ebbl.putEnumerated(C('bvlS'), C('BESl'), C('InrB'));
        ebbl.putEnumerated(C('bvlT'), C('bvlT'), technique || C('SfBL'));
        ebbl.putUnitDouble(C('srgR'), C('#Prc'), depth);
        ebbl.putEnumerated(C('bvlD'), C('BESs'), C('In  '));
        ebbl.putUnitDouble(C('blur'), C('#Pxl'), size);
        ebbl.putUnitDouble(C('Sftn'), C('#Pxl'), soften);
        ebbl.putBoolean(C('useG'), false);
        ebbl.putUnitDouble(C('lagl'), C('#Ang'), angle);
        ebbl.putUnitDouble(C('Lald'), C('#Ang'), altitude);
        ebbl.putEnumerated(C('hglM'), C('BlnM'), C('Scrn'));
        ebbl.putObject(C('hglC'), C('RGBC'), makeRgbColor(255, 255, 255));
        ebbl.putUnitDouble(C('hglO'), C('#Prc'), highlightOp);
        ebbl.putEnumerated(C('sdwM'), C('BlnM'), C('Mltp'));
        ebbl.putObject(C('sdwC'), C('RGBC'), makeRgbColor(0, 0, 0));
        ebbl.putUnitDouble(C('sdwO'), C('#Prc'), shadowOp);
        if (glossCurve) {
            ebbl.putObject(C('MpgS'), C('ShpC'), glossCurve);
        }
        return ebbl;
    }

    function addColorStop(list, r, g, b, location) {
        var stop = new ActionDescriptor();
        stop.putObject(C('Clr '), C('RGBC'), makeRgbColor(r, g, b));
        stop.putEnumerated(C('Type'), C('Clry'), C('UsrS'));
        stop.putInteger(C('Lctn'), location);
        stop.putInteger(C('Mdpn'), 50);
        list.putObject(C('Clrt'), stop);
    }

    function addOpacityStop(list, opacity, location) {
        var stop = new ActionDescriptor();
        stop.putUnitDouble(C('Opct'), C('#Prc'), opacity);
        stop.putInteger(C('Lctn'), location);
        stop.putInteger(C('Mdpn'), 50);
        list.putObject(C('TrnS'), stop);
    }

    function buildGradientOverlay(name, stops, angle, opacity, blendId) {
        var grdn = new ActionDescriptor();
        grdn.putString(C('Nm  '), name);
        grdn.putEnumerated(C('GrdF'), C('GrdF'), C('CstS'));
        grdn.putDouble(C('Intr'), 4096);

        var clrs = new ActionList();
        for (var i = 0; i < stops.length; i++) {
            addColorStop(clrs, stops[i][0], stops[i][1], stops[i][2], stops[i][3]);
        }
        grdn.putList(C('Clrs'), clrs);

        var trns = new ActionList();
        addOpacityStop(trns, 100, 0);
        addOpacityStop(trns, 100, 4096);
        grdn.putList(C('Trns'), trns);

        var grfl = new ActionDescriptor();
        grfl.putBoolean(C('enab'), true);
        grfl.putEnumerated(C('Md  '), C('BlnM'), blendId || C('Nrml'));
        grfl.putUnitDouble(C('Opct'), C('#Prc'), opacity);
        grfl.putObject(C('Grad'), C('Grdn'), grdn);
        grfl.putUnitDouble(C('Angl'), C('#Ang'), angle);
        grfl.putEnumerated(C('Type'), C('GrdT'), C('Lnr '));
        grfl.putBoolean(C('Rvrs'), false);
        grfl.putBoolean(C('Dthr'), false);
        grfl.putBoolean(C('Algn'), true);
        grfl.putUnitDouble(C('Scl '), C('#Prc'), 100);
        return grfl;
    }

    function fillSilhouetteColor(layer, r, g, b) {
        var prevPreserve = layer.transparentPixelsLocked;
        layer.transparentPixelsLocked = true;
        try {
            var fill = new ActionDescriptor();
            fill.putEnumerated(C('Usng'), C('FlCn'), C('Clr '));
            fill.putObject(C('Clr '), C('RGBC'), makeRgbColor(r, g, b));
            fill.putUnitDouble(C('Opct'), C('#Prc'), 100);
            fill.putEnumerated(C('Md  '), C('BlnM'), C('Nrml'));
            executeAction(C('Fl  '), fill, DialogModes.NO);
        } finally {
            layer.transparentPixelsLocked = prevPreserve;
        }
    }

    function runWithHistory(title, fn) {
        var doc = requireRgbDoc();
        var prevUnits = app.preferences.rulerUnits;
        app.preferences.rulerUnits = Units.PIXELS;
        $.scctlmFotoEcBody = function () { fn(doc, doc.activeLayer); };
        try {
            doc.suspendHistory(title, '$.scctlmFotoEcBody()');
        } finally {
            $.scctlmFotoEcBody = null;
            app.preferences.rulerUnits = prevUnits;
        }
    }

    function doBacklight(doc, src) {
        var layer = cloneAsArtLayer(doc, src, 'EC - Backlight', true);
        try {
            placeBelow(doc, layer, src);
            fillSilhouetteColor(layer, 255, 210, 140);
            var blur = new ActionDescriptor();
            blur.putInteger(C('Amnt'), 85);
            blur.putEnumerated(C('BlrM'), C('BlrM'), C('Zm  '));
            blur.putEnumerated(C('BlrQ'), C('BlrQ'), C('Gd  '));
            executeAction(C('RdlB'), blur, DialogModes.NO);
            layer.applyGaussianBlur(6);
            layer.blendMode = BlendMode.SCREEN;
            layer.opacity = 85;
        } catch (err) {
            try { layer.remove(); } catch (e) {}
            throw err;
        }
    }

    function doBevel(doc, src) {
        var layer = cloneAsArtLayer(doc, src, 'EC - Bevel', false);
        try {
            placeAbove(doc, layer, src);
            var lefx = new ActionDescriptor();
            // Lighting aligned with Eye Candy Bevel presets: angle 135, altitude 50, high highlight / softer shadow
            lefx.putObject(C('ebbl'), C('ebbl'), buildBevelDesc(200, 18, 3, 135, 50, 90, 45, C('SfBL'), null));
            applyLayerEffects(lefx);
        } catch (err) {
            try { layer.remove(); } catch (e) {}
            throw err;
        }
    }

    function doChrome(doc, src) {
        var layer = cloneAsArtLayer(doc, src, 'EC - Chrome', false);
        try {
            placeAbove(doc, layer, src);
            var lefx = new ActionDescriptor();
            var ringDouble = buildCurveShape('Ring - Double', [[0, 0], [64, 255], [128, 40], [192, 255], [255, 175]]);
            lefx.putObject(C('ebbl'), C('ebbl'), buildBevelDesc(280, 16, 1, 135, 45, 95, 55, C('SfBL'), ringDouble));

            var chfx = new ActionDescriptor();
            chfx.putBoolean(C('enab'), true);
            chfx.putEnumerated(C('Md  '), C('BlnM'), C('OvrL'));
            chfx.putObject(C('Clr '), C('RGBC'), makeRgbColor(255, 255, 255));
            chfx.putUnitDouble(C('Opct'), C('#Prc'), 35);
            chfx.putUnitDouble(C('lagl'), C('#Ang'), 25);
            chfx.putUnitDouble(C('Dstn'), C('#Pxl'), 12);
            chfx.putUnitDouble(C('blur'), C('#Pxl'), 14);
            chfx.putBoolean(C('AntA'), true);
            chfx.putBoolean(C('Invr'), true);
            lefx.putObject(C('ChFX'), C('ChFX'), chfx);

            var chromeStops = [
                [232, 238, 245, 0],
                [102, 112, 128, 1300],
                [255, 255, 255, 2048],
                [62, 68, 82, 2750],
                [210, 218, 228, 4096]
            ];
            lefx.putObject(C('GrFl'), C('GrFl'), buildGradientOverlay('EC Chrome', chromeStops, 90, 90, C('Nrml')));
            applyLayerEffects(lefx);
        } catch (err) {
            try { layer.remove(); } catch (e) {}
            throw err;
        }
    }

    function doShadow(doc, src) {
        var layer = cloneAsArtLayer(doc, src, 'EC - Shadow', true);
        try {
            placeBelow(doc, layer, src);
            fillSilhouetteColor(layer, 0, 0, 0);
            layer.applyGaussianBlur(10);
            layer.translate(10, 12);
            layer.blendMode = BlendMode.MULTIPLY;
            layer.opacity = 75;
        } catch (err) {
            try { layer.remove(); } catch (e) {}
            throw err;
        }
    }

    function doMotionTrail(doc, src) {
        var steps = 10;
        var base = cloneAsArtLayer(doc, src, 'EC - Motion Trail', true);
        var copies = [base];
        try {
            placeBelow(doc, base, src);
            base.opacity = 55;
            for (var i = 1; i < steps; i++) {
                var stepLayer = base.duplicate();
                stepLayer.move(copies[copies.length - 1], ElementPlacement.PLACEAFTER);
                stepLayer.translate(-5 * i, 2 * i);
                stepLayer.opacity = Math.max(8, Math.round(55 - i * 5));
                copies.push(stepLayer);
            }
            for (var j = copies.length - 1; j >= 1; j--) {
                doc.activeLayer = copies[j - 1];
                copies[j - 1] = copies[j - 1].merge();
            }
            var trail = doc.activeLayer;
            trail.name = 'EC - Motion Trail';
            trail.applyMotionBlur(-22, 18);
            trail.opacity = 80;
        } catch (err) {
            for (var k = 0; k < copies.length; k++) {
                try { copies[k].remove(); } catch (e) {}
            }
            throw err;
        }
    }

    function doExtrude(doc, src) {
        var steps = 18;
        var base = cloneAsArtLayer(doc, src, 'EC - Extrude', true);
        var copies = [base];
        try {
            placeBelow(doc, base, src);
            for (var i = 1; i < steps; i++) {
                var stepLayer = base.duplicate();
                stepLayer.move(copies[copies.length - 1], ElementPlacement.PLACEAFTER);
                stepLayer.translate(-1.5 * i, 1.5 * i);
                copies.push(stepLayer);
            }
            for (var j = copies.length - 1; j >= 1; j--) {
                doc.activeLayer = copies[j - 1];
                copies[j - 1] = copies[j - 1].merge();
            }
            var extruded = doc.activeLayer;
            extruded.name = 'EC - Extrude';
            var lefx = new ActionDescriptor();
            var extrudeStops = [
                [216, 222, 232, 0],
                [120, 128, 144, 2048],
                [56, 62, 74, 4096]
            ];
            lefx.putObject(C('GrFl'), C('GrFl'), buildGradientOverlay('EC Extrude Shade', extrudeStops, 135, 80, C('Nrml')));
            applyLayerEffects(lefx);
        } catch (err) {
            for (var k = 0; k < copies.length; k++) {
                try { copies[k].remove(); } catch (e) {}
            }
            throw err;
        }
    }

    $._ext_EC_BACKLIGHT = { run: function () { runWithHistory('EC - Backlight', doBacklight); } };
    $._ext_EC_BEVEL = { run: function () { runWithHistory('EC - Bevel', doBevel); } };
    $._ext_EC_CHROME = { run: function () { runWithHistory('EC - Chrome', doChrome); } };
    $._ext_EC_SHADOW = { run: function () { runWithHistory('EC - Shadow', doShadow); } };
    $._ext_EC_MOTION_TRAIL = { run: function () { runWithHistory('EC - Motion Trail', doMotionTrail); } };
    $._ext_EC_EXTRUDE = { run: function () { runWithHistory('EC - Extrude', doExtrude); } };
}());
