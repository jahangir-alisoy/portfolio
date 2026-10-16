const WARM_UP_SECONDS = 1;
const SAMPLE_SECONDS = 2;

export class FrameBudget {
  constructor(minimumFramesPerSecond) {
    this.minimumFramesPerSecond = minimumFramesPerSecond;
    this.warmUpSeconds = 0;
    this.sampledSeconds = 0;
    this.sampledFrames = 0;
    this.settled = false;
    this.exceeded = false;
  }

  record(frameSeconds) {
    if (this.settled) return;

    if (this.warmUpSeconds < WARM_UP_SECONDS) {
      this.warmUpSeconds += frameSeconds;
      return;
    }

    this.sampledSeconds += frameSeconds;
    this.sampledFrames += 1;

    if (this.sampledSeconds < SAMPLE_SECONDS) return;

    this.settled = true;
    this.exceeded = this.sampledFrames / this.sampledSeconds < this.minimumFramesPerSecond;
  }
}
