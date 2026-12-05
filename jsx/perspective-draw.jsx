/*
 * PERSPECTIVE - draws the guide grid made in the panel's "Phoi canh" tab, and exports a small picture of the open image for the preview.
 * run(spec): spec comes from js/perspective-geometry.js (makeSpec) and was checked by its spec validator (all numbers in px):
 *   { v: 1, width, height, color: '#rrggbb', opacity: 1..100, thickness, lines: [{ group, points: [[x, y], ...] }] }
 * Every line is already cut to the canvas, so this file only draws: each polyline becomes a thin polygon, all polygons of one group go in
 * one work path, and the path is filled once (fillPath takes its own colour, so the user's Foreground and tools stay untouched).
 * One layer per group (box, horizon, vanishing point 1..3) inside the group "Luoi phoi canh", on top of everything; the group carries the
 * opacity. Running again replaces the old group. All of it is one history step. An existing selection is saved to a channel, cleared
 * while drawing (Fill Path stops at the selection edge) and loaded back afterwards.
 */
$._ext_PERSPECTIVE = {
    GROUP_NAME: 'L\u01B0\u1EDBi ph\u1ED1i c\u1EA3nh',
    LAYER_NAMES: {
        box: 'H\u1ED9p',
        horizon: 'Ch\u00E2n tr\u1EDDi',
        vp1: '\u0110i\u1EC3m t\u1EE5 1',
        vp2: '\u0110i\u1EC3m t\u1EE5 2',
        vp3: '\u0110i\u1EC3m t\u1EE5 3'
    },
    ORDER: ['vp3', 'vp2', 'vp1', 'horizon', 'box'],   // bottom to top
    // Box and horizon are drawn a little heavier than the grid so they stand out (the panel preview uses the same weights)
    WEIGHT: { box: 1.6, horizon: 1.3, vp1: 1, vp2: 1, vp3: 1 },
    TEMP_CHANNEL: 'scctlm-perspective-selection',

    color: function (hex) {
        var color = new SolidColor();
        color.rgb.red = parseInt(hex.substr(1, 2), 16);
        color.rgb.green = parseInt(hex.substr(3, 2), 16);
        color.rgb.blue = parseInt(hex.substr(5, 2), 16);
        return color;
    },

    // Thin polygon around a polyline: offset both sides along the averaged normal, mitre capped at 2x
    strip: function (pts, half) {
        var n = pts.length, normals = [], left = [], right = [], i, dx, dy, l, a, b, mx, my, c, k;
        for (i = 0; i < n - 1; i += 1) {
            dx = pts[i + 1][0] - pts[i][0];
            dy = pts[i + 1][1] - pts[i][1];
            l = Math.sqrt(dx * dx + dy * dy);
            normals.push(l < 1e-6 ? null : [-dy / l, dx / l]);
        }
        for (i = 0; i < n; i += 1) {
            a = i > 0 ? normals[i - 1] : null;
            b = i < n - 1 ? normals[i] : null;
            if (!a) a = b;
            if (!b) b = a;
            if (!a) continue;
            mx = a[0] + b[0];
            my = a[1] + b[1];
            l = Math.sqrt(mx * mx + my * my);
            if (l < 1e-6) { mx = a[0]; my = a[1]; } else { mx /= l; my /= l; }
            c = mx * a[0] + my * a[1];
            k = half / (c < 0.5 ? 0.5 : c);
            left.push([pts[i][0] + mx * k, pts[i][1] + my * k]);
            right.push([pts[i][0] - mx * k, pts[i][1] - my * k]);
        }
        right.reverse();
        return left.concat(right);
    },

    subPath: function (poly) {
        var info = new SubPathInfo(), points = [], i, p;
        for (i = 0; i < poly.length; i += 1) {
            p = new PathPointInfo();
            p.kind = PointKind.CORNERPOINT;
            p.anchor = [poly[i][0], poly[i][1]];
            p.leftDirection = p.anchor;
            p.rightDirection = p.anchor;
            points.push(p);
        }
        info.operation = ShapeOperation.SHAPEADD;
        info.closed = true;
        info.entireSubPath = points;
        return info;
    },

    // One art layer holding every line of the group; returns the layer, or null when the group has no lines
    drawGroup: function (doc, lines, color, half, name) {
        var subs = [], i, poly, layer, path;
        for (i = 0; i < lines.length; i += 1) {
            if (lines[i].points.length < 2) continue;
            poly = this.strip(lines[i].points, half);
            if (poly.length >= 4) subs.push(this.subPath(poly));
        }
        if (!subs.length) return null;
        layer = doc.artLayers.add();
        layer.name = name;
        path = doc.pathItems.add('scctlm-perspective', subs);
        try {
            path.fillPath(color, ColorBlendMode.NORMAL, 100, false, 0, true, true);
        } finally {
            path.remove();
        }
        return layer;
    },

    // Same-named group at the top level of the document, or null
    find: function (doc) {
        var i;
        for (i = 0; i < doc.layerSets.length; i += 1) {
            if (doc.layerSets[i].name === this.GROUP_NAME) return doc.layerSets[i];
        }
        return null;
    },

    hasSelection: function (doc) {
        try { var b = doc.selection.bounds; return !!b; } catch (e) { return false; }
    },

    // Runs in the global scope (suspendHistory), so the spec travels on the object
    build: function () {
        var self = $._ext_PERSPECTIVE, spec = self.spec, doc = app.activeDocument, previous = doc.activeLayer, color = self.color(spec.color);
        var byGroup = {}, made = [], saved = null, old, i, key, layer, group, restore = null, g;
        var savedDialogs = app.displayDialogs;
        try {
            app.displayDialogs = DialogModes.NO;
            for (i = 0; i < spec.lines.length; i += 1) {
                g = spec.lines[i].group;
                if (!byGroup[g]) byGroup[g] = [];
                byGroup[g].push(spec.lines[i]);
            }
            old = self.find(doc);
            if (old) {
                if (previous && (previous === old || previous.parent === old)) previous = null;
                old.remove();
            }
            if (self.hasSelection(doc)) {
                saved = doc.channels.add();
                saved.name = self.TEMP_CHANNEL;
                saved.kind = ChannelType.SELECTEDAREA;
                doc.selection.store(saved);
                doc.selection.deselect();
            }
            if (doc.layers.length) doc.activeLayer = doc.layers[0];
            for (i = 0; i < self.ORDER.length; i += 1) {
                key = self.ORDER[i];
                if (!byGroup[key]) continue;
                layer = self.drawGroup(doc, byGroup[key], color, spec.thickness * self.WEIGHT[key] / 2, self.LAYER_NAMES[key]);
                if (layer) made.push(layer);
            }
            if (!made.length) throw new Error('Kh\u00F4ng c\u00F3 \u0111\u01B0\u1EDDng n\u00E0o \u0111\u1EC3 v\u1EBD.');
            group = doc.layerSets.add();
            group.name = self.GROUP_NAME;
            for (i = 0; i < made.length; i += 1) made[i].move(group, ElementPlacement.INSIDE);
            group.opacity = spec.opacity;
            if (saved) {
                doc.selection.load(saved);
                saved.remove();
                saved = null;
            }
            if (previous) { try { doc.activeLayer = previous; } catch (e1) { } }
        } finally {
            if (saved) { try { doc.selection.load(saved); saved.remove(); } catch (e2) { } }
            app.displayDialogs = savedDialogs;
        }
    },

    run: function (spec) {
        var self = $._ext_PERSPECTIVE;
        app.preferences.rulerUnits = Units.PIXELS;
        var doc = app.activeDocument;
        if (Math.round(doc.width.as('px')) !== spec.width || Math.round(doc.height.as('px')) !== spec.height) {
            throw new Error('\u1EA2nh \u0111\u00E3 \u0111\u1ED5i k\u00EDch th\u01B0\u1EDBc, h\u00E3y b\u1EA5m T\u1EA1o l\u01B0\u1EDBi l\u1EA1i.');
        }
        self.spec = spec;
        doc.suspendHistory('L\u01B0\u1EDBi ph\u1ED1i c\u1EA3nh', '$._ext_PERSPECTIVE.build()');
    },

    // "id|width|height|mode" of the open image, or "" when none is open; cheap, lets the panel notice a different image
    info: function () {
        if (!app.documents.length) return '';
        var units = app.preferences.rulerUnits;
        try {
            app.preferences.rulerUnits = Units.PIXELS;
            var doc = app.activeDocument;
            return [doc.id, Math.round(doc.width.as('px')), Math.round(doc.height.as('px')), String(doc.mode).replace('DocumentMode.', '')].join('|');
        } finally {
            app.preferences.rulerUnits = units;
        }
    },

    // Saves a JPEG of the flattened open image, longest side at most maxSide, to the temp folder.
    // Returns "path|originalWidth|originalHeight|id" or "SCCTLM_NO_DOCUMENT". Works on a copy: the open image and its history stay as they are.
    thumbnail: function (maxSide) {
        if (!app.documents.length) return 'SCCTLM_NO_DOCUMENT';
        var units = app.preferences.rulerUnits, dialogs = app.displayDialogs, doc, copy = null, w, h, scale, file, options;
        try {
            app.preferences.rulerUnits = Units.PIXELS;
            app.displayDialogs = DialogModes.NO;
            doc = app.activeDocument;
            w = Math.round(doc.width.as('px'));
            h = Math.round(doc.height.as('px'));
            scale = Math.min(1, maxSide / Math.max(w, h));
            file = new File(Folder.temp.fsName + '/scctlm-perspective-' + doc.id + '.jpg');
            copy = doc.duplicate('scctlm-perspective-thumb', true);
            if (copy.bitsPerChannel !== BitsPerChannelType.EIGHT) copy.bitsPerChannel = BitsPerChannelType.EIGHT;
            if (copy.mode !== DocumentMode.RGB) copy.changeMode(ChangeMode.RGB);
            if (scale < 1) copy.resizeImage(UnitValue(Math.max(1, Math.round(w * scale)), 'px'), UnitValue(Math.max(1, Math.round(h * scale)), 'px'), null, ResampleMethod.BICUBICSHARPER);
            options = new JPEGSaveOptions();
            options.quality = 7;
            options.embedColorProfile = false;
            options.formatOptions = FormatOptions.STANDARDBASELINE;
            options.matte = MatteType.NONE;
            copy.saveAs(file, options, true, Extension.LOWERCASE);
            return file.fsName + '|' + w + '|' + h + '|' + doc.id;
        } finally {
            if (copy) { try { copy.close(SaveOptions.DONOTSAVECHANGES); } catch (e) { } }
            if (doc) { try { app.activeDocument = doc; } catch (e2) { } }
            app.preferences.rulerUnits = units;
            app.displayDialogs = dialogs;
        }
    }
};
