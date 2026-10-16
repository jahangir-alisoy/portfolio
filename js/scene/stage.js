import {
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer
} from 'three';

const FIELD_OF_VIEW = 30;
const SCENE_RADIUS = 3;
const FLOOR_LEVEL = -2.7;
const MAX_PIXEL_RATIO = 1.5;

export class Stage {
  constructor(canvas) {
    this.renderer = createRenderer(canvas);
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100);
    this.hemisphereLight = new HemisphereLight();
    this.keyLight = createKeyLight();
    this.fillLight = createDirectionalLight(-6, 2, 6);
    this.rimLight = createDirectionalLight(-3, 4, -7);
    this.floor = createFloor();
    this.width = 1;
    this.height = 1;

    this.scene.add(this.hemisphereLight, this.keyLight, this.keyLight.target, this.fillLight, this.rimLight, this.floor);
  }

  add(object) {
    this.scene.add(object);
  }

  resize(width, height) {
    this.width = Math.max(width, 1);
    this.height = Math.max(height, 1);
    this.renderer.setSize(this.width, this.height, false);
    frameCamera(this.camera, this.width / this.height);
  }

  applyPalette({ colors, values }) {
    this.hemisphereLight.color.copy(colors.sky);
    this.hemisphereLight.groundColor.copy(colors.ground);
    this.hemisphereLight.intensity = values.hemisphere;
    this.keyLight.intensity = values.key;
    this.fillLight.intensity = values.fill;
    this.rimLight.color.copy(colors.rim);
    this.rimLight.intensity = values.rim;
    this.floor.material.opacity = values.shadow;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}

function createRenderer(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  return renderer;
}

function createDirectionalLight(x, y, z) {
  const light = new DirectionalLight(0xffffff);
  light.position.set(x, y, z);
  return light;
}

function createKeyLight() {
  const light = createDirectionalLight(2.5, 9, 4);
  const extent = 6;
  light.castShadow = true;
  light.shadow.mapSize.set(768, 768);
  light.shadow.radius = 12;
  light.shadow.bias = -0.0004;
  Object.assign(light.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 22 });
  return light;
}

function createFloor() {
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ transparent: true }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_LEVEL;
  floor.receiveShadow = true;
  return floor;
}

function frameCamera(camera, aspect) {
  const halfVertical = MathUtils.degToRad(camera.fov / 2);
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * aspect);
  const distance = SCENE_RADIUS / Math.sin(Math.min(halfVertical, halfHorizontal));

  camera.aspect = aspect;
  camera.position.set(0, distance * 0.17, distance);
  camera.lookAt(0, -0.25, 0);
  camera.updateProjectionMatrix();
}
