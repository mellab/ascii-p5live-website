/*
  Webcam thermal ASCII for P5LIVE.
  hydra webcam to p5.js to p5.asciify
*/

/* global s0, src, o0, H, h0, Hydra, p5asciify, P5AsciifyErrorLevel */
/* global createCanvas, windowWidth, windowHeight, WEBGL, pixelDensity, noSmooth */
/* global background, push, pop, scale, texture, noStroke, plane, image, color */
/* global width, height, constrain, resetMatrix, translate, stroke, strokeWeight */
/* global line, fill, textFont, textSize, textAlign, text, LEFT, BASELINE, key */
/* global resizeCanvas */

let libs = [
  "https://unpkg.com/hydra-synth",
  "https://cdn.jsdelivr.net/npm/p5.asciify@0.10.0/dist/p5.asciify.umd.min.js",
  "https://cdn.jsdelivr.net/gh/ffd8/hy5@main/hy5.js",
];

var BAND_SHIFT = 0;
var SHOW_SCANLINES = true;

var asciifier1;
var asciifier2;
var asciifier3;
var asciifier4;
var brightnessRenderer1;
var brightnessRenderer2;
var brightnessRenderer3;
var brightnessRenderer4;
var hydraReady = false;
var asciifyReady = false;
var drawErrorShown = false;
var streamStatusShown = false;

var statusEl = document.getElementById("status");

function setStatus(message, mode) {
  if (!statusEl) return;
  var label = mode === "error" ? "error" : "camara ascii";
  statusEl.innerHTML = "<strong>" + label + ":</strong> " + message;
}

// sandbox

initHydraWebcam();

// sandbox

function initHydraWebcam() {
  try {
    s0.initCam();

    src(s0)
      .saturate(0)
      .brightness(0.02)
      .contrast(1.65)
      .posterize(7, 0.7)
      .colorama(0.065)
      .saturate(2.0)
      .color(1.7, 0.75, 0.35)
      .out(o0);

    H.hide();
    hydraReady = true;
    setStatus("solicitando permiso de camara.");
  } catch (error) {
    hydraReady = false;
    console.error(error);
    setStatus("Hydra/hy5 no pudo iniciar la camara.", "error");
  }
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight, WEBGL);
  noSmooth();

  try {
    if (
      typeof P5AsciifyErrorLevel !== "undefined" &&
      p5asciify.setErrorLevel
    ) {
      p5asciify.setErrorLevel(P5AsciifyErrorLevel.WARNING);
    }

    p5asciify.deactivateHook("afterSetup");
    p5asciify.deactivateHook("pre");
    p5asciify.deactivateHook("post");

    p5asciify.setup();

    asciifier1 = p5asciify.asciifier();
    brightnessRenderer1 = asciifier1.renderers().get("brightness");

    asciifier2 = p5asciify.add();
    brightnessRenderer2 = asciifier2.renderers().get("brightness");

    asciifier3 = p5asciify.add();
    brightnessRenderer3 = asciifier3.renderers().get("brightness");

    asciifier4 = p5asciify.add();
    brightnessRenderer4 = asciifier4.renderers().get("brightness");

    setupBand(asciifier1, brightnessRenderer1, " .:", color(15, 35, 120), 13);
    setupBand(asciifier2, brightnessRenderer2, "-=+", color(0, 215, 255), 13);
    setupBand(asciifier3, brightnessRenderer3, "*#%", color(255, 120, 0), 13);
    setupBand(asciifier4, brightnessRenderer4, "%@", color(255, 245, 175), 13);

    asciifyReady = true;
  } catch (error) {
    asciifyReady = false;
    console.error(error);
    setStatus("p5.asciify no pudo iniciar.", "error");
  }
}

function setupBand(asciifier, renderer, chars, col, size) {
  asciifier.fontSize(size);
  asciifier.background([0, 0, 0, 0]);

  renderer.characters(chars);
  renderer.invert(false);
  renderer.rotation(0);
  renderer.characterColorMode("fixed");
  renderer.backgroundColorMode("fixed");
  renderer.characterColor(col);
  renderer.backgroundColor(color(0, 0, 0, 0));
}

function draw() {
  if (!hydraReady || !asciifyReady) {
    drawStatusScreen();
    return;
  }

  try {
    brightnessRenderer1.brightnessRange([0, constrain(70 + BAND_SHIFT, 0, 255)]);
    brightnessRenderer2.brightnessRange([
      constrain(62 + BAND_SHIFT, 0, 255),
      constrain(135 + BAND_SHIFT, 0, 255),
    ]);
    brightnessRenderer3.brightnessRange([
      constrain(125 + BAND_SHIFT, 0, 255),
      constrain(205 + BAND_SHIFT, 0, 255),
    ]);
    brightnessRenderer4.brightnessRange([
      constrain(195 + BAND_SHIFT, 0, 255),
      255,
    ]);

    p5asciify.sketchFramebuffer.begin();
    background(0);
    H.get();
    push();
    scale(-1, 1, 1);
    texture(h0);
    noStroke();
    plane(width, height);
    pop();
    p5asciify.sketchFramebuffer.end();

    p5asciify.asciify();

    background(0);
    image(asciifier1.texture, -width / 2, -height / 2, width, height);
    image(asciifier2.texture, -width / 2, -height / 2, width, height);
    image(asciifier3.texture, -width / 2, -height / 2, width, height);
    image(asciifier4.texture, -width / 2, -height / 2, width, height);

    if (SHOW_SCANLINES) {
      drawScanlines();
    }

    if (!streamStatusShown || drawErrorShown) {
      setStatus("stream activo. teclas: 1 scanlines, +/- heat band.");
      streamStatusShown = true;
      drawErrorShown = false;
    }
  } catch (error) {
    if (!drawErrorShown) {
      console.error(error);
      setStatus("esperando fotogramas de camara.", "error");
      drawErrorShown = true;
    }
    drawStatusScreen();
  }
}

function drawStatusScreen() {
  background(0);
  push();
  resetMatrix();
  translate(-width / 2, -height / 2);
  noStroke();
  fill(210, 162, 78);
  textFont("monospace");
  textSize(13);
  textAlign(LEFT, BASELINE);
  text("THERMAL ASCII WEBCAM", 20, 32);
  fill(130, 144, 128);
  text("esperando camara / hydra / p5.asciify", 20, 56);
  pop();
}

function drawScanlines() {
  push();
  resetMatrix();
  translate(-width / 2, -height / 2);
  stroke(0, 42);
  strokeWeight(1);

  for (var y = 0; y < height; y += 4) {
    line(0, y, width, y);
  }

  noStroke();
  fill(255, 185);
  textFont("monospace");
  textSize(11);
  textAlign(LEFT, BASELINE);
  text("THERMAL ASCII WEBCAM", 20, 30);
  text("1 scanlines  +/- heat band", 20, height - 24);
  pop();
}

function keyPressed() {
  if (key === "1") {
    SHOW_SCANLINES = !SHOW_SCANLINES;
    setStatus("scanlines " + (SHOW_SCANLINES ? "activas" : "apagadas") + ".");
  }

  if (key === "+" || key === "=") {
    BAND_SHIFT += 4;
    setStatus("heat band: " + BAND_SHIFT + ".");
  }

  if (key === "-" || key === "_") {
    BAND_SHIFT -= 4;
    setStatus("heat band: " + BAND_SHIFT + ".");
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
