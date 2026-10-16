import { Group } from 'three';
import { AnimationLoop } from './animationLoop.js';
import { FrameBudget } from './frameBudget.js';
import { PointerParallax } from './pointerParallax.js';
import { SceneLabels } from './sceneLabels.js';
import { PaletteTransition, observeThemeChanges, readScenePalette } from './scenePalette.js';
import { ServiceMesh } from './serviceMesh.js';
import { Stage } from './stage.js';

const PALETTE_TRANSITION_SECONDS = 0.5;
const AUTO_ROTATION_SPEED = 0.05;
const PARALLAX_YAW = 0.45;
const PARALLAX_PITCH = 0.18;
const MINIMUM_FRAMES_PER_SECOND = 24;

const container = document.querySelector('[data-hero-scene]');

if (container) {
  mountHeroScene(container);
}

function mountHeroScene(container) {
  const stage = createStage(container.querySelector('canvas'));

  if (!stage) {
    container.classList.add('is-fallback');
    return;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mesh = new ServiceMesh();
  const rig = new Group();
  const parallax = new PointerParallax(finePointer && !reduceMotion);
  const labels = new SceneLabels(Array.from(container.querySelectorAll('[data-scene-label]')), mesh.anchors, stage.camera);
  const palette = new PaletteTransition(readScenePalette(), PALETTE_TRANSITION_SECONDS);
  const loop = new AnimationLoop(animate);
  const budget = new FrameBudget(MINIMUM_FRAMES_PER_SECOND);
  let inView = true;

  rig.add(mesh.root);
  stage.add(rig);
  applyPalette(palette.current);
  pose(0);

  function animate(elapsedSeconds, deltaSeconds, frameSeconds) {
    if (palette.active) applyPalette(palette.advance(deltaSeconds));
    parallax.update(deltaSeconds);
    mesh.update(elapsedSeconds, deltaSeconds);
    pose(elapsedSeconds);
    draw();
    budget.record(frameSeconds);
    if (budget.exceeded) syncLoop();
  }

  function pose(elapsedSeconds) {
    rig.rotation.set(-0.08 + parallax.y * PARALLAX_PITCH, -0.35 + elapsedSeconds * AUTO_ROTATION_SPEED + parallax.x * PARALLAX_YAW, 0);
    rig.position.y = Math.sin(elapsedSeconds * 0.5) * 0.06;
  }

  function draw() {
    stage.render();
    labels.update(stage.width, stage.height);
  }

  function applyPalette(current) {
    stage.applyPalette(current);
    mesh.applyPalette(current);
  }

  function syncLoop() {
    if (!reduceMotion && !budget.exceeded && inView && !document.hidden) loop.start();
    else loop.stop();
  }

  function onThemeChange() {
    palette.retarget(readScenePalette());
    if (loop.running) return;
    applyPalette(palette.complete());
    draw();
  }

  function onResize() {
    stage.resize(container.clientWidth, container.clientHeight);
    if (!loop.running) draw();
  }

  new ResizeObserver(onResize).observe(container);

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncLoop();
  }).observe(container);

  document.addEventListener('visibilitychange', syncLoop);
  observeThemeChanges(onThemeChange);

  onResize();
  container.classList.add('is-ready');
  syncLoop();
}

function createStage(canvas) {
  try {
    return new Stage(canvas);
  } catch (error) {
    return null;
  }
}
