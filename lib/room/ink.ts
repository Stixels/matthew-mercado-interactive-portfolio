import * as THREE from "three";
import { canvasTexture, ease, type Frame } from "./kit";
import { KIOSK_Z } from "./shell";
import type { RoomFonts, ViewId } from "./types";

type Pen = {
  write: (text: string, x: number, y: number, size: number) => void;
  underline: (x: number, y: number, length: number) => void;
};

type Note = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  views: ViewId[];
  found: boolean;
};

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// The ink only shows inside the flashlight's cone. Once found, it keeps a
// faint glow. With the room lights on it reads as plain blue marker.
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 torch;
  uniform vec3 direction;
  uniform float outer;
  uniform float inner;
  uniform float found;
  uniform float day;
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    float stroke = texture2D(map, vUv).a;
    float halo = textureLod(map, vUv, 3.5).a;
    float lit = smoothstep(
      outer, inner, dot(normalize(vWorld - torch), direction)
    );
    vec3 ink = mix(vec3(0.9, 0.975, 1.25), vec3(0.14, 0.28, 0.85), day);
    float strength = clamp(lit + found * 0.42 + day * found, 0.0, 1.0);
    float shape = clamp(stroke + halo * 0.55 * (1.0 - day), 0.0, 1.0);
    gl_FragColor = vec4(
      mix(vec3(0.35, 0.42, 1.0), ink, stroke), shape * strength
    );
  }
`;

/** The hints handwritten on the walls and floor. */
export function buildInk(
  scene: THREE.Scene,
  rightWall: THREE.Group,
  fonts: RoomFonts,
) {
  const shared = {
    torch: { value: new THREE.Vector3() },
    direction: { value: new THREE.Vector3(0, 0, -1) },
    outer: { value: 0.95 },
    inner: { value: 0.985 },
    day: { value: 0 },
  };
  const notes: Note[] = [];

  const note = (
    parent: THREE.Object3D,
    [width, height]: [number, number],
    at: [number, number, number],
    views: ViewId[],
    draw: (pen: Pen) => void,
    rotation?: [number, number, number],
  ) => {
    const texture = canvasTexture(width * 1000, height * 1000, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ctx.strokeStyle = "#ffffff";
      ctx.lineCap = "round";
      draw({
        write(text, x, y, size) {
          ctx.font = `700 ${size}px ${fonts.hand}`;
          ctx.fillText(text, x, y);
        },
        underline(x, y, length) {
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + length / 2, y + 30, x + length, y - 10);
          ctx.stroke();
        },
      });
    });
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { ...shared, map: { value: texture }, found: { value: 0 } },
        vertexShader,
        fragmentShader,
      }),
    );
    mesh.renderOrder = 5;
    mesh.position.set(...at);
    if (rotation) mesh.rotation.set(...rotation);
    parent.add(mesh);
    notes.push({ mesh, views, found: false });
  };

  note(scene, [1.3, 0.36], [1.36, 1.3, -2.975], ["clock"], (pen) => {
    pen.write("This door only opens at midnight.", 30, 120, 112);
    pen.write("7,900+ live games, 99.95% uptime", 150, 240, 82);
  });
  note(scene, [1.3, 0.5], [-0.62, 2.28, -2.985], ["arcade"], (pen) => {
    pen.write("It can lose.", 90, 150, 170);
    pen.write("It just doesn’t, much.", 90, 300, 150);
    pen.write("2.42M games of practice", 90, 420, 96);
  });
  note(rightWall, [1.3, 0.32], [KIOSK_Z, 2.5, 0.02], ["kiosk"], (pen) => {
    pen.write("Something stuck? Tell them.", 60, 130, 124);
    pen.write("1 script tag, free, open source", 150, 240, 84);
  });
  note(scene, [0.98, 0.62], [2.45, 2.2, -2.985], ["cabinet"], (pen) => {
    pen.write("Don’t bother", 110, 170, 170);
    pen.write("with this one.", 110, 310, 150);
    pen.write("3 of 4 production MCP servers", 110, 440, 76);
  });
  note(
    scene,
    [1.9, 0.72],
    [0.35, 0.012, -0.42],
    [],
    (pen) => {
      pen.write("Four locks. Four favors.", 180, 260, 215);
      pen.write("Start by signing in.", 420, 440, 160);
      pen.underline(190, 310, 1500);
    },
    [-Math.PI / 2, 0, -0.42],
  );

  const position = new THREE.Vector3();

  return {
    shared,
    tick({ delta, view }: Frame, visitorIsAiming: boolean) {
      notes.forEach((entry) => {
        if (
          visitorIsAiming &&
          !entry.found &&
          (view === "room" || entry.views.includes(view))
        ) {
          entry.mesh.getWorldPosition(position);
          position.sub(shared.torch.value).normalize();
          entry.found = position.dot(shared.direction.value) > 0.984;
        }
        const glow = entry.mesh.material.uniforms.found;
        glow.value = ease(glow.value, entry.found ? 1 : 0, delta * 3);
      });
    },
  };
}
