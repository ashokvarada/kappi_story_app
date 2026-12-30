/* Offline module for The Kaapi Story:
 * 1) 9 new South Indian street elements across all 100 levels (Dogs 2-tile, Cows 1-tile,
 *    Biryani Shop 2-tile jump, Filter Kaapi Stall, Jumping Monkey, Flower Cart gaze blocker,
 *    Tea Kettle +1 heat pad, Cycle Rickshaw 2-turn rhythm, Banyan Shade tile).
 * 2) Deterministic simulation helpers + Undo/Reset state + Brass Bell synergy.
 * 3) High-contrast figure-ground color pop palette & stylized 3D diorama builders.
 * 4) Synthesized offline Web Audio sound cues.
 */
(function () {
  "use strict";

  var POP = {
    // Grounding accents (natural dark rubber/wood only)
    darkRim: 0x3b3530,
    charcoal: 0x454b54,
    // Power-Ups & Heals (Bright Sunlit Saffron / Sea Mint / Sky Aqua / Spring Green)
    biryaniGold: 0xffd147,
    biryaniCopper: 0xf09048,
    biryaniGlow: 0xffe07d,
    kaapiTeal: 0x47d6c6,
    kaapiCream: 0xfffbf2,
    kaapiGlow: 0x7ef0e3,
    kettleAqua: 0x6de6ff,
    kettleCopper: 0xff9c5c,
    banyanEmerald: 0x70e38c,
    banyanLime: 0x9bf090,
    banyanTrunk: 0x946b4f,
    // Interactive Tools (Sky Cobalt / Sunny Gold / Crisp Ivory / Luminous Aqua)
    leverCobalt: 0x5b9bff,
    leverGold: 0xffd95e,
    plateGold: 0xffd95e,
    plateIndigo: 0x4a6fa5,
    pedestalIvory: 0xfffaf0,
    pedestalTeal: 0x47d6c6,
    wireCyan: 0x63f0ee,
    bellYellow: 0xffdc61,
    // Hazards & Traffic (Bright Sunlit Storybook Hues — Zero Neon Glow)
    dogCoat: 0xd99259,
    dogCrimson: 0xff6852,
    dogCoral: 0xff8f7a,
    autoYellow: 0xffe347,
    autoEmerald: 0x27b875,
    cycleTurquoise: 0x4de0e8,
    cycleBlue: 0x4a8dff,
    auntyMagenta: 0xec58a2,
    chilliRed: 0xff6654,
    puddleBlue: 0x5dbdff,
    fragileTrim: 0xff8f6e,
    // Wildlife & Blockers (Crisp Ivory / Warm Taupe / Sunlit Marigold)
    cowIvory: 0xfffdf8,
    cowSpots: 0x6b5e54,
    cowTikka: 0xffb020,
    monkeyBrown: 0xb87a4e,
    monkeyVest: 0xff9233,
    flowerMarigold: 0xffae1a,
    flowerJasmine: 0xfffdf7,
    cartTeal: 0x2cb5be
  };

  function coordKey(x, z) {
    return x + "," + z;
  }

  function tileAt(level, x, z) {
    for (var i = 0; i < level.tiles.length; i++) {
      var t = level.tiles[i];
      if (t.x === x && t.z === z) return t;
    }
    return null;
  }

  function isReservedCoord(level, x, z) {
    if (level.start.x === x && level.start.z === z) return true;
    if (level.goal.x === x && level.goal.z === z) return true;
    var tile = tileAt(level, x, z);
    if (tile) {
      if (tile.plateId || tile.leverId || tile.opticalId || tile.bridgeId || tile.wirePairId) return true;
      if (tile.surface && tile.surface !== "normal") return true;
    }
    var i;
    if (level.autos) {
      for (i = 0; i < level.autos.length; i++) {
        var p = level.autos[i].path || [];
        for (var j = 0; j < p.length; j++) if (p[j].x === x && p[j].z === z) return true;
      }
    }
    if (level.aunties) {
      for (i = 0; i < level.aunties.length; i++) {
        if (level.aunties[i].x === x && level.aunties[i].z === z) return true;
      }
    }
    if (level.creatures) {
      for (i = 0; i < level.creatures.length; i++) {
        var cr = level.creatures[i];
        if (cr.x === x && cr.z === z) return true;
        if (cr.lureTarget && cr.lureTarget.x === x && cr.lureTarget.z === z) return true;
      }
    }
    if (level.levers) {
      for (i = 0; i < level.levers.length; i++) {
        if (level.levers[i].x === x && level.levers[i].z === z) return true;
      }
    }
    if (level.wires) {
      for (i = 0; i < level.wires.length; i++) {
        var w = level.wires[i];
        if ((w.from.x === x && w.from.z === z) || (w.to.x === x && w.to.z === z)) return true;
      }
    }
    if (level.miniInteraction && level.miniInteraction.triggerCoord) {
      var tc = level.miniInteraction.triggerCoord;
      if (tc.x === x && tc.z === z) return true;
    }
    if (level.opticalBridges) {
      for (i = 0; i < level.opticalBridges.length; i++) {
        var ob = level.opticalBridges[i];
        if (ob.pivot && ob.pivot.x === x && ob.pivot.z === z) return true;
        var ots = ob.tiles || [];
        for (var k = 0; k < ots.length; k++) if (ots[k].x === x && ots[k].z === z) return true;
      }
    }
    if (level.bridges) {
      for (i = 0; i < level.bridges.length; i++) {
        var bt = level.bridges[i].tiles || [];
        for (var m = 0; m < bt.length; m++) if (bt[m].x === x && bt[m].z === z) return true;
      }
    }
    if (level.dogs) for (i = 0; i < level.dogs.length; i++) {
      var dp = level.dogs[i].path || [];
      for (var di2 = 0; di2 < dp.length; di2++) if (dp[di2].x === x && dp[di2].z === z) return true;
    }
    if (level.cows) for (i = 0; i < level.cows.length; i++) {
      var cp = level.cows[i].path || [];
      for (var ci2 = 0; ci2 < cp.length; ci2++) if (cp[ci2].x === x && cp[ci2].z === z) return true;
    }
    if (level.monkeys) for (i = 0; i < level.monkeys.length; i++) {
      var mp = level.monkeys[i].path || [];
      for (var mi2 = 0; mi2 < mp.length; mi2++) if (mp[mi2].x === x && mp[mi2].z === z) return true;
    }
    if (level.cycles) for (i = 0; i < level.cycles.length; i++) {
      var yp = level.cycles[i].path || [];
      for (var yi2 = 0; yi2 < yp.length; yi2++) if (yp[yi2].x === x && yp[yi2].z === z) return true;
    }
    if (level.flowerCarts) for (i = 0; i < level.flowerCarts.length; i++) if (level.flowerCarts[i].x === x && level.flowerCarts[i].z === z) return true;
    return false;
  }

  function isPlainFloor(tile) {
    return tile && tile.kind === "floor" && (!tile.surface || tile.surface === "normal") &&
      !tile.plateId && !tile.leverId && !tile.opticalId && !tile.bridgeId && !tile.wirePairId;
  }

  function isWalkableStatic(level, x, z) {
    var t = tileAt(level, x, z);
    if (!t || t.kind === "void" || t.kind === "wall" || t.kind === "decor") return false;
    if (level.flowerCarts) {
      for (var i = 0; i < level.flowerCarts.length; i++) {
        if (level.flowerCarts[i].x === x && level.flowerCarts[i].z === z) return false;
      }
    }
    return true;
  }

  function isNearGoalOrStart(level, x, z, minDist) {
    var ds = Math.abs(x - level.start.x) + Math.abs(z - level.start.z);
    var dg = Math.abs(x - level.goal.x) + Math.abs(z - level.goal.z);
    return ds < minDist || dg < minDist;
  }

  function dirVec(dir) {
    if (dir === "east") return { x: 1, z: 0 };
    if (dir === "west") return { x: -1, z: 0 };
    if (dir === "south") return { x: 0, z: 1 };
    return { x: 0, z: -1 };
  }

  function isGazeBlocked(level, aunty, tx, tz) {
    if (!level.flowerCarts || level.flowerCarts.length === 0) return false;
    for (var i = 0; i < level.flowerCarts.length; i++) {
      var c = level.flowerCarts[i];
      if (c.x === tx && c.z === tz) return true;
      var dv = dirVec(aunty.facing);
      if (aunty.x + dv.x === c.x && aunty.z + dv.z === c.z && tx === aunty.x + dv.x * 2 && tz === aunty.z + dv.z * 2) return true;
    }
    return false;
  }

  function hasAdjacentLine(level, x, z, maxLen, allowOccupied, minDistStartGoal) {
    var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (var d = 0; d < dirs.length; d++) {
      var path = [{ x: x, z: z }];
      var ok = true;
      for (var s = 1; s < maxLen; s++) {
        var nx = x + dirs[d][0] * s;
        var nz = z + dirs[d][1] * s;
        var t = tileAt(level, nx, nz);
        if (!t || !isPlainFloor(t) || (!allowOccupied && isReservedCoord(level, nx, nz)) ||
            (minDistStartGoal && isNearGoalOrStart(level, nx, nz, minDistStartGoal))) {
          ok = false;
          break;
        }
        path.push({ x: nx, z: nz });
      }
      if (ok && path.length >= 2) return path;
    }
    return null;
  }

  // Finds a 3-tile straight hop where BOTH endpoints (0 and 2) are free plain floor and only the center tile (1) may be an obstacle/decor
  function findMonkeyHopPath(level, x, z) {
    var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (var d = 0; d < dirs.length; d++) {
      var ex = x + dirs[d][0] * 2;
      var ez = z + dirs[d][1] * 2;
      var et = tileAt(level, ex, ez);
      if (et && isPlainFloor(et) && !isReservedCoord(level, ex, ez) && !isNearGoalOrStart(level, ex, ez, 2)) {
        return [{ x: x, z: z }, { x: ex, z: ez }];
      }
    }
    return null;
  }

  // Finds a 4-tile open patrol path (straight line preferred, else non-overlapping L/U turn) so a 2-step dog never creates a permanent death wall
  function findDogPath4(level, sx, sz, minDistStartGoal, avoidChokepoints) {
    var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    var canUseTile = function (t) {
      if (!t || !isPlainFloor(t) || isReservedCoord(level, t.x, t.z)) return false;
      if (minDistStartGoal && isNearGoalOrStart(level, t.x, t.z, minDistStartGoal)) return false;
      if (avoidChokepoints && !isStaticPathSolvable(level, [{ x: t.x, z: t.z }])) return false;
      return true;
    };
    var st = tileAt(level, sx, sz);
    if (!canUseTile(st)) return null;
    var straight = hasAdjacentLine(level, sx, sz, 4, false, minDistStartGoal);
    if (straight && straight.length === 4 && (!avoidChokepoints || straight.every(function (pt) {
      return isStaticPathSolvable(level, [pt]);
    }))) return straight;
    var best = null;
    function dfs(arr) {
      if (best) return;
      if (arr.length === 4) { best = arr; return; }
      var cur = arr[arr.length - 1];
      for (var d = 0; d < dirs.length; d++) {
        var nx = cur.x + dirs[d][0];
        var nz = cur.z + dirs[d][1];
        var dup = false;
        for (var k = 0; k < arr.length; k++) if (arr[k].x === nx && arr[k].z === nz) dup = true;
        if (dup) continue;
        var t = tileAt(level, nx, nz);
        if (!canUseTile(t)) continue;
        dfs(arr.concat([{ x: nx, z: nz }]));
      }
    }
    dfs([{ x: sx, z: sz }]);
    return best;
  }

  function findCandidateTiles(level, minDistStartGoal) {
    var out = [];
    for (var i = 0; i < level.tiles.length; i++) {
      var t = level.tiles[i];
      if (!isPlainFloor(t)) continue;
      if (isReservedCoord(level, t.x, t.z)) continue;
      if (minDistStartGoal && isNearGoalOrStart(level, t.x, t.z, minDistStartGoal)) continue;
      out.push(t);
    }
    return out;
  }

  function has2TileLeapFrom(level, x, z) {
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < dirs.length; i++) {
      var lx = x + dirs[i][0] * 2;
      var lz = z + dirs[i][1] * 2;
      var t = tileAt(level, lx, lz);
      if (t && t.kind !== "void" && t.kind !== "wall" && t.kind !== "decor") return true;
    }
    return false;
  }

  function bfsReachable(level, fromCoord, blockedMap, avoidFragile, unlockedBridges, unlockedOptical) {
    var visited = {};
    var sk = coordKey(fromCoord.x, fromCoord.z);
    if (blockedMap && blockedMap[sk]) return visited;
    var queue = [{ x: fromCoord.x, z: fromCoord.z }];
    visited[sk] = true;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      var cur = queue.shift();
      for (var d = 0; d < dirs.length; d++) {
        var nx = cur.x + dirs[d][0];
        var nz = cur.z + dirs[d][1];
        var k = coordKey(nx, nz);
        if (visited[k] || (blockedMap && blockedMap[k])) continue;
        var t = tileAt(level, nx, nz);
        if (!t || t.kind === "void" || t.kind === "wall" || t.kind === "decor") continue;
        if (t.kind === "bridge" && t.bridgeId && unlockedBridges && !unlockedBridges[t.bridgeId]) continue;
        if (t.opticalId && t.surface !== "opticalKnob" && unlockedOptical && !unlockedOptical[t.opticalId]) continue;
        if (avoidFragile && t.surface === "fragile") continue;
        if (level.flowerCarts) {
          var cartHere = false;
          for (var c = 0; c < level.flowerCarts.length; c++) {
            if (level.flowerCarts[c].x === nx && level.flowerCarts[c].z === nz) cartHere = true;
          }
          if (cartHere) continue;
        }
        visited[k] = true;
        queue.push({ x: nx, z: nz });
      }
    }
    return visited;
  }

  // Ensures start, goal, every interactive mechanism (respecting locked bridges & opticals), and any fragile-free cup return route remain reachable
  function isStaticPathSolvable(level, extraBlockedCoords) {
    var blockedMap = {};
    var i;
    if (extraBlockedCoords) {
      for (i = 0; i < extraBlockedCoords.length; i++) {
        blockedMap[coordKey(extraBlockedCoords[i].x, extraBlockedCoords[i].z)] = true;
      }
    }
    var unlockedBridges = {};
    var unlockedOptical = {};
    if (level.bridges) {
      for (i = 0; i < level.bridges.length; i++) {
        if (level.bridges[i].initialRaised) unlockedBridges[level.bridges[i].id] = true;
      }
    }
    if (level.opticalBridges) {
      for (i = 0; i < level.opticalBridges.length; i++) {
        if (level.opticalBridges[i].initialStep === level.opticalBridges[i].alignedStep) unlockedOptical[level.opticalBridges[i].id] = true;
      }
    }
    var vis;
    for (var pass = 0; pass < 6; pass++) {
      vis = bfsReachable(level, level.start, blockedMap, false, unlockedBridges, unlockedOptical);
      var changed = false;
      if (level.levers) {
        for (i = 0; i < level.levers.length; i++) {
          var lv = level.levers[i];
          if (vis[coordKey(lv.x, lv.z)]) {
            for (var bi = 0; bi < lv.bridgeIds.length; bi++) {
              if (!unlockedBridges[lv.bridgeIds[bi]]) { unlockedBridges[lv.bridgeIds[bi]] = true; changed = true; }
            }
          }
        }
      }
      for (i = 0; i < level.tiles.length; i++) {
        var tl = level.tiles[i];
        if (!vis[coordKey(tl.x, tl.z)]) continue;
        if (tl.surface === "plate" && tl.plateId && level.bridges) {
          for (var pj = 0; pj < level.bridges.length; pj++) {
            if (level.bridges[pj].heldByPlateId === tl.plateId && !unlockedBridges[level.bridges[pj].id]) {
              unlockedBridges[level.bridges[pj].id] = true;
              changed = true;
            }
          }
        }
        if (tl.surface === "opticalKnob" && tl.opticalId && !unlockedOptical[tl.opticalId]) {
          unlockedOptical[tl.opticalId] = true;
          changed = true;
        }
      }
      if (!changed) break;
    }
    if (!vis[coordKey(level.goal.x, level.goal.z)]) return false;
    if (level.levers) {
      for (i = 0; i < level.levers.length; i++) {
        if (!vis[coordKey(level.levers[i].x, level.levers[i].z)]) return false;
      }
    }
    if (level.wires) {
      for (i = 0; i < level.wires.length; i++) {
        var w = level.wires[i];
        if (!vis[coordKey(w.from.x, w.from.z)] || !vis[coordKey(w.to.x, w.to.z)]) return false;
      }
    }
    if (level.miniInteraction && level.miniInteraction.triggerCoord) {
      var tc = level.miniInteraction.triggerCoord;
      if (!vis[coordKey(tc.x, tc.z)]) return false;
    }
    var hasPedestal = false;
    var pedCoord = null;
    for (i = 0; i < level.tiles.length; i++) {
      var t = level.tiles[i];
      if (t.surface === "plate" || t.surface === "opticalKnob" || t.surface === "bell" || t.surface === "sunPulley" || t.surface === "pedestal") {
        if (!vis[coordKey(t.x, t.z)]) return false;
        if (t.surface === "pedestal") { hasPedestal = true; pedCoord = t; }
      }
    }
    // If carrying the cup requires avoiding fragile tiles (e.g. Ch 2 Pedestal levels), verify pedestal -> goal remains reachable without fragile tiles
    if (hasPedestal && pedCoord) {
      var visCup = bfsReachable(level, pedCoord, blockedMap, true, unlockedBridges, unlockedOptical);
      if (!visCup[coordKey(level.goal.x, level.goal.z)]) return false;
    }
    return true;
  }

  function enhanceLevels(levels) {
    if (!Array.isArray(levels)) return levels;
    for (var idx = 0; idx < levels.length; idx++) {
      var lvl = levels[idx];
      if (!lvl || lvl._streetEnhanced) continue;
      lvl._streetEnhanced = true;
      lvl.dogs = lvl.dogs || [];
      lvl.cows = lvl.cows || [];
      lvl.monkeys = lvl.monkeys || [];
      lvl.cycles = lvl.cycles || [];
      lvl.flowerCarts = lvl.flowerCarts || [];

      var ch = Number(lvl.chapterNumber) || 1;
      var cl = Number(lvl.chapterLevel) || ((idx % 10) + 1);
      var seed = (ch * 31 + cl * 17) % 97;

      // Helper to pick deterministically from available plain tiles
      var pickTile = function (minDist, filterFn, offset) {
        var cands = findCandidateTiles(lvl, minDist);
        if (filterFn) cands = cands.filter(filterFn);
        if (cands.length === 0) return null;
        return cands[(seed + (offset || 0)) % cands.length];
      };

      // Ch 1+: Biryani Shop (2-tile jump buff)
      if (ch === 1 && (cl === 1 || cl === 3 || cl === 6 || cl === 9) || (ch >= 2 && cl % 3 === 1)) {
        var bt = pickTile(1, function (t) { return has2TileLeapFrom(lvl, t.x, t.z); }, 1);
        if (bt) bt.surface = "biryani";
      }

      // Ch 1+: Tea Kettle Steam Pad (+1 heat)
      if ((ch === 1 && (cl === 2 || cl === 5 || cl === 8)) || (ch >= 2 && cl % 3 === 2)) {
        var kt = pickTile(1, null, 3);
        if (kt) kt.surface = "teaKettle";
      }

      // Ch 2+: Banyan Shade Tile (prevents heat loss & chilli shield)
      if ((ch === 2 && (cl === 1 || cl === 4 || cl === 7 || cl === 10)) || (ch >= 3 && cl % 4 === 0)) {
        var sh = pickTile(1, null, 5);
        if (sh) sh.surface = "banyanShade";
      }

      // Ch 2+: Temple Cow (moves 1 tile & blocks) — only placed where all critical paths/objectives remain unblocked!
      if ((ch === 2 && (cl === 2 || cl === 5 || cl === 8)) || (ch >= 3 && (cl === 2 || cl === 6 || (ch >= 5 && cl === 9)))) {
        var cowCands = findCandidateTiles(lvl, 2);
        for (var cwi = 0; cwi < cowCands.length; cwi++) {
          var cowTile = cowCands[(seed + 2 + cwi) % cowCands.length];
          var cPath = hasAdjacentLine(lvl, cowTile.x, cowTile.z, 2, false, 2);
          if (cPath && isStaticPathSolvable(lvl, cPath)) {
            lvl.cows.push({
              id: "cow-" + lvl.id,
              path: cPath,
              startIndex: 0,
              startDir: 1
            });
            break;
          }
          var singlePath = [{ x: cowTile.x, z: cowTile.z }];
          if (isStaticPathSolvable(lvl, singlePath)) {
            lvl.cows.push({
              id: "cow-" + lvl.id,
              path: singlePath,
              startIndex: 0,
              startDir: 1
            });
            break;
          }
        }
      }

      // Ch 3+: Flower Cart (blocks Watchful Aunty's amber gaze) — only placed if static path & all objectives stay 100% solvable!
      if ((ch === 3 && (cl === 1 || cl === 4 || cl === 7)) || (ch >= 3 && lvl.aunties && lvl.aunties.length > 0 && cl % 2 === 1)) {
        var placedCart = false;
        if (lvl.aunties && lvl.aunties.length > 0) {
          for (var a = 0; a < lvl.aunties.length && !placedCart; a++) {
            var aun = lvl.aunties[a];
            for (var fi = 0; fi < aun.facingSequence.length && !placedCart; fi++) {
              var dv = dirVec(aun.facingSequence[fi]);
              var fx = aun.x + dv.x;
              var fz = aun.z + dv.z;
              var ft = tileAt(lvl, fx, fz);
              if (ft && isPlainFloor(ft) && !isReservedCoord(lvl, fx, fz) && !isNearGoalOrStart(lvl, fx, fz, 1)) {
                lvl.flowerCarts.push({ id: "cart-" + lvl.id, x: fx, z: fz });
                if (isStaticPathSolvable(lvl)) {
                  placedCart = true;
                } else {
                  lvl.flowerCarts.pop();
                }
              }
            }
          }
        }
        if (!placedCart) {
          var cands = findCandidateTiles(lvl, 2);
          for (var ci = 0; ci < cands.length; ci++) {
            var ct = cands[(seed + ci) % cands.length];
            lvl.flowerCarts.push({ id: "cart-" + lvl.id, x: ct.x, z: ct.z });
            if (isStaticPathSolvable(lvl)) break;
            lvl.flowerCarts.pop();
          }
        }
      }

      // Ch 4+: Street Dog (moves 2 tiles per turn along a 4-tile open lane; never near start/goal, on a 1-tile bottleneck, or on Level 100 finale)
      if ((ch === 4 && (cl === 1 || cl === 3 || cl === 6 || cl === 9)) || (ch >= 5 && (cl === 3 || cl === 7 || (ch >= 8 && ch < 10 && cl === 10)))) {
        var dCands = findCandidateTiles(lvl, 2);
        for (var di = 0; di < dCands.length; di++) {
          var dt = dCands[(seed + di) % dCands.length];
          var dPath = findDogPath4(lvl, dt.x, dt.z, 2, true);
          if (dPath && dPath.length >= 4) {
            lvl.dogs.push({
              id: "dog-" + lvl.id,
              path: dPath,
              startIndex: dPath.length - 1,
              startDir: -1,
              chaseRange: ch >= 6 ? 3 : 2
            });
            break;
          }
        }
      }

      // Ch 5+: Filter Kaapi Stall (full heat refill)
      if ((ch === 5 && (cl === 1 || cl === 4 || cl === 8)) || (ch >= 6 && cl % 4 === 1)) {
        var kp = pickTile(1, null, 7);
        if (kp) kp.surface = "kaapiStall";
      }

      // Ch 6+: Cycle Rickshaw (moves on slow 2-turn rhythm; avoids start/goal and 1-tile bottlenecks)
      if ((ch === 6 && (cl === 1 || cl === 5 || cl === 9)) || (ch >= 7 && (cl === 4 || cl === 8))) {
        var cyCands = findCandidateTiles(lvl, 2);
        for (var yi = 0; yi < cyCands.length; yi++) {
          var yt = cyCands[(seed + yi) % cyCands.length];
          var yPath = hasAdjacentLine(lvl, yt.x, yt.z, 3, false, 2) || hasAdjacentLine(lvl, yt.x, yt.z, 2, false, 2);
          if (yPath && yPath.length >= 2 && yPath.every(function (pt) { return isStaticPathSolvable(lvl, [pt]); })) {
            lvl.cycles.push({
              id: "cycle-" + lvl.id,
              path: yPath,
              startIndex: yPath.length - 1,
              startDir: -1,
              phaseOffset: (ch + cl) % 2
            });
            break;
          }
        }
      }

      // Ch 7+: Jumping Monkey (hops 1-2 tiles over obstacles, endpoints always safe non-reserved plain floor)
      if ((ch === 7 && (cl === 1 || cl === 4 || cl === 8)) || (ch >= 8 && (cl === 5 || cl === 9))) {
        var mCands = findCandidateTiles(lvl, 2);
        for (var mi = 0; mi < mCands.length; mi++) {
          var mt = mCands[(seed + mi) % mCands.length];
          var mPath = findMonkeyHopPath(lvl, mt.x, mt.z);
          if (mPath && mPath.length === 2) {
            lvl.monkeys.push({
              id: "monkey-" + lvl.id,
              path: mPath,
              startIndex: 1,
              startDir: -1
            });
            break;
          }
        }
      }

      // Give comfortable heat cushion if new hazards are present on this level
      if (lvl.dogs.length > 0 || lvl.monkeys.length > 0 || lvl.cycles.length > 0) {
        lvl.heatBudget = Math.max(lvl.heatBudget, lvl.optimalMoves + 8);
      }
    }
    return levels;
  }

  function initState(level) {
    return {
      jumpReady: false,
      usedStalls: {},
      dogs: (level.dogs || []).map(function (d) {
        var p = d.path[d.startIndex || 0];
        return { id: d.id, pathIndex: d.startIndex || 0, dir: d.startDir || 1, x: p.x, z: p.z, facing: "west", paused: false };
      }),
      cows: (level.cows || []).map(function (c) {
        var p = c.path[c.startIndex || 0];
        return { id: c.id, pathIndex: c.startIndex || 0, dir: c.startDir || 1, x: p.x, z: p.z, facing: "east", paused: false };
      }),
      monkeys: (level.monkeys || []).map(function (m) {
        var p = m.path[m.startIndex || 0];
        return { id: m.id, pathIndex: m.startIndex || 0, dir: m.startDir || 1, x: p.x, z: p.z, facing: "south", paused: false };
      }),
      cycles: (level.cycles || []).map(function (cy) {
        var p = cy.path[cy.startIndex || 0];
        return { id: cy.id, pathIndex: cy.startIndex || 0, dir: cy.startDir || 1, x: p.x, z: p.z, phaseOffset: cy.phaseOffset || 0, facing: "west" };
      })
    };
  }

  function cloneList(arr) {
    return (arr || []).map(function (e) { return Object.assign({}, e); });
  }

  function snapshotState(state) {
    return {
      jumpReady: !!state.jumpReady,
      usedStalls: Object.assign({}, state.usedStalls || {}),
      dogs: cloneList(state.dogs),
      cows: cloneList(state.cows),
      monkeys: cloneList(state.monkeys),
      cycles: cloneList(state.cycles)
    };
  }

  function restoreFields(snap) {
    return {
      jumpReady: !!(snap && snap.jumpReady),
      usedStalls: Object.assign({}, (snap && snap.usedStalls) || {}),
      dogs: cloneList(snap && snap.dogs),
      cows: cloneList(snap && snap.cows),
      monkeys: cloneList(snap && snap.monkeys),
      cycles: cloneList(snap && snap.cycles)
    };
  }

  function isBlocked(level, state, x, z) {
    if (level.flowerCarts) {
      for (var i = 0; i < level.flowerCarts.length; i++) {
        if (level.flowerCarts[i].x === x && level.flowerCarts[i].z === z) return true;
      }
    }
    if (state.cows) {
      for (var j = 0; j < state.cows.length; j++) {
        if (state.cows[j].x === x && state.cows[j].z === z) return true;
      }
    }
    return false;
  }

  function facingBetween(a, b) {
    var dx = b.x - a.x;
    var dz = b.z - a.z;
    if (Math.abs(dx) >= Math.abs(dz)) return dx >= 0 ? "east" : "west";
    return dz >= 0 ? "south" : "north";
  }

  function getValidTargets(level, state, baseIsWalkable) {
    if (state.status !== "playing") return [];
    var dirs = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];
    var out = [];
    for (var i = 0; i < dirs.length; i++) {
      var d = dirs[i];
      var nx1 = state.player.x + d.x;
      var nz1 = state.player.z + d.z;
      var nx2 = state.player.x + d.x * 2;
      var nz2 = state.player.z + d.z * 2;
      if (state.jumpReady && baseIsWalkable(level, state, nx2, nz2)) {
        out.push({ x: nx2, z: nz2, isJump: true });
      }
      if (baseIsWalkable(level, state, nx1, nz1)) {
        out.push({ x: nx1, z: nz1, isJump: false });
      }
    }
    return out;
  }

  function isInteractiveDestination(level, state, t) {
    if (!t) return false;
    if (t.kind === "goal" && state.carryingCup) return true;
    if (t.kind === "lever") return true;
    if (t.surface === "plate" || t.surface === "opticalKnob" || t.surface === "pedestal" ||
        t.surface === "wire" || t.surface === "bell" || t.surface === "sunPulley" || t.opticalId) return true;
    if (level.miniInteraction && level.miniInteraction.triggerCoord &&
        level.miniInteraction.triggerCoord.x === t.x && level.miniInteraction.triggerCoord.z === t.z) return true;
    return false;
  }

  function resolveMove(level, state, clickedCoord, baseIsWalkable) {
    var dx = clickedCoord.x - state.player.x;
    var dz = clickedCoord.z - state.player.z;
    var dist = Math.abs(dx) + Math.abs(dz);
    // Explicit 2-tile jump tap
    if (state.jumpReady && ((Math.abs(dx) === 2 && dz === 0) || (dx === 0 && Math.abs(dz) === 2))) {
      if (baseIsWalkable(level, state, clickedCoord.x, clickedCoord.z)) {
        return { coord: { x: clickedCoord.x, z: clickedCoord.z }, jumped: true };
      }
      return null;
    }
    if (dist === 1) {
      var walk1 = baseIsWalkable(level, state, clickedCoord.x, clickedCoord.z);
      // Directional swipe/key input: jump 2 tiles when valid unless dist=1 is an interactive button/goal
      if (clickedCoord.fromDirection && state.jumpReady) {
        var t1 = tileAt(level, clickedCoord.x, clickedCoord.z);
        if (walk1 && isInteractiveDestination(level, state, t1)) {
          return { coord: { x: clickedCoord.x, z: clickedCoord.z }, jumped: false };
        }
        var jx = state.player.x + dx * 2;
        var jz = state.player.z + dz * 2;
        if (baseIsWalkable(level, state, jx, jz)) {
          return { coord: { x: jx, z: jz }, jumped: true };
        }
      }
      if (walk1) {
        return { coord: { x: clickedCoord.x, z: clickedCoord.z }, jumped: false };
      }
    }
    return null;
  }

  function applyBell(level, state, bellCoord, radius, events) {
    var r = Math.max(radius || 3, 3);
    var dist = function (e) { return Math.abs(e.x - bellCoord.x) + Math.abs(e.z - bellCoord.z); };
    var nextDogs = (state.dogs || []).map(function (d) {
      if (dist(d) <= r) { events.push({ type: "dogBark", coord: { x: d.x, z: d.z } }); return Object.assign({}, d, { paused: true }); }
      return Object.assign({}, d);
    });
    var nextCows = (state.cows || []).map(function (c) {
      if (dist(c) <= r) { events.push({ type: "cowBell", coord: { x: c.x, z: c.z } }); return Object.assign({}, c, { paused: true }); }
      return Object.assign({}, c);
    });
    var nextMonkeys = (state.monkeys || []).map(function (m) {
      if (dist(m) <= r) { events.push({ type: "monkeyChatter", coord: { x: m.x, z: m.z } }); return Object.assign({}, m, { paused: true }); }
      return Object.assign({}, m);
    });
    return { dogs: nextDogs, cows: nextCows, monkeys: nextMonkeys };
  }

  function advancePatrol(path, curIdx, curDir, steps) {
    if (!path || path.length < 2) return { idx: curIdx, dir: curDir, coord: path && path[0] ? path[0] : { x: 0, z: 0 }, passed: [] };
    var idx = curIdx;
    var dir = curDir;
    var passed = [];
    for (var s = 0; s < steps; s++) {
      var next = idx + dir;
      if (next >= path.length) {
        dir = -1;
        next = Math.max(0, path.length - 2);
      } else if (next < 0) {
        dir = 1;
        next = Math.min(path.length - 1, 1);
      }
      idx = next;
      passed.push(path[idx]);
    }
    return { idx: idx, dir: dir, coord: path[idx], passed: passed };
  }

  function stepEntities(level, state, prevPlayer, player, turns, events, currentHeat) {
    var heat = currentHeat;
    var chased = false;
    var caughtByCycle = false;

    // 1) Cycle Rickshaw (slow 2-turn rhythm: moves when (turns + phaseOffset) % 2 === 0)
    var nextCycles = (state.cycles || []).map(function (cy) {
      var def = (level.cycles || []).find(function (d) { return d.id === cy.id; });
      if (!def || !def.path || def.path.length < 2) return Object.assign({}, cy);
      if ((turns + (cy.phaseOffset || 0)) % 2 !== 0) return Object.assign({}, cy);
      var adv = advancePatrol(def.path, cy.pathIndex, cy.dir, 1);
      var hit = (adv.coord.x === player.x && adv.coord.z === player.z) ||
                (adv.coord.x === prevPlayer.x && adv.coord.z === prevPlayer.z && cy.x === player.x && cy.z === player.z);
      if (hit) caughtByCycle = true;
      events.push({ type: "cycleBell", coord: { x: adv.coord.x, z: adv.coord.z } });
      return Object.assign({}, cy, {
        pathIndex: adv.idx,
        dir: adv.dir,
        x: adv.coord.x,
        z: adv.coord.z,
        facing: facingBetween({ x: cy.x, z: cy.z }, adv.coord)
      });
    });

    // 2) Dogs (move up to 2 tiles per turn along patrol path)
    var nextDogs = (state.dogs || []).map(function (d) {
      var def = (level.dogs || []).find(function (x) { return x.id === d.id; });
      if (d.paused) return Object.assign({}, d, { paused: false });
      if (!def || !def.path || def.path.length < 2) return Object.assign({}, d);
      var adv = advancePatrol(def.path, d.pathIndex, d.dir, 2);
      var hit = false;
      for (var i = 0; i < adv.passed.length; i++) {
        var pc = adv.passed[i];
        if (pc.x === player.x && pc.z === player.z) hit = true;
      }
      if (adv.coord.x === prevPlayer.x && adv.coord.z === prevPlayer.z && d.x === player.x && d.z === player.z) hit = true;
      if (hit) chased = true;
      events.push({ type: "dogBark", coord: { x: adv.coord.x, z: adv.coord.z } });
      return Object.assign({}, d, {
        pathIndex: adv.idx,
        dir: adv.dir,
        x: adv.coord.x,
        z: adv.coord.z,
        facing: facingBetween({ x: d.x, z: d.z }, adv.coord)
      });
    });

    // 3) Cows (gentle 1-tile stroll & blocker; avoids standing directly on player)
    var nextCows = (state.cows || []).map(function (c) {
      var def = (level.cows || []).find(function (x) { return x.id === c.id; });
      if (c.paused) return Object.assign({}, c, { paused: false });
      if (!def || !def.path || def.path.length < 2) return Object.assign({}, c);
      var adv = advancePatrol(def.path, c.pathIndex, c.dir, 1);
      if (adv.coord.x === player.x && adv.coord.z === player.z) return Object.assign({}, c);
      events.push({ type: "cowBell", coord: { x: adv.coord.x, z: adv.coord.z } });
      return Object.assign({}, c, {
        pathIndex: adv.idx,
        dir: adv.dir,
        x: adv.coord.x,
        z: adv.coord.z,
        facing: facingBetween({ x: c.x, z: c.z }, adv.coord)
      });
    });

    // 4) Jumping Monkeys (hop across obstacles; if beside/on player, playfully snatch -1 heat)
    var nextMonkeys = (state.monkeys || []).map(function (m) {
      var def = (level.monkeys || []).find(function (x) { return x.id === m.id; });
      if (m.paused) return Object.assign({}, m, { paused: false });
      if (!def || !def.path || def.path.length < 2) return Object.assign({}, m);
      var adv = advancePatrol(def.path, m.pathIndex, m.dir, 1);
      var d = Math.abs(adv.coord.x - player.x) + Math.abs(adv.coord.z - player.z);
      if (d === 0) {
        heat = Math.max(0, heat - 1);
        events.push({ type: "monkeyChatter", coord: { x: adv.coord.x, z: adv.coord.z } });
      }
      return Object.assign({}, m, {
        pathIndex: adv.idx,
        dir: adv.dir,
        x: adv.coord.x,
        z: adv.coord.z,
        facing: facingBetween({ x: m.x, z: m.z }, adv.coord)
      });
    });

    return {
      dogs: nextDogs,
      cows: nextCows,
      monkeys: nextMonkeys,
      cycles: nextCycles,
      chased: chased,
      caughtByCycle: caughtByCycle,
      heat: heat
    };
  }

  // Brighten actor & prop materials into a sunlit storybook palette (leave floor sandstone untouched)
  function upgradeMats(mats) {
    if (!mats) return mats;
    var set = function (m, color, rough, metal, emissive, emInt) {
      if (!m || !m.color) return;
      m.color.setHex(color);
      if (typeof rough === "number") m.roughness = rough;
      if (typeof metal === "number") m.metalness = metal;
      if (m.emissive) {
        m.emissive.setHex(typeof emissive === "number" ? emissive : 0x000000);
        m.emissiveIntensity = emInt || 0;
      }
    };
    set(mats.autoYellow, POP.autoYellow, 0.42, 0.1, 0x000000, 0);
    set(mats.autoGreen, POP.autoEmerald, 0.48, 0.1, 0x000000, 0);
    set(mats.crimson, POP.chilliRed, 0.52, 0.04, 0x000000, 0);
    set(mats.mintTeal, POP.kaapiTeal, 0.48, 0.08, 0x000000, 0);
    set(mats.marigold, POP.flowerMarigold, 0.56, 0.04, 0x000000, 0);
    set(mats.marigoldDeep, POP.biryaniCopper, 0.54, 0.08, 0x000000, 0);
    set(mats.brass, POP.bellYellow, 0.28, 0.72, 0x000000, 0);
    set(mats.brassDark, 0x4b3f36, 0.52, 0.45, 0x000000, 0);
    set(mats.flamingoPink, 0xff80c0, 0.54, 0.02, 0x000000, 0);
    set(mats.foliage, POP.banyanEmerald, 0.62, 0.02, 0x000000, 0);
    set(mats.foliageLight, POP.banyanLime, 0.6, 0.02, 0x000000, 0);
    return mats;
  }

  function makeMat(T, color, rough, metal, emissive, emInt) {
    return new T.Mat({
      color: color,
      roughness: rough == null ? 0.5 : rough,
      metalness: metal == null ? 0.06 : metal,
      emissive: emissive || 0x000000,
      emissiveIntensity: emInt || 0
    });
  }

  // Optional subtle shimmer ring (used strictly for unused power-ups; omitted on obstacles)
  function addBaseRim(T, group, radius, color, ringColor) {
    if (color != null) {
      var disc = new T.Mesh(new T.Cyl(radius, radius * 1.04, 0.028, 20), makeMat(T, color, 0.78, 0.04));
      disc.position.y = 0.014;
      disc.receiveShadow = true;
      group.add(disc);
    }
    if (ringColor != null) {
      var ring = new T.Mesh(
        new T.Ring(radius * 0.84, radius * 1.02, 24),
        new T.BasicMat({ color: ringColor, transparent: true, opacity: 0.36, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.032;
      ring.userData.baseOpacity = 0.36;
      group.add(ring);
      return ring;
    }
    return null;
  }

  // Stylized 3D surface props for Biryani Shop, Kaapi Stall, Tea Kettle, Banyan Shade
  function buildSurfaceProp(T, surface) {
    var g = new T.Group();
    if (surface === "biryani") {
      var glowRing = addBaseRim(T, g, 0.41, null, POP.biryaniGlow);
      var table = new T.Mesh(new T.Box(0.56, 0.24, 0.46), makeMat(T, POP.biryaniCopper, 0.48, 0.16, 0x5c2e0a, 0.08));
      table.position.y = 0.14; table.castShadow = true; g.add(table);
      var handi = new T.Mesh(new T.Sphere(0.18, 14, 12), makeMat(T, POP.biryaniGold, 0.3, 0.58, 0x6e4f00, 0.1));
      handi.scale.set(1.15, 0.82, 1.15); handi.position.y = 0.34; handi.castShadow = true; g.add(handi);
      var lid = new T.Mesh(new T.Cyl(0.15, 0.17, 0.05, 14), makeMat(T, POP.flowerMarigold, 0.36, 0.42, 0x5c3600, 0.08));
      lid.position.y = 0.47; g.add(lid);
      // Soft floating sunlit marker above Biryani Shop
      var chev = new T.Mesh(new T.Cone(0.085, 0.18, 4), new T.BasicMat({ color: 0xffe875, transparent: true, opacity: 0.88 }));
      chev.position.y = 0.76; g.add(chev);
      g.userData.pulseRing = glowRing;
      g.userData.bobMesh = chev;
      return g;
    }
    if (surface === "kaapiStall") {
      var kRing = addBaseRim(T, g, 0.41, null, POP.kaapiGlow);
      var base = new T.Mesh(new T.Box(0.58, 0.28, 0.42), makeMat(T, POP.kaapiTeal, 0.46, 0.08, 0x0b4a44, 0.08));
      base.position.y = 0.16; base.castShadow = true; g.add(base);
      var roof = new T.Mesh(new T.Box(0.66, 0.08, 0.5), makeMat(T, POP.kaapiCream, 0.58, 0.02));
      roof.position.y = 0.64; roof.castShadow = true; g.add(roof);
      [-0.24, 0.24].forEach(function (px) {
        var post = new T.Mesh(new T.Cyl(0.025, 0.025, 0.46, 6), makeMat(T, POP.leverGold, 0.32, 0.62));
        post.position.set(px, 0.42, -0.15); g.add(post);
      });
      var cup = new T.Mesh(new T.Cyl(0.085, 0.068, 0.15, 12), makeMat(T, POP.bellYellow, 0.28, 0.68, 0x6b5200, 0.08));
      cup.position.y = 0.38; g.add(cup);
      g.userData.pulseRing = kRing;
      g.userData.dimTarget = base;
      return g;
    }
    if (surface === "teaKettle") {
      var tRing = addBaseRim(T, g, 0.37, null, POP.kettleAqua);
      var pad = new T.Mesh(new T.Cyl(0.28, 0.3, 0.06, 16), makeMat(T, POP.kettleAqua, 0.38, 0.12, 0x0e586e, 0.1));
      pad.position.y = 0.04; g.add(pad);
      var body = new T.Mesh(new T.Sphere(0.14, 12, 10), makeMat(T, POP.kettleCopper, 0.34, 0.52, 0x6b320d, 0.08));
      body.scale.set(1.05, 0.88, 1.05); body.position.y = 0.2; body.castShadow = true; g.add(body);
      var spout = new T.Mesh(new T.Cyl(0.02, 0.036, 0.16, 8), makeMat(T, POP.bellYellow, 0.28, 0.65));
      spout.rotation.z = -0.8; spout.position.set(0.14, 0.24, 0); g.add(spout);
      g.userData.pulseRing = tRing;
      g.userData.dimTarget = pad;
      return g;
    }
    if (surface === "banyanShade") {
      var leafPad = new T.Mesh(new T.Cyl(0.41, 0.43, 0.03, 18), makeMat(T, POP.banyanEmerald, 0.64, 0.02));
      leafPad.position.y = 0.022; leafPad.receiveShadow = true; g.add(leafPad);
      var trunk = new T.Mesh(new T.Cyl(0.055, 0.085, 0.62, 8), makeMat(T, POP.banyanTrunk, 0.8, 0.02));
      trunk.position.set(-0.28, 0.32, -0.26); trunk.castShadow = true; g.add(trunk);
      var crown = new T.Mesh(new T.Sphere(0.28, 12, 10), makeMat(T, POP.banyanLime, 0.6, 0.02));
      crown.scale.set(1.3, 0.56, 1.25); crown.position.set(-0.18, 0.66, -0.18); crown.castShadow = true; g.add(crown);
      return g;
    }
    return g;
  }

  function buildFlowerCart(T) {
    var g = new T.Group();
    var body = new T.Mesh(new T.Box(0.66, 0.3, 0.5), makeMat(T, POP.cartTeal, 0.46, 0.08));
    body.position.y = 0.28; body.castShadow = true; g.add(body);
    [-0.26, 0.26].forEach(function (wx) {
      var wheel = new T.Mesh(new T.Torus(0.11, 0.03, 6, 12), makeMat(T, POP.charcoal, 0.78, 0.14));
      wheel.position.set(wx, 0.12, 0.22); g.add(wheel);
    });
    // Bright sunlit marigold, lemon & jasmine mound (no base ring or glow)
    var colors = [POP.flowerMarigold, POP.flowerJasmine, POP.flowerMarigold, 0xffe047, POP.flowerJasmine];
    for (var i = 0; i < 5; i++) {
      var puff = new T.Mesh(new T.Sphere(0.14, 10, 8), makeMat(T, colors[i], 0.58, 0));
      puff.position.set((i - 2) * 0.11, 0.47 + (i % 2) * 0.05, ((i * 7) % 3 - 1) * 0.08);
      puff.castShadow = true;
      g.add(puff);
    }
    return g;
  }

  function buildDogRig(T) {
    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);
    var torso = new T.Mesh(new T.Box(0.24, 0.2, 0.42), makeMat(T, POP.dogCoat, 0.56, 0.02));
    torso.position.y = 0.24; torso.castShadow = true; bodyG.add(torso);
    var harness = new T.Mesh(new T.Box(0.27, 0.22, 0.16), makeMat(T, POP.dogCrimson, 0.44, 0.06));
    harness.position.set(0, 0.25, 0.05); bodyG.add(harness);
    var head = new T.Mesh(new T.Box(0.2, 0.18, 0.22), makeMat(T, POP.dogCoat, 0.54, 0.02));
    head.position.set(0, 0.36, 0.24); head.castShadow = true; bodyG.add(head);
    [-0.07, 0.07].forEach(function (ex) {
      var ear = new T.Mesh(new T.Cone(0.045, 0.11, 4), makeMat(T, POP.dogCrimson, 0.5, 0.04));
      ear.position.set(ex, 0.48, 0.2); bodyG.add(ear);
    });
    var tail = new T.Mesh(new T.Box(0.05, 0.16, 0.05), makeMat(T, POP.dogCoral, 0.5, 0.02));
    tail.position.set(0, 0.36, -0.24); tail.rotation.x = -0.5; bodyG.add(tail);
    return { root: root, body: bodyG, tail: tail };
  }

  function buildCowRig(T) {
    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);
    var torso = new T.Mesh(new T.Box(0.36, 0.3, 0.54), makeMat(T, POP.cowIvory, 0.52, 0.02));
    torso.position.y = 0.34; torso.castShadow = true; bodyG.add(torso);
    var spot = new T.Mesh(new T.Box(0.38, 0.14, 0.18), makeMat(T, POP.cowSpots, 0.66, 0.02));
    spot.position.set(0, 0.39, -0.05); bodyG.add(spot);
    var head = new T.Mesh(new T.Box(0.24, 0.24, 0.24), makeMat(T, POP.cowIvory, 0.5, 0.02));
    head.position.set(0, 0.44, 0.3); head.castShadow = true; bodyG.add(head);
    var tikka = new T.Mesh(new T.Sphere(0.042, 8, 8), makeMat(T, POP.cowTikka, 0.42, 0.04));
    tikka.position.set(0, 0.52, 0.42); bodyG.add(tikka);
    var bell = new T.Mesh(new T.Sphere(0.055, 8, 8), makeMat(T, POP.bellYellow, 0.28, 0.72));
    bell.position.set(0, 0.28, 0.28); bodyG.add(bell);
    [-0.12, 0.12].forEach(function (hx) {
      var horn = new T.Mesh(new T.Cone(0.032, 0.13, 6), makeMat(T, POP.flowerMarigold, 0.4, 0.14));
      horn.position.set(hx, 0.6, 0.26); bodyG.add(horn);
    });
    return { root: root, body: bodyG };
  }

  function buildMonkeyRig(T) {
    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);
    var torso = new T.Mesh(new T.Sphere(0.16, 12, 10), makeMat(T, POP.monkeyBrown, 0.58, 0.02));
    torso.position.y = 0.26; torso.castShadow = true; bodyG.add(torso);
    var vest = new T.Mesh(new T.Cyl(0.15, 0.16, 0.15, 10), makeMat(T, POP.monkeyVest, 0.44, 0.06));
    vest.position.y = 0.26; bodyG.add(vest);
    var head = new T.Mesh(new T.Sphere(0.13, 12, 10), makeMat(T, POP.monkeyBrown, 0.56, 0.02));
    head.position.set(0, 0.46, 0.04); head.castShadow = true; bodyG.add(head);
    var face = new T.Mesh(new T.Sphere(0.09, 10, 8), makeMat(T, 0xffdcc0, 0.62, 0.02));
    face.position.set(0, 0.45, 0.11); bodyG.add(face);
    var tail = new T.Mesh(new T.Torus(0.12, 0.025, 6, 12, Math.PI * 1.4), makeMat(T, POP.monkeyVest, 0.48, 0.06));
    tail.rotation.y = Math.PI / 2; tail.position.set(0, 0.34, -0.2); bodyG.add(tail);
    return { root: root, body: bodyG };
  }

  function buildCycleRig(T) {
    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);
    var canopy = new T.Mesh(new T.Box(0.48, 0.34, 0.52), makeMat(T, POP.cycleTurquoise, 0.42, 0.12));
    canopy.position.set(0, 0.44, -0.06); canopy.castShadow = true; bodyG.add(canopy);
    var stripe = new T.Mesh(new T.Box(0.5, 0.07, 0.54), makeMat(T, 0xffffff, 0.48, 0.06));
    stripe.position.set(0, 0.62, -0.06); bodyG.add(stripe);
    var front = new T.Mesh(new T.Cyl(0.04, 0.04, 0.42, 8), makeMat(T, POP.cycleBlue, 0.42, 0.22));
    front.position.set(0, 0.28, 0.3); bodyG.add(front);
    var bell = new T.Mesh(new T.Sphere(0.06, 8, 8), makeMat(T, POP.bellYellow, 0.28, 0.72));
    bell.position.set(0, 0.5, 0.32); bodyG.add(bell);
    [-0.22, 0.22].forEach(function (wx) {
      var w = new T.Mesh(new T.Torus(0.14, 0.03, 6, 14), makeMat(T, POP.charcoal, 0.78, 0.18));
      w.rotation.y = Math.PI / 2; w.position.set(wx, 0.15, -0.08); bodyG.add(w);
    });
    return { root: root, body: bodyG };
  }

  // Synthesized offline Web Audio SFX using the host AudioContext when unmuted
  function playSfx(audio, type) {
    if (!audio || audio.muted || !audio.ctx) return false;
    var ctx = audio.ctx;
    var out = audio.masterGain || ctx.destination;
    var t = ctx.currentTime;
    var tone = function (f0, f1, dur, shape, gainVal, offset) {
      try {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = shape || "sine";
        o.frequency.setValueAtTime(f0, t + (offset || 0));
        if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + (offset || 0) + dur);
        g.gain.setValueAtTime(0.001, t + (offset || 0));
        g.gain.linearRampToValueAtTime(gainVal, t + (offset || 0) + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + (offset || 0) + dur);
        o.connect(g); g.connect(out);
        o.start(t + (offset || 0)); o.stop(t + (offset || 0) + dur + 0.02);
      } catch (e) {}
    };
    if (type === "dogBark") {
      tone(340, 210, 0.08, "sawtooth", 0.09, 0);
      tone(390, 240, 0.09, "sawtooth", 0.09, 0.1);
      return true;
    }
    if (type === "cowBell") {
      tone(440, 420, 0.24, "triangle", 0.09, 0);
      tone(660, 650, 0.16, "sine", 0.05, 0.01);
      return true;
    }
    if (type === "biryaniJump") {
      tone(320, 640, 0.16, "triangle", 0.12, 0);
      tone(520, 920, 0.14, "sine", 0.1, 0.06);
      return true;
    }
    if (type === "biryaniReady") {
      tone(523, 523, 0.12, "triangle", 0.1, 0);
      tone(659, 659, 0.14, "triangle", 0.1, 0.07);
      tone(784, 784, 0.22, "sine", 0.11, 0.14);
      return true;
    }
    if (type === "kaapiRefill") {
      tone(392, 587, 0.18, "sine", 0.11, 0);
      tone(587, 880, 0.22, "triangle", 0.1, 0.1);
      return true;
    }
    if (type === "kettleWhistle") {
      tone(980, 1280, 0.22, "sine", 0.08, 0);
      return true;
    }
    if (type === "banyanShade") {
      tone(330, 392, 0.18, "sine", 0.06, 0);
      return true;
    }
    if (type === "cycleBell") {
      tone(1480, 1480, 0.08, "sine", 0.08, 0);
      tone(1760, 1760, 0.11, "sine", 0.07, 0.08);
      return true;
    }
    if (type === "monkeyChatter") {
      tone(720, 960, 0.07, "square", 0.05, 0);
      tone(860, 640, 0.08, "square", 0.05, 0.08);
      return true;
    }
    return false;
  }

  function getPowerUpInfo(level, state) {
    if (!level || !state || state.status !== "playing") return null;
    var evs = state.lastEvents || [];
    if (evs.length === 0) return null;
    var hasEv = function (t) {
      for (var i = 0; i < evs.length; i++) if (evs[i] && evs[i].type === t) return true;
      return false;
    };
    if (hasEv("biryaniReady")) {
      return {
        id: "biryani",
        tag: "Power-Up",
        title: "Biryani Shop · Jump ×2",
        desc: "Next move leaps 2 tiles over obstacles and gaps.",
        accent: "#ffd147"
      };
    }
    if (hasEv("kaapiRefill")) {
      return {
        id: "kaapiStall",
        tag: "Power-Up",
        title: "Filter Kaapi Stall · Full Heat",
        desc: "Refilled your brass cup back to full warmth.",
        accent: "#47d6c6"
      };
    }
    if (hasEv("kettleWhistle")) {
      return {
        id: "teaKettle",
        tag: "Power-Up",
        title: "Tea Kettle Pad · +1 Heat",
        desc: "Steaming brass pad restored +1 move of warmth.",
        accent: "#6de6ff"
      };
    }
    if (hasEv("banyanShade")) {
      return {
        id: "banyanShade",
        tag: "Power-Up",
        title: "Banyan Shade · No Heat Drain",
        desc: "No warmth lost here and chilli gusts are blocked.",
        accent: "#70e38c"
      };
    }
    if (hasEv("hop") || hasEv("biryaniJump") || hasEv("slide")) {
      var tile = state.player ? tileAt(level, state.player.x, state.player.z) : null;
      if (!tile || !tile.surface) return null;
      if (tile.surface === "biryani") {
        return {
          id: "biryani",
          tag: "Power-Up",
          title: "Biryani Shop · Jump ×2",
          desc: "Next move leaps 2 tiles over obstacles and gaps.",
          accent: "#ffd147"
        };
      }
      if (tile.surface === "kaapiStall") {
        return {
          id: "kaapiStall-used",
          tag: "Used",
          title: "Filter Kaapi Stall",
          desc: "Already used — refills cup to full heat once.",
          accent: "#47d6c6",
          dim: true
        };
      }
      if (tile.surface === "teaKettle") {
        return {
          id: "teaKettle-used",
          tag: "Used",
          title: "Tea Kettle Pad",
          desc: "Already used — restores +1 heat once.",
          accent: "#6de6ff",
          dim: true
        };
      }
    }
    return null;
  }

  window.__kaapiStreet = {
    POP: POP,
    enhanceLevels: enhanceLevels,
    initState: initState,
    snapshotState: snapshotState,
    restoreFields: restoreFields,
    isBlocked: isBlocked,
    isGazeBlocked: isGazeBlocked,
    getValidTargets: getValidTargets,
    resolveMove: resolveMove,
    applyBell: applyBell,
    stepEntities: stepEntities,
    upgradeMats: upgradeMats,
    addBaseRim: addBaseRim,
    buildSurfaceProp: buildSurfaceProp,
    buildFlowerCart: buildFlowerCart,
    buildDogRig: buildDogRig,
    buildCowRig: buildCowRig,
    buildMonkeyRig: buildMonkeyRig,
    buildCycleRig: buildCycleRig,
    playSfx: playSfx,
    getPowerUpInfo: getPowerUpInfo
  };
})();
