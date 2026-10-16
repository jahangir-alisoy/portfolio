import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const CORE_SIZE = 1.45;

const NODE_LAYOUT = [
  { position: [2.65, 0.85, 0.35], size: 0.62, accent: false },
  { position: [-2.55, 1.15, -0.3], size: 0.56, accent: false },
  { position: [1.25, -1.35, 1.85], size: 0.5, accent: true },
  { position: [-1.55, -1.2, 1.6], size: 0.58, accent: false },
  { position: [0.45, 2.1, -1.35], size: 0.46, accent: true },
  { position: [1.95, 0.15, -2.1], size: 0.52, accent: false },
  { position: [-1.95, 0.05, -2.0], size: 0.48, accent: false },
  { position: [-0.35, -1.85, -1.15], size: 0.44, accent: true }
];

const NODE_LINKS = [[0, 5], [1, 6], [2, 3], [4, 0], [7, 6]];
const LABELED_NODES = [0, 3, 1];
const PACKET_COUNT = 7;
const PACKET_GEOMETRY = new SphereGeometry(0.055, 12, 12);

export class ServiceMesh {
  constructor() {
    this.root = new Group();
    this.materials = createMaterials();
    this.core = createBlock(CORE_SIZE, this.materials.core);
    this.nodes = NODE_LAYOUT.map((layout, index) => new ServiceNode(layout, index, layout.accent ? this.materials.nodeAlt : this.materials.node));
    this.routes = this.createRoutes();
    this.links = createLinks(this.routes.length, this.materials.link);
    this.packets = Array.from({ length: PACKET_COUNT }, (_, index) => new Packet(index, this.routes.length, this.materials.packet));

    this.root.add(this.core, this.links, ...this.nodes.map((node) => node.mesh), ...this.packets.map((packet) => packet.mesh));
    this.update(0, 0);
  }

  get anchors() {
    return [this.core, ...LABELED_NODES.map((index) => this.nodes[index].mesh)];
  }

  update(elapsedSeconds, deltaSeconds) {
    this.core.rotation.set(0.45 + Math.sin(elapsedSeconds * 0.3) * 0.06, 0.6 + elapsedSeconds * 0.16, 0.12);
    this.nodes.forEach((node) => node.update(elapsedSeconds));
    this.packets.forEach((packet) => packet.update(deltaSeconds, this.routes));
    this.updateLinks();
  }

  applyPalette({ colors, values }) {
    this.materials.core.color.copy(colors.core);
    this.materials.node.color.copy(colors.node);
    this.materials.nodeAlt.color.copy(colors.nodeAlt);
    this.materials.link.color.copy(colors.link);
    this.materials.link.opacity = values.linkOpacity;
    this.materials.packet.color.copy(colors.packet);
  }

  createRoutes() {
    const coreRoutes = this.nodes.map((node) => [this.core.position, node.mesh.position]);
    const nodeRoutes = NODE_LINKS.map(([from, to]) => [this.nodes[from].mesh.position, this.nodes[to].mesh.position]);
    return coreRoutes.concat(nodeRoutes);
  }

  updateLinks() {
    const positions = this.links.geometry.attributes.position;

    this.routes.forEach(([from, to], index) => {
      positions.setXYZ(index * 2, from.x, from.y, from.z);
      positions.setXYZ(index * 2 + 1, to.x, to.y, to.z);
    });

    positions.needsUpdate = true;
  }
}

class ServiceNode {
  constructor({ position, size }, index, material) {
    this.mesh = createBlock(size, material);
    this.origin = new Vector3(...position);
    this.phase = index * 1.7;
    this.spin = index % 2 === 0 ? 1 : -1;
    this.mesh.position.copy(this.origin);
  }

  update(elapsedSeconds) {
    this.mesh.position.y = this.origin.y + Math.sin(elapsedSeconds * 0.55 + this.phase) * 0.12;
    this.mesh.rotation.set(this.phase + elapsedSeconds * 0.1 * this.spin, this.phase * 0.5 + elapsedSeconds * 0.13 * this.spin, 0);
  }
}

class Packet {
  constructor(index, routeCount, material) {
    this.mesh = new Mesh(PACKET_GEOMETRY, material);
    this.route = (index * 3) % routeCount;
    this.progress = (index * 0.37) % 1;
    this.forward = index % 2 === 0;
    this.speed = randomSpeed();
  }

  update(deltaSeconds, routes) {
    this.progress += deltaSeconds * this.speed;

    if (this.progress >= 1) {
      this.progress = 0;
      this.route = Math.floor(Math.random() * routes.length);
      this.forward = Math.random() < 0.5;
      this.speed = randomSpeed();
    }

    const [from, to] = routes[this.route];
    this.mesh.position.lerpVectors(this.forward ? from : to, this.forward ? to : from, this.progress);
  }
}

function createMaterials() {
  const node = new MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 });

  return {
    core: new MeshStandardMaterial({ roughness: 0.3, metalness: 0.08 }),
    node,
    nodeAlt: node.clone(),
    link: new LineBasicMaterial({ transparent: true, depthWrite: false }),
    packet: new MeshBasicMaterial({ toneMapped: false })
  };
}

function createBlock(size, material) {
  const mesh = new Mesh(new RoundedBoxGeometry(size, size, size, 5, size * 0.2), material);
  mesh.castShadow = true;
  mesh.userData.labelLift = size * 0.85;
  return mesh;
}

function createLinks(routeCount, material) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(routeCount * 6), 3));
  const links = new LineSegments(geometry, material);
  links.frustumCulled = false;
  return links;
}

function randomSpeed() {
  return 0.22 + Math.random() * 0.16;
}
