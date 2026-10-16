import { Color } from 'three';

const COLOR_TOKENS = {
  core: '--scene-core',
  node: '--scene-node',
  nodeAlt: '--scene-node-alt',
  link: '--scene-link',
  packet: '--scene-packet',
  rim: '--scene-rim',
  sky: '--scene-sky',
  ground: '--scene-ground'
};

const VALUE_TOKENS = {
  linkOpacity: '--scene-link-opacity',
  hemisphere: '--scene-hemisphere',
  key: '--scene-key',
  fill: '--scene-fill',
  rim: '--scene-rim-intensity',
  shadow: '--scene-shadow'
};

export function readScenePalette() {
  const style = getComputedStyle(document.documentElement);
  const read = (token) => style.getPropertyValue(token).trim();

  return {
    colors: mapEntries(COLOR_TOKENS, (token) => new Color(read(token))),
    values: mapEntries(VALUE_TOKENS, (token) => Number.parseFloat(read(token)))
  };
}

export function observeThemeChanges(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

export class PaletteTransition {
  constructor(initial, durationSeconds) {
    this.from = initial;
    this.to = initial;
    this.current = initial;
    this.progress = 1;
    this.durationSeconds = durationSeconds;
  }

  get active() {
    return this.progress < 1;
  }

  retarget(palette) {
    this.from = this.current;
    this.to = palette;
    this.progress = 0;
  }

  complete() {
    this.current = this.to;
    this.progress = 1;
    return this.current;
  }

  advance(deltaSeconds) {
    this.progress = Math.min(this.progress + deltaSeconds / this.durationSeconds, 1);
    this.current = mixPalettes(this.from, this.to, easeInOut(this.progress));
    return this.current;
  }
}

function mixPalettes(from, to, amount) {
  return {
    colors: mapEntries(from.colors, (color, key) => color.clone().lerp(to.colors[key], amount)),
    values: mapEntries(from.values, (value, key) => value + (to.values[key] - value) * amount)
  };
}

function mapEntries(source, transform) {
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, transform(value, key)]));
}

function easeInOut(progress) {
  return progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
}
