import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ViewId } from "./types";

export type Draw = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => void;

/** A canvas texture that can draw itself again after its state changes. */
export type LiveTexture = THREE.CanvasTexture & { redraw: () => void };

export function canvasTexture(
  width: number,
  height: number,
  draw: Draw,
  repeat?: [number, number],
): LiveTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");

  const texture = new THREE.CanvasTexture(canvas) as LiveTexture;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  texture.redraw = () => {
    draw(ctx, width, height);
    texture.needsUpdate = true;
  };
  texture.redraw();
  return texture;
}

export function imageTexture(src: string) {
  const texture = new THREE.TextureLoader().load(src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A lit surface. */
export function surface(
  color: string,
  roughness = 0.75,
  metalness = 0,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

/** A screen or sign that lights itself. */
export function screen(map: THREE.Texture, brightness = 1) {
  return new THREE.MeshBasicMaterial({
    map,
    color: new THREE.Color(brightness, brightness, brightness),
    toneMapped: false,
  });
}

export function lamp(color: string) {
  return new THREE.MeshBasicMaterial({ color, toneMapped: false });
}

type At = [x: number, y: number, z: number];

export function add<M extends THREE.Material>(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: M,
  at: At = [0, 0, 0],
  castShadow = true,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function box(
  parent: THREE.Object3D,
  size: [number, number, number],
  material: THREE.Material,
  at: At,
) {
  return add(parent, new THREE.BoxGeometry(...size), material, at);
}

export function roundedBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  radius: number,
  material: THREE.Material,
  at: At,
) {
  return add(parent, new RoundedBoxGeometry(...size, 4, radius), material, at);
}

export function plane<M extends THREE.Material>(
  parent: THREE.Object3D,
  size: [number, number],
  material: M,
  at: At,
) {
  return add(parent, new THREE.PlaneGeometry(...size), material, at, false);
}

export function speckle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  strength: number,
) {
  for (let i = 0; i < count; i += 1) {
    const tone = Math.random() < 0.5 ? "0,0,0" : "255,255,255";
    const size = 1 + Math.random() * 3;
    ctx.fillStyle = `rgba(${tone},${Math.random() * strength})`;
    ctx.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
}

/** Marks everything in a group as belonging to a camera, for clicks. */
export function belongsTo(view: ViewId, ...objects: THREE.Object3D[]) {
  objects.forEach((object) =>
    object.traverse((child) => {
      child.userData.view = view;
    }),
  );
}

/** Moves a value towards a target at the same pace on any frame rate. */
export function ease(current: number, target: number, amount: number) {
  return current + (target - current) * Math.min(1, amount);
}

export function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** What each object needs to know about the frame being drawn. */
export type Frame = {
  time: number;
  delta: number;
  view: ViewId;
  camera: THREE.PerspectiveCamera;
  /** Where the flashlight is pointing. */
  aim: THREE.Vector3;
  still: boolean;
};
