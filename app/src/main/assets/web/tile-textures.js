/* Tactile procedural 3D tile textures & normalized box-UV projection for The Kaapi Story.
 * Pure offline Canvas 2D — zero network fetches, zero external assets.
 */
(function () {
  "use strict";

  if (typeof CanvasRenderingContext2D !== "undefined" && typeof CanvasRenderingContext2D.prototype.roundRect !== "function") {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      var rr = Math.min(Number(r) || 0, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
      this.moveTo(x + rr, y);
      this.lineTo(x + w - rr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + rr);
      this.lineTo(x + w, y + h - rr);
      this.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      this.lineTo(x + rr, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - rr);
      this.lineTo(x, y + rr);
      this.quadraticCurveTo(x, y, x + rr, y);
    };
  }

  function makeCanvas(size) {
    var c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    var ctx = c.getContext("2d");
    if (ctx && typeof ctx.roundRect !== "function") {
      ctx.roundRect = function (x, y, w, h, r) {
        var rr = Math.min(Number(r) || 0, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
        ctx.moveTo(x + rr, y);
        ctx.lineTo(x + w - rr, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
        ctx.lineTo(x + w, y + h - rr);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
        ctx.lineTo(x + rr, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
        ctx.lineTo(x, y + rr);
        ctx.quadraticCurveTo(x, y, x + rr, y);
      };
    }
    return [c, ctx];
  }

  function seededRandom(seed) {
    var s = seed % 0x7fffffff;
    if (s <= 0) s += 0x7ffffffe;
    return function () {
      s = (s * 16807) % 0x7fffffff;
      return (s - 1) / 0x7ffffffe;
    };
  }

  function configureColor(tex, aniso, colorSpace, wrap) {
    tex.colorSpace = colorSpace;
    tex.wrapS = wrap;
    tex.wrapT = wrap;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  }

  function configureData(tex, aniso, wrap) {
    tex.colorSpace = "";
    tex.wrapS = wrap;
    tex.wrapT = wrap;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Fixes Three.js ExtrudeGeometry world-space UVs so every tile face receives clean
   * normalized [0..1] UVs centered on the tile (top motif centered, side masonry horizontal).
   */
  function normalizeTileUVs(geometry, width, height, depth) {
    var pos = geometry.attributes.position;
    var uv = geometry.attributes.uv;
    if (!pos || !uv) return geometry;

    var hw = width * 0.5 || 0.5;
    var hd = depth * 0.5 || 0.5;
    var w = width || 1;
    var h = height || 1;
    var d = depth || 1;

    var count = pos.count;
    for (var i = 0; i + 2 < count; i += 3) {
      var x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i);
      var x1 = pos.getX(i + 1), y1 = pos.getY(i + 1), z1 = pos.getZ(i + 1);
      var x2 = pos.getX(i + 2), y2 = pos.getY(i + 2), z2 = pos.getZ(i + 2);

      var ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
      var vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
      var nx = uy * vz - uz * vy;
      var ny = uz * vx - ux * vz;
      var nz = ux * vy - uy * vx;

      var ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);

      for (var k = 0; k < 3; k++) {
        var idx = i + k;
        var px = pos.getX(idx), py = pos.getY(idx), pz = pos.getZ(idx);
        var u, v;
        if (ay >= ax && ay >= az) {
          // Top / bottom face: north (-z) -> top of canvas (v = 1)
          u = (px + hw) / w;
          v = 1 - (pz + hd) / d;
        } else if (az >= ax) {
          // Front / back side face: vertical masonry aligned bottom -> top
          u = (px + hw) / w;
          v = py / h;
        } else {
          // Left / right side face: vertical masonry aligned bottom -> top
          u = (pz + hd) / d;
          v = py / h;
        }
        if (u < 0) u = 0; else if (u > 1) u = 1;
        if (v < 0) v = 0; else if (v > 1) v = 1;
        uv.setXY(idx, u, v);
      }
    }
    uv.needsUpdate = true;
    return geometry;
  }

  function addStoneGrain(ctx, size, rng, amount, darkRgba, lightRgba) {
    for (var i = 0; i < amount; i++) {
      var x = rng() * size;
      var y = rng() * size;
      var w = 1.5 + rng() * (size * 0.012);
      var h = 1.5 + rng() * (size * 0.01);
      ctx.fillStyle = rng() > 0.48 ? darkRgba : lightRgba;
      ctx.fillRect(x, y, w, h);
    }
  }

  function addBevelVignette(ctx, size, darkAlpha, highlightAlpha) {
    var grad = ctx.createRadialGradient(
      size * 0.5, size * 0.5, size * 0.24,
      size * 0.5, size * 0.5, size * 0.72
    );
    grad.addColorStop(0, "rgba(255,252,244," + highlightAlpha + ")");
    grad.addColorStop(0.68, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(26,16,10," + darkAlpha + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle sunlit top-left edge & recessed bottom-right shadow bevel
    var b = Math.round(size * 0.025);
    ctx.strokeStyle = "rgba(255,250,238,0.34)";
    ctx.lineWidth = b;
    ctx.beginPath();
    ctx.moveTo(b * 0.5, size - b * 0.5);
    ctx.lineTo(b * 0.5, b * 0.5);
    ctx.lineTo(size - b * 0.5, b * 0.5);
    ctx.stroke();

    ctx.strokeStyle = "rgba(38,24,14,0.34)";
    ctx.beginPath();
    ctx.moveTo(size - b * 0.5, b * 0.5);
    ctx.lineTo(size - b * 0.5, size - b * 0.5);
    ctx.lineTo(b * 0.5, size - b * 0.5);
    ctx.stroke();
  }

  function drawHairlineCrack(ctx, x0, y0, steps, len, rng, color, lineWidth) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    var x = x0, y = y0;
    var angle = rng() * Math.PI * 2;
    for (var i = 0; i < steps; i++) {
      angle += (rng() - 0.5) * 1.1;
      x += Math.cos(angle) * len;
      y += Math.sin(angle) * len;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function buildTopTexture(style, aniso, CanvasTexture, colorSpace, wrap) {
    var S = 512;
    var pair = makeCanvas(S);
    var canvas = pair[0], ctx = pair[1];
    var rng = seededRandom(style.length * 977 + style.charCodeAt(0) * 53 + 17);

    // Base neutral-warm stone tone (multiplied by theme sandstoneColor / sandstoneAltColor)
    ctx.fillStyle = "#efeae0";
    ctx.fillRect(0, 0, S, S);

    if (style === "charminar") {
      // Soft Deccan sandstone washes
      for (var i = 0; i < 24; i++) {
        ctx.fillStyle = rng() > 0.5 ? "rgba(182,140,98,0.08)" : "rgba(255,248,232,0.12)";
        ctx.beginPath();
        ctx.arc(rng() * S, rng() * S, 24 + rng() * 64, 0, Math.PI * 2);
        ctx.fill();
      }
      addStoneGrain(ctx, S, rng, 1800, "rgba(130,96,64,0.14)", "rgba(255,250,240,0.2)");

      // Outer chiseled border & recessed groove
      ctx.strokeStyle = "rgba(116,78,48,0.38)";
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, S - 40, S - 40);
      ctx.strokeStyle = "rgba(255,248,232,0.45)";
      ctx.lineWidth = 3;
      ctx.strokeRect(30, 30, S - 60, S - 60);

      // Corner floral brackets
      [[48, 48], [S - 48, 48], [48, S - 48], [S - 48, S - 48]].forEach(function (pt) {
        ctx.fillStyle = "rgba(56,156,148,0.42)";
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Charminar 8-point geometric star inlay
      ctx.save();
      ctx.translate(S / 2, S / 2);
      ctx.strokeStyle = "rgba(52,148,140,0.44)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (var s = 0; s < 16; s++) {
        var ang = (s * Math.PI) / 8;
        var rad = s % 2 === 0 ? 132 : 84;
        var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Inner brass medallion ring
      ctx.fillStyle = "rgba(222,168,68,0.28)";
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(148,96,36,0.38)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      drawHairlineCrack(ctx, 72, 190, 5, 18, rng, "rgba(105,72,46,0.2)", 2);
      addBevelVignette(ctx, S, 0.22, 0.14);

    } else if (style === "highway") {
      // Sun-baked highway asphalt & crushed aggregate
      ctx.fillStyle = "#e6dfd2";
      ctx.fillRect(0, 0, S, S);
      addStoneGrain(ctx, S, rng, 3600, "rgba(88,74,56,0.18)", "rgba(255,250,238,0.2)");
      for (var hg = 0; hg < 400; hg++) {
        ctx.fillStyle = rng() > 0.5 ? "rgba(62,52,42,0.2)" : "rgba(182,158,128,0.18)";
        ctx.fillRect(rng() * S, rng() * S, 4 + rng() * 6, 3 + rng() * 4);
      }
      // Subtle tire wear bands
      ctx.fillStyle = "rgba(82,66,48,0.08)";
      ctx.fillRect(92, 0, 76, S);
      ctx.fillRect(S - 168, 0, 76, S);

      // Painted NH-65 road border & weathered amber center dashes
      ctx.strokeStyle = "rgba(82,68,50,0.44)";
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, S - 20, S - 20);
      ctx.fillStyle = "rgba(222,158,28,0.68)";
      ctx.fillRect(232, 34, 48, 128);
      ctx.fillRect(232, 350, 48, 128);
      // Weathering scuffs over dashes
      for (var sc = 0; sc < 90; sc++) {
        ctx.fillStyle = "rgba(230,223,210,0.45)";
        ctx.fillRect(228 + rng() * 56, 30 + rng() * 452, 4 + rng() * 8, 3);
      }
      drawHairlineCrack(ctx, 110, 120, 6, 20, rng, "rgba(64,52,38,0.28)", 2.5);
      drawHairlineCrack(ctx, 390, 310, 5, 16, rng, "rgba(64,52,38,0.24)", 2);
      addBevelVignette(ctx, S, 0.25, 0.1);

    } else if (style === "river") {
      // Riverbed slate flagstones with mossy teal mortar
      ctx.fillStyle = "#b8cbca";
      ctx.fillRect(0, 0, S, S);
      var stones = [
        [14, 14, 228, 212], [258, 14, 240, 182],
        [14, 242, 204, 256], [234, 212, 264, 286]
      ];
      stones.forEach(function (st) {
        var tone = Math.floor(210 + rng() * 34);
        ctx.fillStyle = "rgb(" + (tone - 14) + "," + tone + "," + (tone + 4) + ")";
        ctx.beginPath();
        ctx.roundRect(st[0], st[1], st[2], st[3], 18);
        ctx.fill();

        ctx.strokeStyle = "rgba(28,82,88,0.48)";
        ctx.lineWidth = 7;
        ctx.stroke();

        // Inner wet highlight on each flagstone
        ctx.strokeStyle = "rgba(238,252,252,0.48)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(st[0] + 6, st[1] + 6, st[2] - 12, st[3] - 12, 14);
        ctx.stroke();
      });
      addStoneGrain(ctx, S, rng, 1800, "rgba(38,94,100,0.14)", "rgba(242,254,255,0.22)");
      // Moss patches nestled near mortar seams
      for (var ms = 0; ms < 14; ms++) {
        ctx.fillStyle = "rgba(42,132,108,0.2)";
        ctx.beginPath();
        ctx.arc(rng() * S, rng() * S, 12 + rng() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      addBevelVignette(ctx, S, 0.24, 0.14);

    } else if (style === "courtyard") {
      // Hand-laid Guntur terracotta courtyard mosaic
      ctx.fillStyle = "#f5e6d2";
      ctx.fillRect(0, 0, S, S);
      // Sub-tile grid (4x4 hand-cut square tiles)
      var cell = S / 4;
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var isAlt = (r + c) % 2 === 0;
          ctx.fillStyle = isAlt ? "rgba(242,226,204,0.9)" : "rgba(218,170,126,0.52)";
          ctx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
          ctx.strokeStyle = "rgba(132,68,38,0.34)";
          ctx.lineWidth = 4;
          ctx.strokeRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
        }
      }
      // Chilli-red ceremonial frame
      ctx.strokeStyle = "rgba(178,34,26,0.58)";
      ctx.lineWidth = 18;
      ctx.strokeRect(20, 20, S - 40, S - 40);
      ctx.strokeStyle = "rgba(232,162,38,0.46)";
      ctx.lineWidth = 5;
      ctx.strokeRect(36, 36, S - 72, S - 72);

      // Center diamond motif
      ctx.fillStyle = "rgba(182,42,28,0.18)";
      ctx.beginPath();
      ctx.moveTo(S / 2, 136); ctx.lineTo(S - 136, S / 2);
      ctx.lineTo(S / 2, S - 136); ctx.lineTo(136, S / 2);
      ctx.closePath();
      ctx.fill();

      // Dried red chilli & turmeric dust speckles
      for (var sp = 0; sp < 480; sp++) {
        ctx.fillStyle = rng() > 0.35 ? "rgba(196,42,28,0.28)" : "rgba(232,158,28,0.28)";
        ctx.beginPath();
        ctx.arc(28 + rng() * (S - 56), 28 + rng() * (S - 56), 1.5 + rng() * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      addBevelVignette(ctx, S, 0.24, 0.14);

    } else if (style === "granite") {
      // Iconic Ongole salt-and-pepper speckled granite
      ctx.fillStyle = "#dfd9ce";
      ctx.fillRect(0, 0, S, S);
      for (var g = 0; g < 5200; g++) {
        var v = rng() > 0.62 ? 48 : rng() > 0.32 ? 124 : 244;
        ctx.fillStyle = "rgba(" + v + "," + (v - 2) + "," + (v - 8) + ",0.32)";
        ctx.fillRect(rng() * S, rng() * S, 2 + rng() * 4, 2 + rng() * 4);
      }
      // Two dressed granite slabs with deep chiseled center seam
      ctx.strokeStyle = "rgba(56,48,38,0.52)";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, S - 20, S - 20);
      ctx.beginPath();
      ctx.moveTo(S / 2, 10);
      ctx.lineTo(S / 2, S - 10);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,250,238,0.38)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(S / 2 + 6, 14);
      ctx.lineTo(S / 2 + 6, S - 14);
      ctx.stroke();

      // Subtle brass corner dowels
      [[34, 34], [S - 34, 34], [34, S - 34], [S - 34, S - 34]].forEach(function (pt) {
        ctx.fillStyle = "rgba(196,154,68,0.58)";
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); ctx.fill();
      });
      addBevelVignette(ctx, S, 0.25, 0.12);

    } else if (style === "paddy") {
      // Nellore terraced paddy stone & green bund border
      ctx.fillStyle = "#e4ebd0";
      ctx.fillRect(0, 0, S, S);
      // Warm stone center slab
      ctx.fillStyle = "rgba(218,224,188,0.75)";
      ctx.fillRect(42, 42, S - 84, S - 84);
      // Furrow texture lines
      ctx.strokeStyle = "rgba(116,144,68,0.32)";
      ctx.lineWidth = 5;
      for (var fy = 62; fy < S - 54; fy += 34) {
        ctx.beginPath();
        ctx.moveTo(46, fy);
        ctx.lineTo(S - 46, fy);
        ctx.stroke();
      }
      // Lush green mossy border frame
      ctx.strokeStyle = "rgba(56,126,52,0.52)";
      ctx.lineWidth = 28;
      ctx.strokeRect(18, 18, S - 36, S - 36);
      // Grass blades along the bund edges
      for (var bl = 0; bl < 420; bl++) {
        ctx.fillStyle = rng() > 0.4 ? "rgba(68,142,46,0.32)" : "rgba(154,182,78,0.28)";
        ctx.fillRect(rng() * S, rng() * S, 4, 9 + rng() * 9);
      }
      addStoneGrain(ctx, S, rng, 1200, "rgba(86,98,52,0.16)", "rgba(244,250,224,0.22)");
      addBevelVignette(ctx, S, 0.22, 0.14);

    } else if (style === "salt") {
      // Pulicat crystalline hexagonal salt-pan crust
      ctx.fillStyle = "#faf4f2";
      ctx.fillRect(0, 0, S, S);
      // Soft blush mineral patches
      for (var sp2 = 0; sp2 < 18; sp2++) {
        ctx.fillStyle = rng() > 0.5 ? "rgba(232,148,172,0.12)" : "rgba(255,255,255,0.4)";
        ctx.beginPath();
        ctx.arc(rng() * S, rng() * S, 36 + rng() * 72, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hexagonal dried salt ridges
      ctx.strokeStyle = "rgba(202,94,124,0.28)";
      ctx.lineWidth = 5;
      var hexR = 46;
      var rowH = hexR * 1.5;
      var colW = hexR * Math.sqrt(3);
      for (var hy = -rowH; hy < S + rowH; hy += rowH) {
        var rowIdx = Math.round(hy / rowH);
        var xOff = (rowIdx % 2) * (colW * 0.5);
        for (var hx = -colW; hx < S + colW; hx += colW) {
          ctx.beginPath();
          for (var side = 0; side < 6; side++) {
            var a = (side * Math.PI) / 3 + Math.PI / 6;
            var vx = hx + xOff + Math.cos(a) * hexR;
            var vy = hy + Math.sin(a) * hexR;
            if (side === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      // Sparkly salt crystal flecks
      for (var cr = 0; cr < 700; cr++) {
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.fillRect(rng() * S, rng() * S, 3 + rng() * 5, 3 + rng() * 4);
      }
      addBevelVignette(ctx, S, 0.16, 0.2);

    } else if (style === "slate") {
      // Tada misty hill-country coursed slate
      ctx.fillStyle = "#b8c4d8";
      ctx.fillRect(0, 0, S, S);
      var rows = 4;
      var sh = S / rows;
      for (var sr = 0; sr < rows; sr++) {
        var shift = (sr % 2) * 64;
        for (var sc2 = -1; sc2 < 5; sc2++) {
          var bt = Math.floor(178 + rng() * 44);
          ctx.fillStyle = "rgb(" + (bt - 12) + "," + bt + "," + (bt + 18) + ")";
          ctx.beginPath();
          ctx.roundRect(sc2 * 128 + shift + 4, sr * sh + 4, 120, sh - 8, 6);
          ctx.fill();

          // Horizontal slate cleavage striations
          ctx.fillStyle = "rgba(24,34,62,0.12)";
          for (var st2 = 0; st2 < 3; st2++) {
            ctx.fillRect(sc2 * 128 + shift + 10, sr * sh + 18 + st2 * 32, 108, 3);
          }
          // Subtle mica teal lower shimmer
          ctx.fillStyle = "rgba(44,186,174,0.22)";
          ctx.fillRect(sc2 * 128 + shift + 8, sr * sh + sh - 16, 112, 8);
        }
      }
      addStoneGrain(ctx, S, rng, 1500, "rgba(30,38,68,0.16)", "rgba(220,234,252,0.18)");
      addBevelVignette(ctx, S, 0.28, 0.12);

    } else if (style === "concrete") {
      // Ennore industrial concrete overpass deck
      ctx.fillStyle = "#c2c9d2";
      ctx.fillRect(0, 0, S, S);
      addStoneGrain(ctx, S, rng, 2800, "rgba(52,62,78,0.18)", "rgba(244,248,255,0.18)");
      // Panel seam & cross expansion joint
      ctx.strokeStyle = "rgba(38,46,60,0.52)";
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, S - 16, S - 16);
      ctx.strokeStyle = "rgba(42,50,64,0.28)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
      ctx.stroke();

      // Safety amber-and-charcoal hazard edge strips
      ctx.fillStyle = "rgba(238,172,38,0.78)";
      ctx.fillRect(18, 18, S - 36, 22);
      ctx.fillRect(18, S - 40, S - 36, 22);
      ctx.fillStyle = "rgba(36,44,58,0.72)";
      for (var hz = 24; hz < S - 48; hz += 72) {
        ctx.beginPath();
        ctx.moveTo(hz, 18); ctx.lineTo(hz + 28, 18); ctx.lineTo(hz + 14, 40); ctx.lineTo(hz - 14, 40); ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(hz, S - 40); ctx.lineTo(hz + 28, S - 40); ctx.lineTo(hz + 14, S - 18); ctx.lineTo(hz - 14, S - 18); ctx.closePath();
        ctx.fill();
      }
      // Corner steel bolt plates
      [[58, 66], [S - 58, 66], [58, S - 66], [S - 58, S - 66]].forEach(function (pt) {
        ctx.fillStyle = "rgba(62,72,88,0.6)";
        ctx.fillRect(pt[0] - 14, pt[1] - 14, 28, 28);
        ctx.fillStyle = "rgba(210,220,232,0.72)";
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); ctx.fill();
      });
      addBevelVignette(ctx, S, 0.26, 0.1);

    } else {
      // Chennai Mylapore temple-porch Kolam slab
      ctx.fillStyle = "#f2dfc4";
      ctx.fillRect(0, 0, S, S);
      addStoneGrain(ctx, S, rng, 1800, "rgba(156,112,72,0.14)", "rgba(255,250,238,0.2)");
      // Double kumkum crimson border
      ctx.strokeStyle = "rgba(194,48,80,0.48)";
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, S - 40, S - 40);
      ctx.strokeStyle = "rgba(242,184,36,0.48)";
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, S - 72, S - 72);

      // Crisp rice-flour kolam geometric diamond & lotus rings
      ctx.strokeStyle = "rgba(255,252,245,0.94)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, 114, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(S / 2, 68); ctx.lineTo(S - 68, S / 2);
      ctx.lineTo(S / 2, S - 68); ctx.lineTo(68, S / 2);
      ctx.closePath();
      ctx.stroke();

      // Secondary tilted square
      ctx.lineWidth = 7;
      ctx.strokeRect(142, 142, S - 284, S - 284);

      // Golden turmeric rosette center
      ctx.fillStyle = "rgba(244,182,34,0.82)";
      ctx.beginPath(); ctx.arc(S / 2, S / 2, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(196,42,74,0.72)";
      ctx.beginPath(); ctx.arc(S / 2, S / 2, 12, 0, Math.PI * 2); ctx.fill();

      // Rice-flour pulli dots
      ctx.fillStyle = "rgba(255,252,246,0.94)";
      [
        [108, 108], [S - 108, 108], [108, S - 108], [S - 108, S - 108],
        [S / 2, 140], [S - 140, S / 2], [S / 2, S - 140], [140, S / 2]
      ].forEach(function (pt) {
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 11, 0, Math.PI * 2); ctx.fill();
      });
      addBevelVignette(ctx, S, 0.22, 0.14);
    }

    return configureColor(new CanvasTexture(canvas), aniso, colorSpace, wrap);
  }

  function buildTopBump(style, aniso, CanvasTexture, wrap) {
    var S = 256;
    var pair = makeCanvas(S);
    var canvas = pair[0], ctx = pair[1];
    var rng = seededRandom(style.length * 613 + 91);

    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, S, S);
    for (var i = 0; i < 2200; i++) {
      var n = 104 + Math.floor(rng() * 58);
      ctx.fillStyle = "rgb(" + n + "," + n + "," + n + ")";
      ctx.fillRect(rng() * S, rng() * S, 2 + rng() * 3, 2 + rng() * 3);
    }

    // Crisp recessed border groove for every tile
    ctx.strokeStyle = "#343434";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, S - 8, S - 8);

    if (style === "river") {
      ctx.strokeStyle = "#262626";
      ctx.lineWidth = 7;
      [[7, 7, 114, 106], [129, 7, 120, 91], [7, 121, 102, 128], [117, 106, 132, 143]].forEach(function (r) {
        ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], 9); ctx.stroke();
      });
    } else if (style === "courtyard") {
      ctx.strokeStyle = "#3c3c3c";
      ctx.lineWidth = 4;
      for (var k = 64; k < S; k += 64) {
        ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(S, k); ctx.stroke();
      }
    } else if (style === "granite") {
      ctx.strokeStyle = "#282828";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S); ctx.stroke();
    } else if (style === "paddy") {
      ctx.strokeStyle = "#525252";
      ctx.lineWidth = 4;
      for (var py = 31; py < S - 27; py += 17) {
        ctx.beginPath(); ctx.moveTo(22, py); ctx.lineTo(S - 22, py); ctx.stroke();
      }
    } else if (style === "salt") {
      ctx.strokeStyle = "#d8d8d8";
      ctx.lineWidth = 4;
      var hr = 23, rh = hr * 1.5, cw = hr * Math.sqrt(3);
      for (var hy = -rh; hy < S + rh; hy += rh) {
        var xo = (Math.round(hy / rh) % 2) * (cw * 0.5);
        for (var hx = -cw; hx < S + cw; hx += cw) {
          ctx.beginPath();
          for (var sd = 0; sd < 6; sd++) {
            var a = (sd * Math.PI) / 3 + Math.PI / 6;
            var vx = hx + xo + Math.cos(a) * hr, vy = hy + Math.sin(a) * hr;
            if (sd === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
          }
          ctx.closePath(); ctx.stroke();
        }
      }
    } else if (style === "slate") {
      ctx.strokeStyle = "#2c2c2c";
      ctx.lineWidth = 5;
      for (var sr = 0; sr < 4; sr++) {
        var y = sr * 64;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
        var off = (sr % 2) * 32;
        for (var x = off; x < S; x += 64) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
        }
      }
    } else if (style === "concrete") {
      ctx.strokeStyle = "#2c2c2c";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2); ctx.stroke();
    } else if (style === "charminar") {
      ctx.strokeStyle = "#5a5a5a";
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, S - 28, S - 28);
      ctx.beginPath(); ctx.arc(S / 2, S / 2, 26, 0, Math.PI * 2); ctx.stroke();
    } else if (style === "kolam") {
      ctx.strokeStyle = "#b8b8b8";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(S / 2, S / 2, 57, 0, Math.PI * 2); ctx.stroke();
    }

    return configureData(new CanvasTexture(canvas), aniso, wrap);
  }

  function buildSideTexture(style, aniso, CanvasTexture, colorSpace, wrap) {
    var S = 256;
    var pair = makeCanvas(S);
    var canvas = pair[0], ctx = pair[1];
    var rng = seededRandom(style.length * 419 + style.charCodeAt(1) * 53);

    var palettes = {
      charminar: ["#633626", "#c66547", "#9d4c35"],
      highway: ["#513624", "#b56f36", "#875229"],
      river: ["#15353b", "#2f747b", "#225960"],
      courtyard: ["#54120e", "#b82c22", "#8e2018"],
      granite: ["#38332c", "#8f8575", "#6e665a"],
      paddy: ["#193a1e", "#498f4b", "#316b35"],
      salt: ["#6e3141", "#dc778f", "#c05d75"],
      slate: ["#21243a", "#555b88", "#3d4266"],
      concrete: ["#222936", "#747f91", "#545e6e"],
      kolam: ["#541828", "#c2405d", "#962e46"]
    };
    var pal = palettes[style] || palettes.charminar;
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, S, S);

    if (style === "concrete") {
      // Precast concrete bridge ribs & amber safety band
      for (var gx = 0; gx < S; gx += 64) {
        ctx.fillStyle = gx % 128 === 0 ? pal[1] : pal[2];
        ctx.fillRect(gx + 4, 8, 56, S - 16);
        ctx.fillStyle = "rgba(242,176,41,0.58)";
        ctx.fillRect(gx + 4, 20, 56, 14);
        ctx.fillStyle = "rgba(22,28,38,0.48)";
        ctx.fillRect(gx + 14, 62, 36, 10);
        ctx.fillRect(gx + 14, 180, 36, 10);
      }
    } else if (style === "paddy" || style === "river") {
      for (var r = 0; r < 6; r++) {
        var y = r * (S / 6);
        ctx.fillStyle = r % 2 === 0 ? pal[1] : pal[2];
        ctx.fillRect(0, y + 3, S, S / 6 - 6);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(0, y + 3, S, 4);
      }
    } else if (style === "kolam" || style === "charminar") {
      var band = style === "kolam" ? "#f5e4cd" : "#f2dfc2";
      for (var kr = 0; kr < 8; kr++) {
        var ky = kr * 32;
        ctx.fillStyle = kr % 2 === 0 ? pal[1] : (kr === 2 || kr === 6 ? band : pal[2]);
        ctx.fillRect(0, ky + 2, S, 28);
        if (kr % 2 === 1 && style === "charminar") {
          ctx.fillStyle = "rgba(56,156,148,0.55)";
          for (var tx = 14; tx < S; tx += 48) {
            ctx.fillRect(tx, ky + 8, 18, 16);
          }
        }
      }
    } else {
      var bh = S / 6;
      for (var br = 0; br < 6; br++) {
        var off = br % 2 === 0 ? 0 : 32;
        for (var bc = -1; bc <= 4; bc++) {
          ctx.fillStyle = rng() > 0.5 ? pal[1] : pal[2];
          ctx.beginPath();
          ctx.roundRect(bc * 64 + off + 3, br * bh + 3, 58, bh - 6, 4);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.11)";
          ctx.fillRect(bc * 64 + off + 6, br * bh + 6, 52, 4);
        }
      }
    }

    // Damp weathering gradient near bottom + sunlit upper cornice highlight
    var wGrad = ctx.createLinearGradient(0, 0, 0, S);
    wGrad.addColorStop(0, "rgba(255,248,232,0.14)");
    wGrad.addColorStop(0.28, "rgba(0,0,0,0)");
    wGrad.addColorStop(1, "rgba(18,12,8,0.44)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, 0, S, S);

    if (style === "salt") {
      // Subtle white efflorescence crust near lagoon waterline
      for (var ef = 0; ef < 140; ef++) {
        ctx.fillStyle = "rgba(255,252,250,0.45)";
        ctx.fillRect(rng() * S, S * 0.66 + rng() * (S * 0.34), 3 + rng() * 5, 3);
      }
    }

    addStoneGrain(ctx, S, rng, 650, "rgba(20,12,8,0.14)", "rgba(255,246,232,0.12)");
    return configureColor(new CanvasTexture(canvas), aniso, colorSpace, wrap);
  }

  function buildBridgeTexture(style, aniso, CanvasTexture, colorSpace, wrap) {
    var S = 256;
    var pair = makeCanvas(S);
    var canvas = pair[0], ctx = pair[1];
    var rng = seededRandom(style.length * 313 + 7);
    var colors = {
      charminar: "#389c94", highway: "#c98e1b", river: "#168496",
      courtyard: "#d98a1c", granite: "#c48720", paddy: "#58a832",
      salt: "#1cb0bf", slate: "#28a89d", concrete: "#e09e24", kolam: "#ebb01e"
    };
    ctx.fillStyle = colors[style] || "#4e968f";
    ctx.fillRect(0, 0, S, S);
    addStoneGrain(ctx, S, rng, 600, "rgba(20,16,10,0.12)", "rgba(255,250,235,0.18)");

    ctx.strokeStyle = "rgba(255,248,228,0.72)";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, S - 28, S - 28);

    if (style === "concrete" || style === "highway") {
      ctx.strokeStyle = "rgba(30,34,42,0.46)";
      ctx.lineWidth = 12;
      for (var d = -S; d < S * 2; d += 48) {
        ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + S, S); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "rgba(255,248,228,0.68)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(S / 2, 34); ctx.lineTo(S - 34, S / 2);
      ctx.lineTo(S / 2, S - 34); ctx.lineTo(34, S / 2);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,246,212,0.46)";
      ctx.beginPath(); ctx.arc(S / 2, S / 2, 26, 0, Math.PI * 2); ctx.fill();
    }

    // Corner brass rivets
    [[26, 26], [S - 26, 26], [26, S - 26], [S - 26, S - 26]].forEach(function (pt) {
      ctx.fillStyle = "rgba(255,245,212,0.78)";
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 6, 0, Math.PI * 2); ctx.fill();
    });

    addBevelVignette(ctx, S, 0.2, 0.14);
    return configureColor(new CanvasTexture(canvas), aniso, colorSpace, wrap);
  }

  function buildTrackCobbleAndBump(aniso, CanvasTexture, colorSpace, wrap) {
    var S = 512;
    var cPair = makeCanvas(S), bPair = makeCanvas(256);
    var cCanvas = cPair[0], cCtx = cPair[1];
    var bCanvas = bPair[0], bCtx = bPair[1];
    var rng = seededRandom(404);

    // Deep dark mortar bed
    cCtx.fillStyle = "#5b4e42";
    cCtx.fillRect(0, 0, S, S);
    bCtx.fillStyle = "#262626";
    bCtx.fillRect(0, 0, 256, 256);

    // Staggered rounded cobblestones
    var rows = 8;
    var rh = S / rows;
    var cw = S / 6;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * (cw * 0.5);
      for (var c = -1; c <= 6; c++) {
        var x = c * cw + off + 5;
        var y = r * rh + 5;
        var w = cw - 10;
        var h = rh - 10;
        var t = 118 + Math.floor(rng() * 38);
        cCtx.fillStyle = "rgb(" + (t + 14) + "," + (t + 4) + "," + (t - 8) + ")";
        cCtx.beginPath(); cCtx.roundRect(x, y, w, h, 12); cCtx.fill();

        // Top highlight rim per cobble
        cCtx.strokeStyle = "rgba(248,238,220,0.2)";
        cCtx.lineWidth = 3;
        cCtx.beginPath(); cCtx.roundRect(x + 3, y + 3, w - 6, h - 6, 9); cCtx.stroke();

        // Matching raised cobble in bump map
        var bt = 178 + Math.floor(rng() * 48);
        bCtx.fillStyle = "rgb(" + bt + "," + bt + "," + bt + ")";
        bCtx.beginPath(); bCtx.roundRect(x * 0.5, y * 0.5, w * 0.5, h * 0.5, 6); bCtx.fill();
      }
    }

    addStoneGrain(cCtx, S, rng, 1800, "rgba(40,32,26,0.16)", "rgba(255,244,228,0.14)");
    addBevelVignette(cCtx, S, 0.24, 0.08);

    return {
      color: configureColor(new CanvasTexture(cCanvas), aniso, colorSpace, wrap),
      bump: configureData(new CanvasTexture(bCanvas), aniso, wrap)
    };
  }

  function buildWoodPlankAndBump(aniso, CanvasTexture, colorSpace, wrap) {
    var S = 256;
    var cPair = makeCanvas(S), bPair = makeCanvas(S);
    var cCanvas = cPair[0], cCtx = cPair[1];
    var bCanvas = bPair[0], bCtx = bPair[1];
    var rng = seededRandom(808);

    cCtx.fillStyle = "#8a5c36";
    cCtx.fillRect(0, 0, S, S);
    bCtx.fillStyle = "#909090";
    bCtx.fillRect(0, 0, S, S);

    // Organic horizontal wood grain streaks
    for (var i = 0; i < 64; i++) {
      var y = rng() * S;
      var h = 2 + rng() * 5;
      var dark = rng() > 0.4;
      cCtx.fillStyle = dark ? "rgba(62,36,18,0.28)" : "rgba(182,134,88,0.24)";
      cCtx.fillRect(0, y, S, h);
      bCtx.fillStyle = dark ? "rgba(86,86,86,0.45)" : "rgba(182,182,182,0.4)";
      bCtx.fillRect(0, y, S, h);
    }

    // Splintering diagonal crack across middle
    drawHairlineCrack(cCtx, 96, 16, 8, 28, rng, "rgba(32,16,8,0.72)", 3);
    drawHairlineCrack(bCtx, 96, 16, 8, 28, rng, "rgba(16,16,16,0.9)", 3.5);

    // Rusted iron nail heads at plank ends
    [[24, 54], [24, 202], [S - 24, 54], [S - 24, 202]].forEach(function (pt) {
      cCtx.fillStyle = "#3a2e28";
      cCtx.beginPath(); cCtx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); cCtx.fill();
      bCtx.fillStyle = "#383838";
      bCtx.beginPath(); bCtx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); bCtx.fill();
    });

    return {
      color: configureColor(new CanvasTexture(cCanvas), aniso, colorSpace, wrap),
      bump: configureData(new CanvasTexture(bCanvas), aniso, wrap)
    };
  }

  function buildRadialSprite(size, stops, CanvasTexture, colorSpace) {
    var pair = makeCanvas(size);
    var c = pair[0], ctx = pair[1];
    var g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.46);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    var tex = new CanvasTexture(c);
    tex.colorSpace = colorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createTextures(maxAniso, CanvasTexture, colorSpace, wrap) {
    var aniso = Math.min(8, Math.max(1, maxAniso || 1));

    var sandstoneTop = buildTopTexture("charminar", aniso, CanvasTexture, colorSpace, wrap);
    var sandstoneBump = buildTopBump("charminar", aniso, CanvasTexture, wrap);
    var terracottaBrick = buildSideTexture("charminar", aniso, CanvasTexture, colorSpace, wrap);

    // Rich brick relief bump map
    var bbPair = makeCanvas(256);
    var bbCanvas = bbPair[0], bbCtx = bbPair[1];
    bbCtx.fillStyle = "#282828";
    bbCtx.fillRect(0, 0, 256, 256);
    var bh = 256 / 6;
    for (var br = 0; br < 6; br++) {
      var off = br % 2 === 0 ? 0 : 32;
      for (var bc = -1; bc <= 4; bc++) {
        bbCtx.fillStyle = "#d8d8d8";
        bbCtx.beginPath();
        bbCtx.roundRect(bc * 64 + off + 4, br * bh + 4, 56, bh - 8, 4);
        bbCtx.fill();
      }
    }
    var brickBump = configureData(new CanvasTexture(bbCanvas), aniso, wrap);

    var trackSet = buildTrackCobbleAndBump(aniso, CanvasTexture, colorSpace, wrap);
    var woodSet = buildWoodPlankAndBump(aniso, CanvasTexture, colorSpace, wrap);
    var mintTile = buildBridgeTexture("charminar", aniso, CanvasTexture, colorSpace, wrap);

    var softShadow = buildRadialSprite(128, [
      [0, "rgba(38, 22, 14, 0.58)"],
      [0.55, "rgba(38, 22, 14, 0.22)"],
      [1, "rgba(38, 22, 14, 0)"]
    ], CanvasTexture, colorSpace);
    var steamSprite = buildRadialSprite(128, [
      [0, "rgba(255, 247, 232, 0.85)"],
      [0.45, "rgba(255, 241, 214, 0.35)"],
      [1, "rgba(255, 241, 214, 0)"]
    ], CanvasTexture, colorSpace);
    var dustSprite = buildRadialSprite(64, [
      [0, "rgba(255, 248, 236, 0.95)"],
      [0.4, "rgba(255, 240, 220, 0.42)"],
      [1, "rgba(255, 236, 210, 0)"]
    ], CanvasTexture, colorSpace);

    var cache = new Map();

    return {
      sandstoneTop: sandstoneTop,
      sandstoneBump: sandstoneBump,
      terracottaBrick: terracottaBrick,
      brickBump: brickBump,
      trackCobble: trackSet.color,
      trackBump: trackSet.bump,
      woodPlank: woodSet.color,
      woodBump: woodSet.bump,
      mintTile: mintTile,
      softShadow: softShadow,
      steamSprite: steamSprite,
      dustSprite: dustSprite,
      getThemedSet: function (style) {
        var existing = cache.get(style);
        if (existing) return existing;
        var set = {
          top: buildTopTexture(style, aniso, CanvasTexture, colorSpace, wrap),
          topBump: buildTopBump(style, aniso, CanvasTexture, wrap),
          side: buildSideTexture(style, aniso, CanvasTexture, colorSpace, wrap),
          bridge: buildBridgeTexture(style, aniso, CanvasTexture, colorSpace, wrap)
        };
        cache.set(style, set);
        return set;
      },
      dispose: function () {
        sandstoneTop.dispose();
        sandstoneBump.dispose();
        terracottaBrick.dispose();
        brickBump.dispose();
        trackSet.color.dispose();
        trackSet.bump.dispose();
        woodSet.color.dispose();
        woodSet.bump.dispose();
        mintTile.dispose();
        softShadow.dispose();
        steamSprite.dispose();
        dustSprite.dispose();
        cache.forEach(function (set) {
          set.top.dispose();
          set.topBump.dispose();
          set.side.dispose();
          set.bridge.dispose();
        });
        cache.clear();
      }
    };
  }

  window.__kaapiTileTextures = {
    normalizeTileUVs: normalizeTileUVs,
    createTextures: createTextures
  };
})();
