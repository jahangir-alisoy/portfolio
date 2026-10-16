const MAX_DELTA_SECONDS = 1 / 20;

export class AnimationLoop {
  constructor(onFrame) {
    this.onFrame = onFrame;
    this.frameId = 0;
    this.elapsedSeconds = 0;
    this.lastTime = 0;
    this.tick = this.tick.bind(this);
  }

  get running() {
    return this.frameId !== 0;
  }

  start() {
    if (this.running) return;
    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  tick(now) {
    const frameSeconds = (now - this.lastTime) / 1000;
    const deltaSeconds = Math.min(frameSeconds, MAX_DELTA_SECONDS);
    this.lastTime = now;
    this.elapsedSeconds += deltaSeconds;
    this.onFrame(this.elapsedSeconds, deltaSeconds, frameSeconds);
    if (this.running) this.frameId = requestAnimationFrame(this.tick);
  }
}
