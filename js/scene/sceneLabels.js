import { Vector3 } from 'three';

const NEAREST_OPACITY_DISTANCE = 1;
const FADE_RANGE = 5;
const MIN_OPACITY = 0.2;

export class SceneLabels {
  constructor(elements, anchors, camera) {
    this.camera = camera;
    this.point = new Vector3();
    this.items = elements
      .map((element, index) => ({ element, anchor: anchors[index] }))
      .filter((item) => item.anchor);
  }

  update(width, height) {
    const cameraDistance = this.camera.position.length();

    this.items.forEach(({ element, anchor }) => {
      anchor.getWorldPosition(this.point);
      this.point.y += anchor.userData.labelLift || 0;

      const depth = this.point.distanceTo(this.camera.position) - cameraDistance;
      const opacity = Math.max(MIN_OPACITY, Math.min(1, 1 - (depth + NEAREST_OPACITY_DISTANCE) / FADE_RANGE));

      this.point.project(this.camera);

      const x = (this.point.x * 0.5 + 0.5) * width;
      const y = (-this.point.y * 0.5 + 0.5) * height;

      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      element.style.opacity = opacity.toFixed(2);
    });
  }
}
