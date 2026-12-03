/* ─────────────────────────────────────────────
   Elvudes — Whistle No. 01
   model-viewer controls: camera, animations,
   material variants.
   ───────────────────────────────────────────── */

const MODEL_ID = "model";

/* Camera positions, measured from Assignment2.glb itself.
   orbit  = "theta phi radius" for cameraOrbit
   target = the point the camera looks at (cameraTarget), so the model
            stays centred and does not run out of frame when it lifts
            or explodes.
   The radius of every view is solved so the whole whistle stays inside
   a 30° frame, on a square viewer and on the taller mobile one. */
const VIEW = {
  top: { orbit: "90deg 0deg 0.25m", target: "0.024m 0.0612m -0.0185m" },
  side: { orbit: "90deg 90deg 0.25m", target: "0.024m 0.0612m -0.0185m" },
  angled: { orbit: "131.8deg 52.52deg 0.246m", target: "0.024m 0.0612m -0.0185m" },
  home: { orbit: "131.8deg 52.52deg 0.246m", target: "0.024m 0.0612m -0.0185m" },
  /* wide views: sized to each animation's full travel, with spare margin */
  explode: { orbit: "131.8deg 52.52deg 0.75m", target: "0.024m 0.1915m -0.0209m" },
  turbinePlay: { orbit: "200deg 30deg 0.32m", target: "0.0239m 0.0612m -0.0184m" },
  hingePlay: { orbit: "131.8deg 52.52deg 0.42m", target: "0.0317m 0.0612m -0.0063m" },
  /* close views: used when hovering a dot */
  turbine: { orbit: "200deg 30deg 0.2m", target: "0.02467m 0.06855m -0.01413m" },
  hinge: { orbit: "135deg 65deg 0.19m", target: "0.04333m 0.06255m -0.03878m" },
  windway: { orbit: "175deg 75deg 0.15m", target: "0.02133m 0.06311m -0.05322m" },
};

/* Change view position */
function setOrbit(orbit) {
  document.getElementById(MODEL_ID).cameraOrbit = orbit;
}

/* Change what the camera looks at */
function setTarget(target) {
  document.getElementById(MODEL_ID).cameraTarget = target;
}

/* Move the camera to one of the views above */
function setView(name) {
  const view = VIEW[name];
  if (!view) return;
  setTarget(view.target);
  setOrbit(view.orbit);
}

function model() {
  return document.getElementById(MODEL_ID);
}

/* Hinge / Explode it move the whistle off its rest pose; the fixed
   hotspots no longer sit on it then, so they fade until Reset. */
function markDisplaced(displaced) {
  const el = model();
  if (el) el.classList.toggle("is-displaced", Boolean(displaced));
}

/* Play one animation by name, pausing whatever was playing.
   Unknown names are skipped (except the first time round, while the
   model is still loading and availableAnimations is empty). */
function playModel(animationName, viewName, once) {
  const el = model();
  if (!el) return;

  const available = el.availableAnimations || [];
  let name = animationName;

  /* exact name first, otherwise the same name in any casing
     (the glb ships "Top rotate", not "top rotate") */
  if (available.length && name && !available.includes(name)) {
    const match = available.find(
      (entry) => entry.toLowerCase() === name.toLowerCase()
    );
    if (!match) {
      console.warn(
        'Animation "' + name + '" not found in the glb. Available: ' +
          available.join(", ")
      );
      return;
    }
    name = match;
  }

  el.pause();
  if (name) el.animationName = name;
  if (viewName) setView(viewName);
  /* once = play a single time and hold the last pose until another button */
  if (once) {
    el.currentTime = 0;
    el.play({ repetitions: 1 });
  } else {
    el.play();
  }
}

function pauseAnimation() {
  const el = model();
  if (el) el.pause();
}

/* ── The moves ──────────────────────────────────
   Action2    →  "Turbine" button and dot
   Top rotate →  "Hinge" button and dot
   Explode    →  "Explode it" button
   ───────────────────────────────────────────── */

