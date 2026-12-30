/* Full-screen Animated Chapter Story Sequence for The Kaapi Story (Chapters II–X).
 * Matches the intro StorySequence experience with 3 cross-fading watercolor scenes:
 *   Scene 1 — Behind You: What she just accomplished in the previous city
 *   Scene 2 — Her Spark: How excited she feels carrying the warm kaapi
 *   Scene 3 — Up Ahead: Animated route progress & preview of the next city
 *
 * Preserves window.__kaapiChapterStory contract:
 *   { STORIES, shouldShow, show, close, clearSeen }
 */
(function () {
  "use strict";

  var STORAGE_KEY = "kaapi_seen_chapter_stories_v1";
  var TOTAL_KM = 630;

  var SCENE_IMAGES = [
    "./assets/chapter_scene_journey.jpg",
    "./assets/chapter_scene_excited.jpg",
    "./assets/chapter_scene_horizon.jpg"
  ];

  var STORIES = {
    2: {
      roman: "II",
      city: "Suryapet",
      title: "Highway Luggage",
      prevCity: "Hyderabad",
      prevKm: 0,
      km: 135,
      s1Head: "Charminar fades behind the dawn.",
      s1Text: "You dodged early autos, slipped past Watchful Aunty, and leaped forward on hot Biryani boosts.",
      s2Quote: "“One city down and the kaapi is still piping hot!”",
      s2Text: "Her heart is racing—every golden mile brings her closer to his smile.",
      s3Head: "Suryapet · Highway Luggage",
      s3Text: "Creaking planks, gentle temple cows, and cool banyan shade await at the roadside dhaba.",
      cta: "Enter Suryapet"
    },
    3: {
      roman: "III",
      city: "Vijayawada",
      title: "Krishna Ferry",
      prevCity: "Suryapet",
      prevKm: 135,
      km: 215,
      s1Head: "Suryapet’s highway is conquered.",
      s1Text: "You rested the brass flask over weak planks and strolled calmly around wandering temple cows.",
      s2Quote: "“Look at that river sparkling in the morning sun!”",
      s2Text: "Gliding a tumbler across taut brass wires feels pure magic—she can’t wait to tell him.",
      s3Head: "Vijayawada · Krishna Ferry",
      s3Text: "Zip your hot brew over rushing canals and duck behind bright marigold flower carts.",
      cta: "Enter Vijayawada"
    },
    4: {
      roman: "IV",
      city: "Guntur",
      title: "Chilli Courtyard",
      prevCity: "Vijayawada",
      prevKm: 215,
      km: 255,
      s1Head: "The Krishna ferry yard is behind you.",
      s1Text: "You sailed across brass wires and vanished behind fragrant marigold carts unscathed.",
      s2Quote: "“Nothing can cool my grin—not even chilli wind!”",
      s2Text: "Almost halfway to the coast, her cheeks glow brighter than the terracotta tiles.",
      s3Head: "Guntur · Chilli Courtyard",
      s3Text: "Snap the tin lid shut against spice gusts and outsmart darting two-tile street dogs.",
      cta: "Enter Guntur"
    },
    5: {
      roman: "V",
      city: "Ongole",
      title: "Ongole Crossing",
      prevCity: "Guntur",
      prevKm: 255,
      km: 360,
      s1Head: "Guntur’s spice winds have settled.",
      s1Text: "You shielded the lid, turned sun pulleys for shade, and sidestepped bounding street dogs.",
      s2Quote: "“Over halfway there—we’re really doing this!”",
      s2Text: "Every bright brass bell chime makes her footsteps bounce a little higher.",
      s3Head: "Ongole · Ongole Crossing",
      s3Text: "Ring brass bells to guide bulls aside, pair up with your echo ghost, and refill at Filter Kaapi stalls.",
      cta: "Enter Ongole"
    },
    6: {
      roman: "VI",
      city: "Nellore",
      title: "Paddy Bunds",
      prevCity: "Ongole",
      prevKm: 360,
      km: 480,
      s1Head: "Ongole’s pasture gates swing shut.",
      s1Text: "You guided bulls with brass chimes, moved in sync with your echo, and refilled every drop of heat.",
      s2Quote: "“I can almost smell the sea breeze ahead!”",
      s2Text: "With the coast drawing near, she grins wider with every gleaming paddy bund.",
      s3Head: "Nellore · Paddy Bunds",
      s3Text: "Scatter flocks of white egrets, glide over wet puddles, and time turquoise cycle rickshaws.",
      cta: "Enter Nellore"
    },
    7: {
      roman: "VII",
      city: "Pulicat",
      title: "Lagoon Causeway",
      prevCity: "Nellore",
      prevKm: 480,
      km: 545,
      s1Head: "Nellore’s paddies shimmer behind you.",
      s1Text: "You lifted egrets skyward, dried slick paths, and cruised effortlessly past jingling rickshaws.",
      s2Quote: "“Flamingos, salt wind, and under 100 km left!”",
      s2Text: "Her heart flutters twice as fast as the bright pink wings overhead.",
      s3Head: "Pulicat · Lagoon Causeway",
      s3Text: "Turn brass sluice valves to drain the tide, clear pink flamingos, and outfox jumping monkeys.",
      cta: "Enter Pulicat"
    },
    8: {
      roman: "VIII",
      city: "Tada",
      title: "Border Rooftops",
      prevCity: "Pulicat",
      prevKm: 545,
      km: 575,
      s1Head: "Pulicat’s rosy lagoon glows behind.",
      s1Text: "You tamed the salt tide, politely cleared the bridge, and kept the kaapi safe from cheeky monkeys.",
      s2Quote: "“Only two stops left—I see Chennai’s glow!”",
      s2Text: "Up on the breezy rooftops, excitement spills out of her like golden dawn light.",
      s3Head: "Tada · Border Rooftops",
      s3Text: "Spin optical knobs to snap floating bridges together high above crooked border streets.",
      cta: "Enter Tada"
    },
    9: {
      roman: "IX",
      city: "Ennore",
      title: "Ennore Overpass",
      prevCity: "Tada",
      prevKm: 575,
      km: 608,
      s1Head: "Tada’s floating spans click cleanly.",
      s1Text: "You turned impossible rooftop gaps into one clear golden bridge toward the coast.",
      s2Quote: "“Hold on a little longer, warm kaapi!”",
      s2Text: "One final stretch separates her from handing him the sweetest surprise ever.",
      s3Head: "Ennore · Ennore Overpass",
      s3Text: "Evening commuter surges, spinning wires, and Biryani leaps await on Chennai’s doorstep.",
      cta: "Enter Ennore"
    },
    10: {
      roman: "X",
      city: "Chennai",
      title: "Sunset Stairs",
      prevCity: "Ennore",
      prevKm: 608,
      km: 630,
      s1Head: "630 kilometers conquered.",
      s1Text: "You crossed every wire, bridge, cow, dog, monkey, and evening surge from Hyderabad to the sea.",
      s2Quote: "“We made it!! He’s going to smile so big!”",
      s2Text: "Beaming from ear to ear, she cradles the steaming brass cup wrapped in teal cloth.",
      s3Head: "Chennai · Sunset Stairs",
      s3Text: "One final climb up the golden stairs straight to his waiting hands.",
      cta: "Begin the Finale"
    }
  };

  function readSeen() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function markSeen(chapterNum) {
    try {
      var seen = readSeen();
      seen[String(chapterNum)] = true;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
    } catch (e) {}
  }

  function clearSeen() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function shouldShow(chapterNum) {
    if (!STORIES[chapterNum]) return false;
    var seen = readSeen();
    return !seen[String(chapterNum)];
  }

  function preloadImages() {
    for (var i = 0; i < SCENE_IMAGES.length; i++) {
      var img = new Image();
      img.src = SCENE_IMAGES[i];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var activeRoot = null;
  var keyHandler = null;
  var exitTimer = null;

  function close() {
    if (exitTimer) {
      window.clearTimeout(exitTimer);
      exitTimer = null;
    }
    if (keyHandler) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
    if (activeRoot && activeRoot.parentNode) {
      activeRoot.parentNode.removeChild(activeRoot);
    }
    activeRoot = null;
  }

  function steamSvg() {
    return (
      '<svg viewBox="0 0 80 110" width="100%" height="100%" aria-hidden="true">' +
        '<path d="M24 96 C16 74 34 56 26 30" fill="none" stroke="#fff4db" stroke-width="2.4" stroke-linecap="round" class="kcs-steam-wisp" />' +
        '<path d="M44 96 C34 72 54 52 44 22" fill="none" stroke="#f7d894" stroke-width="2.6" stroke-linecap="round" class="kcs-steam-wisp kcs-steam-wisp-d1" />' +
        '<path d="M60 94 C54 76 66 60 58 38" fill="none" stroke="#fff4db" stroke-width="2" stroke-linecap="round" class="kcs-steam-wisp kcs-steam-wisp-d2" />' +
      '</svg>'
    );
  }

  function show(chapterNum, onDismiss, force) {
    var data = STORIES[chapterNum];
    if (!data) return false;
    if (!force && !shouldShow(chapterNum)) return false;

    markSeen(chapterNum);
    close();
    preloadImages();

    var sceneIndex = 0;
    var dismissed = false;

    var root = document.createElement("section");
    root.className = "kcs-root";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Chapter " + data.roman + " Story: " + data.city);

    var scenesMeta = [
      {
        src: SCENE_IMAGES[0],
        alt: "Smiling girl carrying steaming brass filter kaapi past a garlanded temple cow, flower cart, and playful street dog",
        cls: "kcs-scene-1"
      },
      {
        src: SCENE_IMAGES[1],
        alt: "Close-up of the beaming girl cradling her steaming brass kaapi under a South Indian arch lit with golden bokeh",
        cls: "kcs-scene-2"
      },
      {
        src: SCENE_IMAGES[2],
        alt: "Girl looking over a coastal South Indian terrace at sunrise as white egrets and pink flamingos fly above the lagoon",
        cls: "kcs-scene-3"
      }
    ];

    var layersHtml = "";
    for (var i = 0; i < scenesMeta.length; i++) {
      layersHtml +=
        '<div class="kcs-scene-layer ' + scenesMeta[i].cls + (i === 0 ? " kcs-active" : "") + '" data-scene="' + i + '" aria-hidden="' + (i === 0 ? "false" : "true") + '">' +
          '<img class="kcs-scene-img" src="' + scenesMeta[i].src + '" alt="' + escapeHtml(scenesMeta[i].alt) + '" draggable="false" />' +
        '</div>';
    }

    var fxHtml =
      /* Scene 1 FX: steam + floating street dust motes */
      '<div class="kcs-fx kcs-fx-active" data-fx="0" aria-hidden="true">' +
        '<div class="kcs-steam-box kcs-steam-box--s1">' + steamSvg() + '</div>' +
        '<span class="kcs-mote" style="left:16%;top:22%;width:5px;height:5px;animation-delay:0.2s"></span>' +
        '<span class="kcs-mote" style="left:78%;top:26%;width:6px;height:6px;animation-delay:1.1s"></span>' +
        '<span class="kcs-diamond-mote" style="left:66%;top:18%;animation-delay:0.6s"></span>' +
        '<span class="kcs-mote" style="left:36%;top:16%;width:4px;height:4px;animation-delay:1.8s"></span>' +
      '</div>' +
      /* Scene 2 FX: rising tumbler steam + pulsing golden warmth rings + floating diamonds */
      '<div class="kcs-fx" data-fx="1" aria-hidden="true">' +
        '<div class="kcs-glow-ring"></div>' +
        '<div class="kcs-glow-ring kcs-glow-ring-d1"></div>' +
        '<div class="kcs-steam-box kcs-steam-box--s2">' + steamSvg() + '</div>' +
        '<span class="kcs-diamond-mote" style="left:18%;top:22%;animation-delay:0s"></span>' +
        '<span class="kcs-diamond-mote" style="left:78%;top:24%;animation-delay:0.9s"></span>' +
        '<span class="kcs-mote" style="left:28%;top:16%;width:6px;height:6px;animation-delay:0.4s"></span>' +
        '<span class="kcs-mote" style="left:68%;top:32%;width:5px;height:5px;animation-delay:1.4s"></span>' +
      '</div>' +
      /* Scene 3 FX: terrace steam + shimmering sunrise motes */
      '<div class="kcs-fx" data-fx="2" aria-hidden="true">' +
        '<div class="kcs-steam-box kcs-steam-box--s3">' + steamSvg() + '</div>' +
        '<span class="kcs-diamond-mote" style="left:22%;top:20%;animation-delay:0.3s"></span>' +
        '<span class="kcs-mote" style="left:58%;top:26%;width:5px;height:5px;animation-delay:0.8s"></span>' +
        '<span class="kcs-mote" style="left:82%;top:30%;width:6px;height:6px;animation-delay:1.6s"></span>' +
        '<span class="kcs-diamond-mote" style="left:42%;top:15%;animation-delay:1.2s"></span>' +
      '</div>';

    var dotsHtml = "";
    for (var d = 0; d < 3; d++) {
      dotsHtml +=
        '<button type="button" class="kcs-dot-btn" data-jump="' + d + '" aria-label="Scene ' + (d + 1) + ' of 3">' +
          '<span class="kcs-dot' + (d === 0 ? " kcs-dot-active" : "") + '"></span>' +
        '</button>';
    }

    root.innerHTML =
      layersHtml +
      '<div class="kcs-scrim-top" aria-hidden="true"></div>' +
      '<div class="kcs-scrim-bottom" aria-hidden="true"></div>' +
      fxHtml +
      '<div class="kcs-tap-stage" aria-hidden="true"></div>' +
      '<header class="kcs-header">' +
        '<span class="kcs-header-label">Chapter ' + escapeHtml(data.roman) + ' &bull; ' + escapeHtml(data.city) + '</span>' +
        '<div class="kcs-dots" aria-label="Story progress">' + dotsHtml + '</div>' +
        '<button type="button" class="kcs-skip-btn" aria-label="Close chapter story">Skip</button>' +
      '</header>' +
      '<footer class="kcs-footer"></footer>';

    /* Fallback if any image fails to decode */
    var imgs = root.querySelectorAll(".kcs-scene-img");
    for (var m = 0; m < imgs.length; m++) {
      (function (imgEl) {
        imgEl.addEventListener("error", function () {
          var parent = imgEl.parentNode;
          if (!parent) return;
          var fb = document.createElement("div");
          fb.className = "kcs-scene-fallback";
          parent.replaceChild(fb, imgEl);
        });
      })(imgs[m]);
    }

    var footer = root.querySelector(".kcs-footer");
    var skipBtn = root.querySelector(".kcs-skip-btn");
    var tapStage = root.querySelector(".kcs-tap-stage");
    var dotButtons = root.querySelectorAll(".kcs-dot-btn");
    var sceneLayers = root.querySelectorAll(".kcs-scene-layer");
    var fxLayers = root.querySelectorAll(".kcs-fx");

    function finish() {
      if (dismissed) return;
      dismissed = true;
      root.classList.remove("kcs-visible");
      root.classList.add("kcs-exiting");
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
      exitTimer = window.setTimeout(function () {
        close();
        if (typeof onDismiss === "function") onDismiss();
      }, 360);
    }

    function renderFooter() {
      var prevPct = Math.round((data.prevKm / TOTAL_KM) * 100);
      var nextPct = Math.min(100, Math.round((data.km / TOTAL_KM) * 100));
      var xStart = 18 + Math.round((prevPct / 100) * 184);
      var xEnd = 18 + Math.round((nextPct / 100) * 184);

      var ornamentHtml = "";
      var captionHtml = "";
      var ctaLabel = "";
      var ctaFinalCls = "";

      if (sceneIndex === 0) {
        ornamentHtml =
          '<div class="kcs-ornament" aria-hidden="true">' +
            '<svg viewBox="0 0 220 18" width="180" height="16">' +
              '<line x1="14" y1="9" x2="206" y2="9" stroke="rgba(255,240,212,0.22)" stroke-width="1" />' +
              '<polygon points="44,5 48,9 44,13 40,9" fill="#46e8d5"><animate attributeName="opacity" values="0.35;1;0.35" dur="1.8s" repeatCount="indefinite"/></polygon>' +
              '<polygon points="110,5 114,9 110,13 106,9" fill="#f5d08a"><animate attributeName="opacity" values="0.35;1;0.35" dur="1.8s" begin="0.3s" repeatCount="indefinite"/></polygon>' +
              '<polygon points="176,5 180,9 176,13 172,9" fill="#46e8d5"><animate attributeName="opacity" values="0.35;1;0.35" dur="1.8s" begin="0.6s" repeatCount="indefinite"/></polygon>' +
            '</svg>' +
          '</div>';
        captionHtml =
          '<div class="kcs-caption">' +
            '<span class="kcs-eyebrow kcs-eyebrow--teal">Behind You &bull; ' + escapeHtml(data.prevCity) + '</span>' +
            '<h2 class="kcs-headline">' + escapeHtml(data.s1Head) + '</h2>' +
            '<p class="kcs-copy">' + escapeHtml(data.s1Text) + '</p>' +
          '</div>';
        ctaLabel = "Next &rarr;";
      } else if (sceneIndex === 1) {
        ornamentHtml =
          '<div class="kcs-ornament" aria-hidden="true">' +
            '<svg viewBox="0 0 180 20" width="160" height="18">' +
              '<line x1="16" y1="10" x2="164" y2="10" stroke="rgba(255,240,212,0.2)" stroke-width="1" />' +
              '<circle cx="62" cy="10" r="2.2" fill="#f5d08a"><animate attributeName="opacity" values="0.25;0.95;0.25" dur="1.5s" repeatCount="indefinite"/></circle>' +
              '<circle cx="90" cy="10" r="3.6" fill="#ffd875"><animate attributeName="r" values="2.8;4.6;2.8" dur="1.15s" repeatCount="indefinite"/></circle>' +
              '<circle cx="118" cy="10" r="2.2" fill="#f5d08a"><animate attributeName="opacity" values="0.25;0.95;0.25" dur="1.5s" begin="0.4s" repeatCount="indefinite"/></circle>' +
            '</svg>' +
          '</div>';
        captionHtml =
          '<div class="kcs-caption">' +
            '<span class="kcs-eyebrow">Her Heart &bull; ' + data.km + ' of ' + TOTAL_KM + ' km</span>' +
            '<h2 class="kcs-headline kcs-headline--quote">' + escapeHtml(data.s2Quote) + '</h2>' +
            '<p class="kcs-copy">' + escapeHtml(data.s2Text) + '</p>' +
          '</div>';
        ctaLabel = "Next &rarr;";
      } else {
        ornamentHtml =
          '<div class="kcs-route-wrap" aria-hidden="true">' +
            '<div class="kcs-route-meta">' +
              '<span>' + escapeHtml(data.prevCity) + ' &rarr; ' + escapeHtml(data.city) + '</span>' +
              '<strong>' + data.km + ' / ' + TOTAL_KM + ' km</strong>' +
            '</div>' +
            '<svg viewBox="0 0 220 20" width="100%" height="20">' +
              '<line x1="18" y1="10" x2="202" y2="10" stroke="rgba(255,240,212,0.22)" stroke-width="2" stroke-linecap="round" />' +
              '<line x1="18" y1="10" x2="' + xStart + '" y2="10" stroke="#46e8d5" stroke-width="2.6" stroke-linecap="round" />' +
              '<line x1="' + xStart + '" y1="10" x2="' + xEnd + '" y2="10" stroke="#ffc31f" stroke-width="3" stroke-linecap="round" class="kcs-route-line-active" />' +
              '<circle cx="' + xStart + '" cy="10" r="3.2" fill="#46e8d5" />' +
              '<circle cx="' + xEnd + '" cy="10" r="4.2" fill="#ffd875">' +
                '<animate attributeName="r" values="3.6;5.8;3.6" dur="1.4s" repeatCount="indefinite" />' +
              '</circle>' +
              '<circle cx="202" cy="10" r="2.6" fill="none" stroke="rgba(255,240,212,0.55)" stroke-width="1.2" />' +
            '</svg>' +
          '</div>';
        captionHtml =
          '<div class="kcs-caption">' +
            '<span class="kcs-eyebrow">Up Ahead &bull; Chapter ' + escapeHtml(data.roman) + '</span>' +
            '<h2 class="kcs-headline">' + escapeHtml(data.s3Head) + '</h2>' +
            '<p class="kcs-copy">' + escapeHtml(data.s3Text) + '</p>' +
          '</div>';
        ctaLabel = escapeHtml(data.cta);
        ctaFinalCls = " kcs-cta-final";
      }

      var backHtml = sceneIndex > 0
        ? '<button type="button" class="kcs-back-btn">Back</button>'
        : "";

      var hintHtml = sceneIndex < 2
        ? '<div class="kcs-tap-hint">Tap anywhere to continue</div>'
        : "";

      footer.innerHTML =
        ornamentHtml +
        captionHtml +
        '<div class="kcs-actions">' +
          backHtml +
          '<button type="button" class="kcs-next-btn' + ctaFinalCls + '">' + ctaLabel + '</button>' +
        '</div>' +
        hintHtml;

      var backBtn = footer.querySelector(".kcs-back-btn");
      var nextBtn = footer.querySelector(".kcs-next-btn");
      if (backBtn) {
        backBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          goToScene(sceneIndex - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          advance();
        });
      }
    }

    function goToScene(idx) {
      if (dismissed) return;
      if (idx < 0) idx = 0;
      if (idx > 2) idx = 2;
      sceneIndex = idx;

      for (var i = 0; i < sceneLayers.length; i++) {
        var active = i === sceneIndex;
        sceneLayers[i].classList.toggle("kcs-active", active);
        sceneLayers[i].setAttribute("aria-hidden", active ? "false" : "true");
        /* Restart slow Ken Burns drift cleanly when revisiting a scene */
        if (active) {
          var imgEl = sceneLayers[i].querySelector(".kcs-scene-img");
          if (imgEl) {
            imgEl.style.animation = "none";
            void imgEl.offsetWidth;
            imgEl.style.animation = "";
          }
        }
      }

      for (var f = 0; f < fxLayers.length; f++) {
        fxLayers[f].classList.toggle("kcs-fx-active", f === sceneIndex);
      }

      for (var d = 0; d < dotButtons.length; d++) {
        var dot = dotButtons[d].querySelector(".kcs-dot");
        if (!dot) continue;
        dot.classList.toggle("kcs-dot-active", d === sceneIndex);
        dot.classList.toggle("kcs-dot-done", d < sceneIndex);
      }

      renderFooter();
    }

    function advance() {
      if (sceneIndex < 2) {
        goToScene(sceneIndex + 1);
      } else {
        finish();
      }
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        finish();
      });
    }

    if (tapStage) {
      tapStage.addEventListener("click", advance);
    }

    for (var j = 0; j < dotButtons.length; j++) {
      (function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var target = Number(btn.getAttribute("data-jump"));
          if (!isNaN(target)) goToScene(target);
        });
      })(dotButtons[j]);
    }

    renderFooter();
    document.body.appendChild(root);
    activeRoot = root;

    /* Trigger fade-in transition on next frame */
    window.requestAnimationFrame(function () {
      root.classList.add("kcs-visible");
    });

    keyHandler = function (ev) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        finish();
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        if (sceneIndex > 0) goToScene(sceneIndex - 1);
      } else if (ev.key === "ArrowRight" || ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", keyHandler);
    return true;
  }

  /* ─────────────────────────────────────────────────────────────
   *  FINALE ANIMATED SEQUENCE (Level 100 — after the final pour)
   *  Scene 1: The final steaming pour into his hands
   *  Scene 2: He beams with happy tears, thanking her with love
   *  Scene 3: Playfully asks, "Can we do biryani now?"
   * ───────────────────────────────────────────────────────────── */
  var FINALE_SCENES = [
    {
      src: "./assets/finale_scene_pour.jpg",
      alt: "At sunset on a coastal South Indian terrace, she pours a golden arc of steaming filter kaapi into the brass tumbler in his hands",
      eyebrow: "Chennai &bull; Sunset Terrace",
      eyebrowCls: "kcs-eyebrow",
      headline: "The final pour.",
      headlineCls: "kcs-headline",
      copy: "Six hundred and thirty kilometers later, rich golden filter kaapi finally arcs steaming hot into his waiting hands.",
      cta: "Next &rarr;"
    },
    {
      src: "./assets/finale_scene_tears.jpg",
      alt: "He cradles the steaming brass kaapi close to his chest, beaming with happy tears and overwhelming gratitude and love",
      eyebrow: "Tears of Joy",
      eyebrowCls: "kcs-eyebrow kcs-eyebrow--teal",
      headline: "“Thank you… I love you so much.”",
      headlineCls: "kcs-headline kcs-headline--quote",
      copy: "Happy tears sparkle down his cheeks as he holds the warm brass cup close. Every mile, every detour—it tastes like home.",
      cta: "Next &rarr;"
    },
    {
      src: "./assets/finale_scene_biryani.jpg",
      alt: "Holding his warm kaapi, he grins playfully toward a steaming golden brass handi of fragrant biryani while she laughs with joy",
      eyebrow: "One Last Question",
      eyebrowCls: "kcs-eyebrow",
      headline: "“Okay… can we do biryani now?”",
      headlineCls: "kcs-headline kcs-headline--quote",
      copy: "He grins cheekily, gesturing at the steaming handi between them—and she bursts out laughing beneath the Chennai stars.",
      cta: "The End"
    }
  ];

  function heartSvg(color) {
    return (
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' +
        '<path d="M12 21s-7.2-4.6-9.5-9C.6 8.4 2.7 4.8 6.4 4.5c2-.2 3.8.9 5.6 2.8 1.8-1.9 3.6-3 5.6-2.8 3.7.3 5.8 3.9 3.9 7.5-2.3 4.4-9.5 9-9.5 9z" fill="' + color + '" />' +
      '</svg>'
    );
  }

  function showFinale(onDismiss) {
    close();

    for (var p = 0; p < FINALE_SCENES.length; p++) {
      var pre = new Image();
      pre.src = FINALE_SCENES[p].src;
    }

    var sceneIndex = 0;
    var dismissed = false;

    var root = document.createElement("section");
    root.className = "kcs-root kcs-root--finale";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "The Kaapi Story Finale");

    var layersHtml = "";
    for (var i = 0; i < FINALE_SCENES.length; i++) {
      layersHtml +=
        '<div class="kcs-scene-layer kcs-scene-' + (i + 1) + (i === 0 ? " kcs-active" : "") + '" data-scene="' + i + '" aria-hidden="' + (i === 0 ? "false" : "true") + '">' +
          '<img class="kcs-scene-img" src="' + FINALE_SCENES[i].src + '" alt="' + escapeHtml(FINALE_SCENES[i].alt) + '" draggable="false" />' +
        '</div>';
    }

    var fxHtml =
      /* Scene 1 FX: shimmering golden pour droplets + rising kaapi steam + sunset bokeh */
      '<div class="kcs-fx kcs-fx-active" data-fx="0" aria-hidden="true">' +
        '<div class="kcs-steam-box kcs-steam-box--fpour">' + steamSvg() + '</div>' +
        '<span class="kcs-pour-drop" style="animation-delay:0s"></span>' +
        '<span class="kcs-pour-drop" style="animation-delay:0.45s;left:49.5%"></span>' +
        '<span class="kcs-pour-drop" style="animation-delay:0.9s;left:47.8%"></span>' +
        '<span class="kcs-mote" style="left:20%;top:22%;width:6px;height:6px;animation-delay:0.3s"></span>' +
        '<span class="kcs-mote" style="left:78%;top:24%;width:6px;height:6px;animation-delay:1.1s"></span>' +
        '<span class="kcs-diamond-mote" style="left:66%;top:18%;animation-delay:0.7s"></span>' +
      '</div>' +
      /* Scene 2 FX: happy tear sparkles + glowing warmth rings + floating rose-gold hearts + steam */
      '<div class="kcs-fx" data-fx="1" aria-hidden="true">' +
        '<div class="kcs-glow-ring"></div>' +
        '<div class="kcs-glow-ring kcs-glow-ring-d1"></div>' +
        '<div class="kcs-steam-box kcs-steam-box--ftears">' + steamSvg() + '</div>' +
        '<span class="kcs-tear-sparkle" style="left:39%;top:36%;animation-delay:0.1s"></span>' +
        '<span class="kcs-tear-sparkle" style="left:60%;top:36%;animation-delay:1.1s"></span>' +
        '<span class="kcs-heart-float" style="left:22%;top:42%;animation-delay:0s">' + heartSvg("#ff8bb0") + '</span>' +
        '<span class="kcs-heart-float" style="left:74%;top:38%;animation-delay:1.2s">' + heartSvg("#ffd875") + '</span>' +
        '<span class="kcs-heart-float" style="left:28%;top:28%;animation-delay:2.2s">' + heartSvg("#ffc2d4") + '</span>' +
        '<span class="kcs-heart-float" style="left:68%;top:26%;animation-delay:2.8s">' + heartSvg("#ff9ab8") + '</span>' +
      '</div>' +
      /* Scene 3 FX: fragrant biryani steam + floating golden diamonds + playful sparkles */
      '<div class="kcs-fx" data-fx="2" aria-hidden="true">' +
        '<div class="kcs-steam-box kcs-steam-box--fbiryani">' + steamSvg() + '</div>' +
        '<span class="kcs-diamond-mote" style="left:20%;top:24%;animation-delay:0.2s"></span>' +
        '<span class="kcs-diamond-mote" style="left:78%;top:22%;animation-delay:0.9s"></span>' +
        '<span class="kcs-mote" style="left:50%;top:18%;width:6px;height:6px;animation-delay:0.5s"></span>' +
        '<span class="kcs-heart-float" style="left:46%;top:30%;animation-delay:0.8s">' + heartSvg("#ffd875") + '</span>' +
        '<span class="kcs-mote" style="left:32%;top:16%;width:5px;height:5px;animation-delay:1.4s"></span>' +
      '</div>';

    var dotsHtml = "";
    for (var d = 0; d < 3; d++) {
      dotsHtml +=
        '<button type="button" class="kcs-dot-btn" data-jump="' + d + '" aria-label="Finale scene ' + (d + 1) + ' of 3">' +
          '<span class="kcs-dot' + (d === 0 ? " kcs-dot-active" : "") + '"></span>' +
        '</button>';
    }

    root.innerHTML =
      layersHtml +
      '<div class="kcs-scrim-top" aria-hidden="true"></div>' +
      '<div class="kcs-scrim-bottom" aria-hidden="true"></div>' +
      fxHtml +
      '<div class="kcs-tap-stage" aria-hidden="true"></div>' +
      '<header class="kcs-header">' +
        '<span class="kcs-header-label">The Finale &bull; Chennai</span>' +
        '<div class="kcs-dots" aria-label="Finale progress">' + dotsHtml + '</div>' +
        '<button type="button" class="kcs-skip-btn" aria-label="Close chapter story">Skip</button>' +
      '</header>' +
      '<footer class="kcs-footer"></footer>';

    var imgs = root.querySelectorAll(".kcs-scene-img");
    for (var m = 0; m < imgs.length; m++) {
      (function (imgEl) {
        imgEl.addEventListener("error", function () {
          var parent = imgEl.parentNode;
          if (!parent) return;
          var fb = document.createElement("div");
          fb.className = "kcs-scene-fallback";
          parent.replaceChild(fb, imgEl);
        });
      })(imgs[m]);
    }

    var footer = root.querySelector(".kcs-footer");
    var skipBtn = root.querySelector(".kcs-skip-btn");
    var tapStage = root.querySelector(".kcs-tap-stage");
    var dotButtons = root.querySelectorAll(".kcs-dot-btn");
    var sceneLayers = root.querySelectorAll(".kcs-scene-layer");
    var fxLayers = root.querySelectorAll(".kcs-fx");

    function finish() {
      if (dismissed) return;
      dismissed = true;
      root.classList.remove("kcs-visible");
      root.classList.add("kcs-exiting");
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
      exitTimer = window.setTimeout(function () {
        close();
        if (typeof onDismiss === "function") onDismiss();
      }, 360);
    }

    function renderFooter() {
      var sc = FINALE_SCENES[sceneIndex];
      var isLast = sceneIndex === FINALE_SCENES.length - 1;
      var ornamentHtml = sceneIndex === 1
        ? '<div class="kcs-ornament" aria-hidden="true">' +
            '<svg viewBox="0 0 180 20" width="160" height="18">' +
              '<line x1="16" y1="10" x2="164" y2="10" stroke="rgba(255,240,212,0.22)" stroke-width="1" />' +
              '<circle cx="90" cy="10" r="3.6" fill="#ff9ab8"><animate attributeName="r" values="2.8;4.8;2.8" dur="1.15s" repeatCount="indefinite"/></circle>' +
            '</svg>' +
          '</div>'
        : '<div class="kcs-ornament" aria-hidden="true">' +
            '<svg viewBox="0 0 220 18" width="180" height="16">' +
              '<line x1="14" y1="9" x2="206" y2="9" stroke="rgba(255,240,212,0.22)" stroke-width="1" />' +
              '<polygon points="48,5 52,9 48,13 44,9" fill="#f5d08a"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/></polygon>' +
              '<polygon points="110,5 114,9 110,13 106,9" fill="#ffd875"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" begin="0.3s" repeatCount="indefinite"/></polygon>' +
              '<polygon points="172,5 176,9 172,13 168,9" fill="#f5d08a"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" begin="0.6s" repeatCount="indefinite"/></polygon>' +
            '</svg>' +
          '</div>';

      var backHtml = sceneIndex > 0 ? '<button type="button" class="kcs-back-btn">Back</button>' : "";
      var hintHtml = !isLast ? '<div class="kcs-tap-hint">Tap anywhere to continue</div>' : "";

      footer.innerHTML =
        ornamentHtml +
        '<div class="kcs-caption">' +
          '<span class="' + sc.eyebrowCls + '">' + sc.eyebrow + '</span>' +
          '<h2 class="' + sc.headlineCls + '">' + escapeHtml(sc.headline) + '</h2>' +
          '<p class="kcs-copy">' + escapeHtml(sc.copy) + '</p>' +
        '</div>' +
        '<div class="kcs-actions">' +
          backHtml +
          '<button type="button" class="kcs-next-btn' + (isLast ? " kcs-cta-final" : "") + '">' + sc.cta + '</button>' +
        '</div>' +
        hintHtml;

      var backBtn = footer.querySelector(".kcs-back-btn");
      var nextBtn = footer.querySelector(".kcs-next-btn");
      if (backBtn) {
        backBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          goToScene(sceneIndex - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          advance();
        });
      }
    }

    function goToScene(idx) {
      if (dismissed) return;
      if (idx < 0) idx = 0;
      if (idx >= FINALE_SCENES.length) idx = FINALE_SCENES.length - 1;
      sceneIndex = idx;

      for (var i = 0; i < sceneLayers.length; i++) {
        var active = i === sceneIndex;
        sceneLayers[i].classList.toggle("kcs-active", active);
        sceneLayers[i].setAttribute("aria-hidden", active ? "false" : "true");
        if (active) {
          var imgEl = sceneLayers[i].querySelector(".kcs-scene-img");
          if (imgEl) {
            imgEl.style.animation = "none";
            void imgEl.offsetWidth;
            imgEl.style.animation = "";
          }
        }
      }
      for (var f = 0; f < fxLayers.length; f++) {
        fxLayers[f].classList.toggle("kcs-fx-active", f === sceneIndex);
      }
      for (var d = 0; d < dotButtons.length; d++) {
        var dot = dotButtons[d].querySelector(".kcs-dot");
        if (!dot) continue;
        dot.classList.toggle("kcs-dot-active", d === sceneIndex);
        dot.classList.toggle("kcs-dot-done", d < sceneIndex);
      }
      renderFooter();
    }

    function advance() {
      if (sceneIndex < FINALE_SCENES.length - 1) {
        goToScene(sceneIndex + 1);
      } else {
        finish();
      }
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        finish();
      });
    }
    if (tapStage) {
      tapStage.addEventListener("click", advance);
    }
    for (var j = 0; j < dotButtons.length; j++) {
      (function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var target = Number(btn.getAttribute("data-jump"));
          if (!isNaN(target)) goToScene(target);
        });
      })(dotButtons[j]);
    }

    renderFooter();
    document.body.appendChild(root);
    activeRoot = root;

    window.requestAnimationFrame(function () {
      root.classList.add("kcs-visible");
    });

    keyHandler = function (ev) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        finish();
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        if (sceneIndex > 0) goToScene(sceneIndex - 1);
      } else if (ev.key === "ArrowRight" || ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", keyHandler);
    return true;
  }

  window.__kaapiChapterStory = {
    STORIES: STORIES,
    shouldShow: shouldShow,
    show: show,
    close: close,
    clearSeen: clearSeen
  };

  window.__kaapiFinale = {
    SCENES: FINALE_SCENES,
    show: showFinale,
    close: close
  };
})();
