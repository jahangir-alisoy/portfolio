const RESPONSIVENESS = 2.5;

export class PointerParallax {
  constructor(enabled) {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;

    if (enabled) {
      window.addEventListener('pointermove', (event) => this.track(event), { passive: true });
    }
  }

  track(event) {
    this.targetX = event.clientX / window.innerWidth - 0.5;
    this.targetY = event.clientY / window.innerHeight - 0.5;
  }

  update(deltaSeconds) {
    const easing = 1 - Math.exp(-deltaSeconds * RESPONSIVENESS);
    this.x += (this.targetX - this.x) * easing;
    this.y += (this.targetY - this.y) * easing;
  }
}