function explodeIt() {
  markDisplaced(true);
  playModel("Explode", "explode", true);
}

function turbineMove(closeUp) {
  markDisplaced(false);
  playModel("Action2", closeUp ? "turbine" : "turbinePlay");
}

function hingeMove(closeUp) {
  markDisplaced(true);
  playModel("Top rotate", closeUp ? "hinge" : "hingePlay");
}

/* Third hotspot looks closer; it has no animation of its own. */
function windwayMove() {
  pauseAnimation();
  setView("windway");
}

/* ── Hover a dot: fly in on that part ─────────
   The camera stays where it lands when the pointer leaves the dot,
   so the part stays in view; Reset (or another dot) moves it again.
   ───────────────────────────────────────────── */

const HOTSPOTS = Array.from(document.querySelectorAll(".Hotspot"));

let hoveredHotspot = null;

function enterHotspot(event) {
  const hotspot = event.currentTarget;
  if (!model() || !hotspot || hoveredHotspot === hotspot) return;

  hoveredHotspot = hotspot;
  if (hotspot.dataset.view) setView(hotspot.dataset.view);
}

HOTSPOTS.forEach((hotspot) => {
  hotspot.addEventListener("pointerenter", enterHotspot);
  hotspot.addEventListener("focus", enterHotspot);
});

/* Back to the opening pose and the first frame of Action1 (rest pose) */
function resetView() {
  const el = model();
  if (!el) return;

  hoveredHotspot = null;
  markDisplaced(false);

  el.pause();
  el.animationName = "Action1";
  try {
    el.currentTime = 0;
  } catch (error) {
    /* not every viewer build allows seeking — resetting the camera is enough */
  }
  setView("home");
}

/* Top / Side / Angled: return to the rest pose, then move the camera */
function showView(name) {
  resetView();
  setView(name);
}

/* ── Material variants ──────────────────────── */

const SWATCHES = Array.from(document.querySelectorAll(".swatch"));
const finishName = document.getElementById("finishName");

function setVariant(button) {
  const el = model();
  if (!el || !button) return;

  const variantName = button.dataset.variant;
  if (variantName) el.variantName = variantName;

  SWATCHES.forEach((swatch) => {
    const active = swatch === button;
    swatch.classList.toggle("is-active", active);
    swatch.setAttribute("aria-pressed", String(active));
  });

  if (finishName && button.dataset.name) {
    finishName.textContent = button.dataset.name;
  }
}

SWATCHES.forEach((button) => {
  button.addEventListener("click", () => setVariant(button));
});

/* Keep the swatches honest if the glb names its variants differently
   (v1/v2/v3 are expected — otherwise fall back to the glb's own order). */
function alignVariants() {
  const el = model();
  if (!el) return;

  const available = el.availableVariants || [];
  if (!available.length) return;

  const preferred = SWATCHES.map((swatch) => swatch.dataset.variant);
  const allPresent = preferred.every((name) => available.includes(name));

  SWATCHES.forEach((swatch, index) => {
    const name = allPresent ? preferred[index] : available[index] || "";
    swatch.dataset.variant = name;
    swatch.disabled = !name;
  });
}

/* ── Loading / poster handling ──────────────── */

const viewer = model();
const viewerNote = document.getElementById("viewerNote");

if (viewer) {
  viewer.addEventListener("load", () => {
    if (viewerNote) viewerNote.hidden = true;
    alignVariants();
  });

  viewer.addEventListener("error", () => {
    if (viewerNote) viewerNote.hidden = false;
  });

  /* First animation is Action1, as set on the element */
  viewer.addEventListener("progress", (event) => {
    const progressBar = event.target.querySelector(".progress-bar");
    const updatingBar = event.target.querySelector(".update-bar");
    if (!progressBar || !updatingBar) return;

    updatingBar.style.width = event.detail.totalProgress * 100 + "%";
    if (event.detail.totalProgress === 1) {
      progressBar.classList.add("hide");
    } else {
      progressBar.classList.remove("hide");
    }
  });
}
