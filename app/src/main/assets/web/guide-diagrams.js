/* Minimal offline catalog (window.__kaapiGuideData) for the native React About Level dialog.
 * Shows ONLY newly introduced mechanics for the current chapter — never repeats known info.
 */
(function () {
  "use strict";

  var ITEMS = [
    { id: "auto", group: "obstacles", introChapter: 1, title: "Auto-Rickshaw", badge: "Avoid", tip: "Moves every turn along dark tracks." },
    { id: "aunty", group: "obstacles", introChapter: 1, title: "Watchful Aunty", badge: "−2 moves", tip: "Stay out of her amber gaze." },
    { id: "lever", group: "tools", introChapter: 1, title: "Kaapi Lever", badge: "Step on", tip: "Raises the missing bridge tile." },

    { id: "pedestal", group: "tools", introChapter: 2, title: "Stone Pedestal", badge: "Set / Pick", tip: "Leave the cup here temporarily." },
    { id: "fragile", group: "terrain", introChapter: 2, title: "Fragile Planks", badge: "Empty only", tip: "Snaps under the full cup." },

    { id: "wire", group: "tools", introChapter: 3, title: "Brass Wire", badge: "Send Cup", tip: "Glides the cup across the gap." },

    { id: "lid", group: "tools", introChapter: 4, title: "Tin Lid Stove", badge: "Swipe left", tip: "Shields kaapi from wind gusts." },
    { id: "sun", group: "tools", introChapter: 4, title: "Sun Pulley", badge: "Step on", tip: "Shifts shade and dries puddles." },
    { id: "chilli", group: "obstacles", introChapter: 4, title: "Chilli Gusts", badge: "−1 extra", tip: "Hits open tiles every other turn." },

    { id: "bell", group: "tools", introChapter: 5, title: "Brass Bell", badge: "3 tiles", tip: "Moves bulls, egrets, and flamingos." },
    { id: "bull", group: "obstacles", introChapter: 5, title: "Ongole Bull", badge: "Ring bell", tip: "Lured aside by the Brass Bell." },
    { id: "echo", group: "obstacles", introChapter: 5, title: "3-Turn Echo", badge: "Replays", tip: "Ghost trails 3 moves behind you." },
    { id: "plate", group: "tools", introChapter: 5, title: "Brass Plate", badge: "Hold down", tip: "Keeps bridges raised when pressed." },

    { id: "bird", group: "obstacles", introChapter: 6, title: "Egrets", badge: "Ring bell", tip: "Scatter when the bell rings." },
    { id: "puddle", group: "terrain", introChapter: 6, title: "Wet Puddles", badge: "Slides +1", tip: "Dry with Sun Pulley or Valve." },

    { id: "valve", group: "tools", introChapter: 7, title: "Sluice Valve", badge: "Turn wheel", tip: "Drains all lagoon puddles." },
    { id: "flamingo", group: "obstacles", introChapter: 7, title: "Flamingos", badge: "Ring bell", tip: "Clear causeway on bell ripple." },

    { id: "optical", group: "tools", introChapter: 8, title: "Optical Knob", badge: "Align", tip: "Rotates the floating bridge into place." },

    { id: "commuter", group: "obstacles", introChapter: 9, title: "Commuter Surge", badge: "Turn 3", tip: "Wait on side tiles every 3rd turn." },

    { id: "pour", group: "tools", introChapter: 10, title: "Final Pour", badge: "Drag up", tip: "Release inside the marked froth band." },

    { id: "biryani", group: "tools", introChapter: 1, title: "Biryani Shop", badge: "Jump ×2", tip: "Next move leaps 2 tiles over obstacles." },
    { id: "teaKettle", group: "tools", introChapter: 1, title: "Tea Kettle Pad", badge: "+1 heat", tip: "Steaming brass pad restores +1 heat once." },
    { id: "cow", group: "obstacles", introChapter: 2, title: "Temple Cow", badge: "1 tile", tip: "Strolls 1 tile and blocks its spot." },
    { id: "banyanShade", group: "tools", introChapter: 2, title: "Banyan Shade", badge: "No drain", tip: "Prevents heat loss and shields gusts." },
    { id: "flowerCart", group: "tools", introChapter: 3, title: "Flower Cart", badge: "Blocks gaze", tip: "Shields you from Aunty's amber gaze." },
    { id: "dog", group: "obstacles", introChapter: 4, title: "Street Dog", badge: "2 tiles", tip: "Bounds 2 tiles per turn. Ring bell or leap!" },
    { id: "kaapiStall", group: "tools", introChapter: 5, title: "Filter Kaapi Stall", badge: "Full heat", tip: "Refills your cup back to full warmth once." },
    { id: "cycle", group: "obstacles", introChapter: 6, title: "Cycle Rickshaw", badge: "Turn 2", tip: "Rolls slowly on a 2-turn rhythm." },
    { id: "monkey", group: "obstacles", introChapter: 7, title: "Jumping Monkey", badge: "−1 heat", tip: "Hops over obstacles; steals a sip on hit." }
  ];

  var BY_ID = {};
  for (var i = 0; i < ITEMS.length; i++) BY_ID[ITEMS[i].id] = ITEMS[i];

  function detectLevelItems(level) {
    if (!level) return [];
    var ch = Number(level.chapterNumber) || 0;
    var present = {};
    var add = function (id) { if (BY_ID[id]) present[id] = true; };

    if (level.autos && level.autos.length > 0) add("auto");
    if (level.aunties && level.aunties.length > 0) add("aunty");
    if (level.levers && level.levers.length > 0) add("lever");
    if (level.echoEnabled) add("echo");
    if (level.sunCycleEnabled) add("sun");
    if (level.weatherChilliCycle) add("chilli");
    if (level.miniInteraction && level.miniInteraction.kind) add(level.miniInteraction.kind);

    if (level.creatures && level.creatures.length > 0) {
      for (var c = 0; c < level.creatures.length; c++) {
        var cr = level.creatures[c];
        add(cr && cr.kind ? cr.kind : "bull");
      }
    }
    if (level.dogs && level.dogs.length > 0) add("dog");
    if (level.cows && level.cows.length > 0) add("cow");
    if (level.monkeys && level.monkeys.length > 0) add("monkey");
    if (level.cycles && level.cycles.length > 0) add("cycle");
    if (level.flowerCarts && level.flowerCarts.length > 0) add("flowerCart");
    if (level.bridges && level.bridges.length > 0) {
      for (var b = 0; b < level.bridges.length; b++) {
        var br = level.bridges[b];
        if (br && br.heldByPlateId) add("plate");
        if (br && br.opticalId) add("optical");
        if (br && br.leverId) add("lever");
      }
    }
    if (level.tiles && level.tiles.length > 0) {
      for (var t = 0; t < level.tiles.length; t++) {
        var tile = level.tiles[t];
        if (!tile || !tile.surface) continue;
        switch (tile.surface) {
          case "pedestal": add("pedestal"); break;
          case "fragile": add("fragile"); break;
          case "wire": add("wire"); break;
          case "bell": add("bell"); break;
          case "sunPulley": add("sun"); break;
          case "opticalKnob": add("optical"); break;
          case "puddle": add("puddle"); break;
          case "chilli": add("chilli"); break;
          case "plate": add("plate"); break;
          case "commuter": add("commuter"); break;
          case "biryani": add("biryani"); break;
          case "teaKettle": add("teaKettle"); break;
          case "banyanShade": add("banyanShade"); break;
          case "kaapiStall": add("kaapiStall"); break;
        }
      }
    }

    var out = [];
    for (var k = 0; k < ITEMS.length; k++) {
      var it = ITEMS[k];
      if (!present[it.id]) continue;
      // Show ONLY mechanics introduced in this chapter (hide already-known ones from earlier chapters).
      if (ch > 0 && it.introChapter !== ch) continue;
      out.push(it);
    }
    return out;
  }

  window.__kaapiGuideData = {
    items: ITEMS,
    byId: BY_ID,
    detectLevelItems: detectLevelItems
  };
})();
