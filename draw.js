// =====================================================================
//  Draw - drawing helpers shared by every screen
//  (web port of gui/Draw.cpp + gui/Theme.hpp + the text rules of SFML)
//
//  Everything is drawn on an HTML5 canvas, in the same logical
//  coordinates as the original 1280x720 SFML window.  SFML details that
//  are reproduced on purpose so the web build looks like the exe:
//    - text is placed by its INK bounds (draw::text aligns the glyph box)
//    - sf::Text::Bold on a bold font adds 1px of embolden + 1px advance
//    - sf::Text::Italic is a synthetic 0.209 shear (no italic font files)
//    - setLetterSpacing(f) adds (spaceWidth/3)*(f-1) pixels per character
//    - outlines are drawn OUTSIDE the shape
// =====================================================================
(function (g) {
  'use strict';
  const TLC = (g.TLC = g.TLC || {});

  // ------------------------------ colours -------------------------------
  function Col(r, gr, b, a) {
    const alpha = a === undefined ? 255 : a;
    return { r, g: gr, b, a: alpha, css: 'rgba(' + r + ',' + gr + ',' + b + ',' + (alpha / 255) + ')' };
  }
  const withAlpha = (c, a) => Col(c.r, c.g, c.b, a);
  const TRANSPARENT = Col(0, 0, 0, 0);

  // ------------------------------- theme --------------------------------
  const theme = {
    WIDTH: 1280, HEIGHT: 720,
    HEADER_H: 68, TAB_H: 46, FOOTER_H: 40, MARGIN: 40,
    bgTop: Col(9, 12, 17), bgBottom: Col(22, 29, 40),
    panel: Col(24, 30, 40), panelAlt: Col(30, 38, 50), panelDeep: Col(17, 22, 30),
    border: Col(46, 58, 74), borderHi: Col(78, 96, 122),
    gold: Col(201, 162, 39), goldLight: Col(236, 205, 122), goldDim: Col(138, 111, 34),
    text: Col(233, 237, 243), textDim: Col(150, 163, 181), textMuted: Col(104, 117, 136),
    red: Col(178, 62, 52), redLight: Col(226, 118, 106),
    green: Col(52, 150, 96), greenLight: Col(126, 205, 158),
    teal: Col(74, 164, 160), amber: Col(214, 148, 52),
  };

  // ------------------------------- fonts --------------------------------
  //  (family names are declared in index.html with @font-face and, in the
  //   Node test harness, registered with the same names)
  const FAMILY = {
    body: '"TLC Sans"',
    bold: '"TLC Sans Bold"',
    serif: '"TLC Serif"',
    serifBold: '"TLC Serif Bold"',
  };
  const STYLE = { Regular: 0, Bold: 1, Italic: 2 };
  const ITALIC_SHEAR = 0.209;   // SFML's value
  const config = { boldStroke: 0.8 };   // width of the extra embolden outline (calibrated against the exe)

  let scratch = null;           // a 2d context used only for measuring
  const glyphCache = new Map();
  const layoutCache = new Map();
  const REF = 256;              // glyph metrics are measured once at this size, then scaled

  TLC.initGfx = function (makeCanvas) {
    scratch = makeCanvas(16, 16).getContext('2d');
    glyphCache.clear();
    layoutCache.clear();
  };

  function fontString(font, size) { return size + 'px ' + FAMILY[font] + ', sans-serif'; }

  // per-character metrics in "em" units (unhinted), measured once
  function glyph(font, ch) {
    const key = font + ch;
    let g = glyphCache.get(key);
    if (g) return g;
    scratch.font = fontString(font, REF);
    const m = scratch.measureText(ch);
    g = {
      adv: m.width / REF,
      abl: m.actualBoundingBoxLeft / REF,
      abr: m.actualBoundingBoxRight / REF,
      asc: m.actualBoundingBoxAscent / REF,
      desc: m.actualBoundingBoxDescent / REF,
    };
    glyphCache.set(key, g);
    return g;
  }

  // The way SFML lays text out (this is what makes the web build line up with the exe):
  //   - FreeType hinting rounds every advance to a whole pixel (+1 more for bold)
  //   - there is no kerning
  //   - letter spacing f adds (spaceWidth/3)*(f-1) pixels after every character
  function layoutText(font, size, str, style, spacing) {
    const key = font + '|' + size + '|' + style + '|' + spacing + '|' + str;
    let L = layoutCache.get(key);
    if (L) return L;
    const bold = (style & STYLE.Bold) !== 0 ? 1 : 0;
    const spaceAdv = Math.round(glyph(font, ' ').adv * size) + bold;
    const extra = (spaceAdv / 3) * (spacing - 1);
    const chars = Array.from(str);
    const xs = new Array(chars.length);
    let x = 0, minX = Infinity, maxX = -Infinity, asc = 0, desc = 0;
    for (let i = 0; i < chars.length; i++) {
      const g = glyph(font, chars[i]);
      xs[i] = x;
      if (chars[i] !== ' ') {
        minX = Math.min(minX, x - g.abl * size);
        maxX = Math.max(maxX, x + g.abr * size);
        asc = Math.max(asc, g.asc * size);
        desc = Math.max(desc, g.desc * size);
      }
      x += Math.round(g.adv * size) + bold + extra;
    }
    if (minX === Infinity) { minX = 0; maxX = 0; }
    if ((style & STYLE.Italic) !== 0) maxX += ITALIC_SHEAR * asc;
    L = { chars, xs, left: minX, width: maxX - minX, top: -asc, height: asc + desc };
    if (layoutCache.size > 8000) layoutCache.clear();
    layoutCache.set(key, L);
    return L;
  }

  // draw a string with its baseline origin at (ox, oy), one glyph at a time
  function paintString(ctx, font, size, L, color, ox, oy, style) {
    ctx.font = fontString(font, size);
    ctx.fillStyle = color.css;
    ctx.strokeStyle = color.css;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineWidth = config.boldStroke;
    const bold = (style & STYLE.Bold) !== 0;
    const italic = (style & STYLE.Italic) !== 0;

    ctx.save();
    if (italic) {                       // synthetic italic: SFML shears the glyphs
      ctx.translate(ox, oy);
      ctx.transform(1, 0, -ITALIC_SHEAR, 1, 0, 0);
      ox = 0; oy = 0;
    }
    const chars = L.chars, xs = L.xs;
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (c === ' ') continue;
      ctx.fillText(c, ox + xs[i], oy);
      if (bold) ctx.strokeText(c, ox + xs[i], oy);   // SFML emboldens on top of the bold face
    }
    ctx.restore();
  }

  const draw = {};

  // ------------------------------- shapes -------------------------------
  function roundedPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r < 1) { ctx.rect(x, y, w, h); return; }
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r);
    ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    ctx.closePath();
  }

  // rect = {left, top, width, height}
  draw.roundedRect = function (ctx, rect, radius, fill, outline, thickness) {
    const maxRadius = 0.5 * Math.min(rect.width, rect.height);
    const r = Math.max(0, Math.min(radius, maxRadius));
    if (fill && fill.a > 0) {
      roundedPath(ctx, rect.left, rect.top, rect.width, rect.height, r);
      ctx.fillStyle = fill.css;
      ctx.fill();
    }
    if (thickness && thickness > 0 && outline && outline.a > 0) {
      const t = thickness;           // SFML draws the outline outside the shape
      roundedPath(ctx, rect.left - t / 2, rect.top - t / 2, rect.width + t, rect.height + t,
                  r < 1 ? 0 : r + t / 2);
      ctx.strokeStyle = outline.css;
      ctx.lineWidth = t;
      ctx.lineJoin = r < 1 ? 'miter' : 'round';
      ctx.stroke();
    }
  };

  draw.rect = function (ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill.css;
    ctx.fillRect(x, y, w, h);
  };

  // centre cx,cy radius r; sx/sy scale like sf::Shape::setScale; outline is outside
  draw.circle = function (ctx, cx, cy, r, fill, outline, thickness, sx, sy) {
    sx = sx === undefined ? 1 : sx;
    sy = sy === undefined ? 1 : sy;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    if (fill && fill.a > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = fill.css;
      ctx.fill();
    }
    if (thickness && thickness > 0 && outline && outline.a > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r + thickness / 2, 0, Math.PI * 2);
      ctx.strokeStyle = outline.css;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
    ctx.restore();
  };

  draw.poly = function (ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill.css;
    ctx.fill();
  };

  draw.verticalGradient = function (ctx, rect, top, bottom) {
    const grad = ctx.createLinearGradient(0, rect.top, 0, rect.top + rect.height);
    grad.addColorStop(0, top.css);
    grad.addColorStop(1, bottom.css);
    ctx.fillStyle = grad;
    ctx.fillRect(rect.left, rect.top, rect.width, rect.height);
  };

  draw.vignette = function (ctx, w, h, edge, alpha) {
    const cx = w * 0.5, cy = h * 0.46, radius = w >= h ? 0.78 * w : 0.74 * h;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, 'rgba(' + edge.r + ',' + edge.g + ',' + edge.b + ',0)');
    grad.addColorStop(1, 'rgba(' + edge.r + ',' + edge.g + ',' + edge.b + ',' + (alpha / 255) + ')');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  };

  // ------------------------------- text ---------------------------------
  draw.lineWidth = function (font, size, str, style, spacing) {
    return metrics(font, size, str, style || 0, spacing === undefined ? 1 : spacing).width;
  };

  draw.lineWidth = function (font, size, str, style, spacing) {
    return layoutText(font, size, str, style || 0, spacing === undefined ? 1 : spacing).width;
  };

  // top-left of the INK box is placed at (x, y)  (exactly what draw::text does)
  draw.text = function (ctx, font, str, size, color, x, y, style, spacing) {
    style = style || 0; spacing = spacing === undefined ? 1 : spacing;
    if (str === '') return;
    const L = layoutText(font, size, str, style, spacing);
    paintString(ctx, font, size, L, color, x - L.left, y - L.top, style);
  };

  draw.textCentered = function (ctx, font, str, size, color, cx, cy, style, spacing) {
    style = style || 0; spacing = spacing === undefined ? 1 : spacing;
    if (str === '') return;
    const L = layoutText(font, size, str, style, spacing);
    paintString(ctx, font, size, L, color, cx - (L.left + L.width * 0.5), cy - (L.top + L.height * 0.5), style);
  };

  draw.textRight = function (ctx, font, str, size, color, rx, cy, style, spacing) {
    style = style || 0; spacing = spacing === undefined ? 1 : spacing;
    if (str === '') return;
    const L = layoutText(font, size, str, style, spacing);
    paintString(ctx, font, size, L, color, rx - (L.left + L.width), cy - (L.top + L.height * 0.5), style);
  };

  // word wrap, same algorithm as draw::wrap
  draw.wrap = function (font, size, str, maxWidth) {
    const lines = [];
    const paragraphs = str.split('\n');
    for (const paragraph of paragraphs) {
      let line = '';
      let word = '';
      for (let i = 0; i <= paragraph.length; i++) {
        const c = i < paragraph.length ? paragraph[i] : ' ';
        if (c === ' ') {
          if (word !== '') {
            const candidate = line === '' ? word : line + ' ' + word;
            // WRAP_SLACK: the original's own screenshots break a line that is only 1px
            // under the limit, so a line must clear the limit by 2px to stay on one line
            if (draw.lineWidth(font, size, candidate) > maxWidth - 2 && line !== '') {
              lines.push(line);
              line = word;
            } else {
              line = candidate;
            }
            word = '';
          }
        } else {
          word += c;
        }
      }
      if (line !== '') lines.push(line);
      if (paragraph === '') lines.push('');
    }
    if (lines.length === 0) lines.push('');
    return lines;
  };

  draw.wrapped = function (ctx, font, str, size, color, x, y, maxWidth, lineHeight, style, maxChars) {
    const lines = draw.wrap(font, size, str, maxWidth);
    let budget = maxChars === undefined ? Infinity : maxChars;
    let yy = y;
    for (const line of lines) {
      if (budget <= 0) break;
      let shown = line;
      if (shown.length > budget) shown = shown.substring(0, budget);
      budget -= Math.min(budget, line.length);
      if (shown !== '') draw.text(ctx, font, shown, size, color, x, yy, style || 0);
      yy += lineHeight;
    }
    return yy - y;
  };

  // ------------------------------- artwork ------------------------------
  draw.diamond = function (ctx, cx, cy, size, body, light, dark) {
    const w = size * 0.5, h = size * 0.5;
    const tableL = [cx - 0.42 * w, cy - 0.34 * h];
    const tableR = [cx + 0.42 * w, cy - 0.34 * h];
    const girdleL = [cx - 0.66 * w, cy + 0.02 * h];
    const girdleR = [cx + 0.66 * w, cy + 0.02 * h];
    const tip = [cx, cy + 0.86 * h];
    const mid = [cx, cy + 0.02 * h];

    draw.poly(ctx, [tableL, tableR, girdleR, girdleL], light);
    draw.poly(ctx, [tableL, girdleL, mid], body);
    draw.poly(ctx, [tableR, girdleR, mid], dark);
    draw.poly(ctx, [girdleL, mid, tip], dark);
    draw.poly(ctx, [girdleR, mid, tip], body);

    // outline (white, 90/255)
    ctx.beginPath();
    ctx.moveTo(tableL[0], tableL[1]);
    ctx.lineTo(tableR[0], tableR[1]);
    ctx.lineTo(girdleR[0], girdleR[1]);
    ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(girdleL[0], girdleL[1]);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,' + (90 / 255) + ')';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'miter';
    ctx.stroke();

    draw.circle(ctx, cx + 0.18 * w + 3, cy - 0.12 * h + 3, 3, Col(255, 255, 255, 200));
  };

  // variant 0 = long hair, 1 = guard cap, 2 = bun, 3 = detective hat
  draw.bust = function (ctx, area, variant, body, rim) {
    const cx = area.left + area.width * 0.5;
    const bottom = area.top + area.height;
    const headR = Math.min(area.width, area.height) * 0.155;
    const headY = area.top + area.height * 0.40;

    // soft shadow the figure stands on
    draw.circle(ctx, cx, bottom - 4, area.width * 0.38, Col(0, 0, 0, 110), null, 0, 1, 0.14);

    // warm backlight (smooth radial gradient)
    {
      const cy = area.top + area.height * 0.46;
      const radius = Math.min(area.width * 0.47, area.height * 0.47);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.95);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      grad.addColorStop(0, 'rgba(' + rim.r + ',' + rim.g + ',' + rim.b + ',' + (38 / 255) + ')');
      grad.addColorStop(1, 'rgba(' + rim.r + ',' + rim.g + ',' + rim.b + ',0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // coat / shoulders
    draw.poly(ctx, [
      [cx - area.width * 0.40, bottom],
      [cx - area.width * 0.35, headY + headR * 1.55],
      [cx - area.width * 0.18, headY + headR * 1.15],
      [cx, headY + headR * 1.30],
      [cx + area.width * 0.18, headY + headR * 1.15],
      [cx + area.width * 0.35, headY + headR * 1.55],
      [cx + area.width * 0.40, bottom],
      [cx - area.width * 0.40, bottom],
    ], body);

    // neck
    draw.rect(ctx, cx - headR * 0.45, headY + headR * 0.5, headR * 0.9, headR * 1.1, body);
    // head
    draw.circle(ctx, cx, headY, headR, body);

    if (variant === 0) {            // long hair
      draw.circle(ctx, cx, headY - headR * 0.18, headR * 1.14, body);
      draw.rect(ctx, cx - headR * 0.95, headY + headR * 0.2, headR * 1.9, headR * 1.75, body);
    } else if (variant === 1) {     // guard cap
      draw.rect(ctx, cx - headR * 0.9, headY - headR * 0.58 - headR * 0.66, headR * 1.8, headR * 0.66, body);
      draw.rect(ctx, cx - headR * 1.2, headY - headR * 0.52 - headR * 0.11, headR * 2.4, headR * 0.22, body);
    } else if (variant === 2) {     // bun
      draw.circle(ctx, cx, headY - headR * 1.04, headR * 0.54, body);
      draw.circle(ctx, cx, headY - headR * 0.10, headR * 1.06, body);
    } else {                        // detective hat
      draw.rect(ctx, cx - headR * 0.8, headY - headR * 0.56 - headR * 0.82, headR * 1.6, headR * 0.82, body);
      draw.circle(ctx, cx, headY - headR * 0.56, headR * 1.62, body, null, 0, 1, 0.20);
    }
  };

  draw.fingerprintIcon = function (ctx, area, color) {
    const cx = area.left + area.width * 0.5;
    const cy = area.top + area.height * 0.5;
    const base = Math.min(area.width, area.height) * 0.5;
    for (let i = 0; i < 4; i++) {
      const radius = base * (0.32 + 0.18 * i);
      draw.circle(ctx, cx, cy, radius, TRANSPARENT, color, 2.4, 1, 1.3);
    }
    draw.circle(ctx, cx, cy + base * 0.05, base * 0.10, color);
  };

  draw.cctvIcon = function (ctx, area, color) {
    const w = area.width, h = area.height;
    const body = { left: area.left + w * 0.06, top: area.top + h * 0.22, width: w * 0.62, height: h * 0.34 };
    draw.roundedRect(ctx, body, 6, TRANSPARENT, color, 2.4);
    draw.circle(ctx, body.left + body.width * 0.74, body.top + body.height * 0.5, h * 0.115, color);
    draw.poly(ctx, [
      [body.left + body.width * 0.30, body.top + body.height],
      [body.left + body.width * 0.46, body.top + body.height],
      [body.left + body.width * 0.38, area.top + h * 0.74],
    ], color);
    draw.rect(ctx, body.left + body.width * 0.23, area.top + h * 0.74, w * 0.30, h * 0.05, color);
  };

  draw.documentIcon = function (ctx, area, color) {
    const w = area.width, h = area.height;
    const page = { left: area.left + w * 0.20, top: area.top + h * 0.12, width: w * 0.58, height: h * 0.74 };
    draw.roundedRect(ctx, page, 4, TRANSPARENT, color, 2.4);
    for (let i = 0; i < 4; i++) {
      const y = page.top + page.height * (0.24 + 0.17 * i);
      const length = i === 3 ? page.width * 0.45 : page.width * 0.72;
      draw.rect(ctx, page.left + page.width * 0.14, y, length, 2, color);
    }
    draw.circle(ctx, page.left + page.width * 0.72, page.top + page.height * 0.80, h * 0.09,
                TRANSPARENT, color, 2);
  };

  draw.evidenceIcon = function (ctx, area, type, color) {
    if (type === 'Fingerprint') draw.fingerprintIcon(ctx, area, color);
    else if (type === 'CCTV Footage') draw.cctvIcon(ctx, area, color);
    else draw.documentIcon(ctx, area, color);
  };

  // ------------------- the dark rainy backdrop (built once) --------------
  //  Same recipe and the same pseudo random numbers as GameUI::buildBackdrop.
  //  `scale` = resolution multiplier of the cached bitmap.
  draw.buildBackdrop = function (makeCanvas, W, H, scale) {
    const cv = makeCanvas(Math.round(W * scale), Math.round(H * scale));
    const ctx = cv.getContext('2d');
    ctx.scale(scale, scale);

    draw.verticalGradient(ctx, { left: 0, top: 0, width: W, height: H }, theme.bgTop, theme.bgBottom);

    // warm glow in the upper left
    {
      const gx = 360 * (W / 1280), gy = 210 * (H / 720);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(620 * (W / 1280), 460 * (H / 720));
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, 'rgba(201,162,39,' + (26 / 255) + ')');
      grad.addColorStop(1, 'rgba(201,162,39,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const lcg = (s) => (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const area = (W * H) / (1280 * 720);

    // film grain
    let seed = 1337;
    const dots = Math.round(2600 * area);
    for (let i = 0; i < dots; i++) {
      seed = lcg(seed); const x = seed % Math.round(W);
      seed = lcg(seed); const y = seed % Math.round(H);
      seed = lcg(seed); const a = 5 + (seed % 12);
      ctx.fillStyle = 'rgba(255,255,255,' + (a / 255) + ')';
      ctx.fillRect(x, y, 1, 1);
    }

    // rain streaks
    seed = 90210;
    const streaks = Math.round(190 * area);
    for (let i = 0; i < streaks; i++) {
      seed = lcg(seed); const x = (seed % Math.round(W + 120)) - 60;
      seed = lcg(seed); const y = seed % Math.round(H);
      seed = lcg(seed); const len = 14 + (seed % 40);
      seed = lcg(seed); const a = 8 + (seed % 16);
      const grad = ctx.createLinearGradient(x, y, x - 3, y + len);
      grad.addColorStop(0, 'rgba(180,200,230,' + (a / 255) + ')');
      grad.addColorStop(1, 'rgba(180,200,230,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + len);
      ctx.stroke();
    }

    draw.vignette(ctx, W, H, Col(0, 0, 0), 215);
    return cv;
  };

  TLC.Col = Col;
  TLC.withAlpha = withAlpha;
  TLC.TRANSPARENT = TRANSPARENT;
  TLC.theme = theme;
  TLC.STYLE = STYLE;
  TLC.drawConfig = config;
  TLC.draw = draw;
})(typeof window !== 'undefined' ? window : globalThis);
