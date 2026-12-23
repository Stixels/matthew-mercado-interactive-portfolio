import * as THREE from "three";
import {
  add,
  belongsTo,
  box,
  canvasTexture,
  lamp,
  plane,
  roundedBox,
  screen,
  surface,
  wrapAngle,
  type Frame,
} from "./kit";
import { KIOSK_Z } from "./shell";
import type { RoomFonts } from "./types";

type Hat = "bow" | "beanie" | "tuft" | "cap" | "top";

type Order = {
  color: string;
  radius: number;
  hat: Hat;
  asks: string;
  sign: [headline: string, detail: string];
  leavesWith: string;
};

const ORDERS: Order[] = [
  {
    color: "#ff7fb0",
    radius: 0.185,
    hat: "bow",
    asks: "How do I export a PDF?",
    sign: ["Answered from your docs", "with a link to the exact section"],
    leavesWith: "Guide",
  },
  {
    color: "#12a06a",
    radius: 0.215,
    hat: "beanie",
    asks: "I was charged twice.",
    sign: ["Passed to a person", "who replies from Discord"],
    leavesWith: "Refunded",
  },
  {
    color: "#ff8b2b",
    radius: 0.175,
    hat: "tuft",
    asks: "My calendar went blank.",
    sign: ["Filed as one ticket", "with 3 others who saw it"],
    leavesWith: "Fixed",
  },
  {
    color: "#1b9be0",
    radius: 0.23,
    hat: "cap",
    asks: "Could it have a dark mode?",
    sign: ["Sent as an idea", "and they’ll hear if it ships"],
    leavesWith: "Noted",
  },
  {
    color: "#8ed11f",
    radius: 0.19,
    hat: "top",
    asks: "Can my coworker see this?",
    sign: ["Answered from your docs", "with a link to the exact section"],
    leavesWith: "Guide",
  },
];

/** How many people are ahead of the visitor. */
const AHEAD_OF_YOU = 3;
const WAY_OUT: [number, number][] = [
  [1.98, -0.55],
  [2.12, 0.35],
  [1.9, 1.9],
];
const slot = (index: number): [number, number] => [
  2.22 - 0.47 * index,
  -0.98 - 0.03 * index,
];

type Customer = Order & {
  group: THREE.Group;
  body: THREE.Group;
  eyes: THREE.Mesh[];
  placard: THREE.Group;
  place: number;
  state: "waiting" | "asking" | "leaving";
  timer: number;
  /** Seconds the question stays up. */
  patience: number;
  answered: boolean;
  leg: number;
  yaw: number;
  phase: number;
};

/** Wicket's kiosk, and the line of people waiting at it. */
export function buildKiosk(
  scene: THREE.Scene,
  rightWall: THREE.Group,
  fonts: RoomFonts,
  still: boolean,
) {
  const red = surface("#d92e1c", 0.6);
  const white = surface("#fbfaf7", 0.5);
  const navy = surface("#1b1340", 0.55);
  const yellow = surface("#ffc62b", 0.8);
  const eyeWhite = lamp("#ffffff");

  const kiosk = new THREE.Group();
  kiosk.position.set(KIOSK_Z, 0, 0);
  rightWall.add(kiosk);

  plane(kiosk, [1.7, 2.36], yellow, [0, 1.18, 0.012]);
  roundedBox(kiosk, [1.3, 0.86, 0.42], 0.012, red, [0, 0.43, 0.21]);
  roundedBox(kiosk, [1.42, 0.055, 0.54], 0.02, white, [0, 0.885, 0.24]);
  for (const x of [-0.565, 0.565]) {
    roundedBox(kiosk, [0.17, 0.86, 0.36], 0.01, red, [x, 1.33, 0.18]);
  }
  box(kiosk, [1.3, 0.14, 0.36], surface("#c42a1c", 0.55), [0, 1.7, 0.18]);

  const sky = surface("#bfe4ff", 0.9, 0, {
    emissive: "#7fc0ee",
    emissiveIntensity: 0.3,
  });
  plane(kiosk, [1, 0.9], sky, [0, 1.3, -0.28]);
  for (const x of [-0.49, 0.49]) {
    box(kiosk, [0.02, 0.9, 0.3], sky, [x, 1.3, -0.14]);
  }
  for (const y of [0.88, 1.74]) {
    box(kiosk, [1, 0.02, 0.3], sky, [0, y, -0.14]);
  }

  // Awning: sloped stripes, each ending in a scallop.
  const stripes = 9;
  const stripe = 1.48 / stripes;
  const slope = 0.42;
  const reach = 0.42;
  const scallop = new THREE.Shape();
  scallop.moveTo(-stripe / 2, 0);
  scallop.lineTo(-stripe / 2, -0.07);
  scallop.absarc(0, -0.07, stripe / 2, Math.PI, Math.PI * 2, false);
  scallop.lineTo(stripe / 2, 0);
  const scallopGeometry = new THREE.ExtrudeGeometry(scallop, {
    depth: 0.012,
    bevelEnabled: false,
    curveSegments: 16,
  });
  for (let index = 0; index < stripes; index += 1) {
    const cloth = index % 2 ? white : red;
    const x = -0.74 + stripe * (index + 0.5);
    box(kiosk, [stripe, 0.014, reach], cloth, [x, 1.8, 0.36]).rotation.x =
      slope;
    add(kiosk, scallopGeometry, cloth, [
      x,
      1.8 - (Math.sin(slope) * reach) / 2,
      0.36 + (Math.cos(slope) * reach) / 2 - 0.006,
    ]);
  }

  let sign: [string, string] = ["Next, please", ""];
  const signTexture = canvasTexture(1000, 240, (ctx, width, height) => {
    const [headline, detail] = sign;
    ctx.fillStyle = "#1b1340";
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffc62b";
    let size = 98;
    do {
      ctx.font = `400 ${size}px ${fonts.kioskSign}`;
      size -= 3;
    } while (size > 40 && ctx.measureText(headline).width > width - 70);
    ctx.fillText(headline, width / 2, detail ? 116 : 150);
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 50px ${fonts.kioskText}`;
    ctx.fillText(detail, width / 2, 192);
  });
  const show = (headline: string, detail = "") => {
    sign = [headline, detail];
    signTexture.redraw();
  };
  roundedBox(kiosk, [1.22, 0.34, 0.07], 0.03, navy, [0, 2.08, 0.2]);
  plane(kiosk, [1.14, 0.274], screen(signTexture), [0, 2.08, 0.238]);

  roundedBox(kiosk, [0.54, 0.16, 0.05], 0.078, yellow, [0, 0.6, 0.425]);
  plane(
    kiosk,
    [0.44, 0.11],
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: canvasTexture(880, 220, (ctx, width) => {
        ctx.fillStyle = "#1b1340";
        ctx.font = `600 128px ${fonts.kioskText}`;
        ctx.textAlign = "center";
        ctx.fillText("Next, please", width / 2, 150);
      }),
    }),
    [0, 0.6, 0.453],
  );

  const addEyes = (parent: THREE.Object3D, radius: number) =>
    [-1, 1].map((side) =>
      add(
        parent,
        new THREE.CapsuleGeometry(radius * 0.09, radius * 0.17, 6, 14),
        eyeWhite,
        [side * radius * 0.24, radius * 0.12, radius * 0.95],
        false,
      ),
    );

  const clerk = new THREE.Group();
  clerk.position.set(0, 1.17, 0.02);
  kiosk.add(clerk);
  add(
    clerk,
    new THREE.SphereGeometry(0.27, 48, 32),
    surface("#4f46e5", 0.35, 0.05, {
      emissive: "#3a30d0",
      emissiveIntensity: 0.4,
    }),
  );
  const clerkEyes = addEyes(clerk, 0.27);
  belongsTo("kiosk", kiosk);

  const outside = new THREE.PointLight("#ffe6bd", 1.5, 2.8, 2);
  outside.position.set(2.05, 1.75, KIOSK_Z);
  scene.add(outside);
  const inside = new THREE.PointLight("#fff1d0", 0.8, 1, 2);
  inside.position.set(0, 1.55, 0.2);
  kiosk.add(inside);

  const dome = (radius: number, reachDown: number) =>
    new THREE.SphereGeometry(
      radius * 1.04,
      32,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * reachDown,
    );
  const hats: Record<Hat, (head: THREE.Group, r: number) => void> = {
    tuft(head, r) {
      for (const lean of [-0.5, 0, 0.5]) {
        add(head, new THREE.CapsuleGeometry(r * 0.11, r * 0.26, 6, 12), navy, [
          Math.sin(lean) * r * 0.34,
          r * (1.1 - Math.abs(lean) * 0.12),
          0,
        ]).rotation.z = -lean;
      }
    },
    cap(head, r) {
      add(head, dome(r, 0.36), navy, [0, r * 0.02, 0]).rotation.x = -0.12;
      add(
        head,
        new THREE.CylinderGeometry(r * 0.62, r * 0.62, r * 0.07, 28),
        navy,
        [0, r * 0.5, r * 0.66],
      ).rotation.x = 0.12;
    },
    beanie(head, r) {
      add(head, dome(r, 0.34), red, [0, r * 0.04, 0]);
      add(head, new THREE.TorusGeometry(r * 0.88, r * 0.12, 12, 36), white, [
        0,
        r * 0.55,
        0,
      ]).rotation.x = Math.PI / 2;
      add(head, new THREE.SphereGeometry(r * 0.17, 16, 12), white, [
        0,
        r * 1.16,
        0,
      ]);
    },
    top(head, r) {
      const ring = (radius: number, height: number) =>
        new THREE.CylinderGeometry(r * radius, r * radius, r * height, 28);
      add(head, ring(0.72, 0.08), navy, [0, r * 0.9, 0]);
      add(head, ring(0.44, 0.56), navy, [0, r * 1.2, 0]);
      add(head, ring(0.455, 0.14), red, [0, r * 1.02, 0]);
    },
    bow(head, r) {
      for (const side of [-1, 1]) {
        add(head, new THREE.ConeGeometry(r * 0.26, r * 0.44, 4), red, [
          side * r * 0.26,
          r * 1.04,
          0,
        ]).rotation.z = (side * Math.PI) / 2;
      }
      add(head, new THREE.SphereGeometry(r * 0.12, 14, 10), white, [
        0,
        r * 1.04,
        r * 0.04,
      ]);
    },
  };

  const customers = ORDERS.map((order, index): Customer => {
    const { radius } = order;
    const group = new THREE.Group();
    const [x, z] = slot(index);
    group.position.set(x, radius, z);
    scene.add(group);
    const body = new THREE.Group();
    group.add(body);
    add(
      body,
      new THREE.SphereGeometry(radius, 36, 24),
      surface(order.color, 0.42, 0.02, {
        emissive: order.color,
        emissiveIntensity: 0.1,
      }),
    );
    const eyes = addEyes(body, radius);
    hats[order.hat](body, radius);

    const placard = new THREE.Group();
    placard.position.set(0, -radius * 0.42, radius * 1.02);
    placard.rotation.set(0.12, 0, 0.08);
    placard.visible = false;
    body.add(placard);
    const width = 0.07 + order.leavesWith.length * 0.026;
    roundedBox(placard, [width, 0.095, 0.012], 0.006, navy, [0, 0, 0]);
    plane(
      placard,
      [width - 0.014, 0.081],
      surface("#ffffff", 0.7, 0, {
        map: canvasTexture(
          Math.round((width - 0.014) * 2000),
          162,
          (ctx, w, h) => {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = "#1b1340";
            ctx.font = `700 88px ${fonts.kioskText}`;
            ctx.textAlign = "center";
            ctx.fillText(order.leavesWith, w / 2, 110);
          },
        ),
      }),
      [0, 0, 0.007],
    );
    belongsTo("kiosk", group);

    return {
      ...order,
      group,
      body,
      eyes,
      placard,
      place: index,
      state: "waiting",
      timer: 0,
      patience: 2.7,
      answered: false,
      leg: 0,
      yaw: Math.PI / 2,
      phase: index * 1.7,
    };
  });

  let speech = "";
  const bubbleTexture = canvasTexture(1000, 260, (ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    if (!speech) return;
    ctx.font = `600 74px ${fonts.kioskText}`;
    const bubble = ctx.measureText(speech).width + 110;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(width / 2 - bubble / 2, 30, bubble, 150, 64);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(560, 170);
    ctx.lineTo(640, 170);
    ctx.lineTo(636, 232);
    ctx.fill();
    ctx.fillStyle = "#1b1340";
    ctx.textAlign = "center";
    ctx.fillText(speech, width / 2, 132);
  });
  const bubble = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.208),
    new THREE.MeshBasicMaterial({
      map: bubbleTexture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  bubble.renderOrder = 6;
  bubble.visible = false;
  scene.add(bubble);
  const speak = (text: string) => {
    speech = text;
    bubbleTexture.redraw();
    bubble.visible = true;
  };

  /** Where the clerk looks while helping somebody, or null when idle. */
  let helping: THREE.Vector3 | null = null;
  let helped = 0;
  let quietUntil = 0;
  let staringUntil = 0;
  let cheeringUntil = 0;

  const serve = (patience: number) => {
    const next = customers.find(
      ({ place, state }) => place === 0 && state === "waiting",
    );
    if (helping || !next) return false;
    next.state = "asking";
    next.timer = 0;
    next.patience = patience;
    helping = next.group.position;
    show("Next, please");
    speak(next.asks);
    return true;
  };

  const updateAsking = (customer: Customer, frame: Frame) => {
    const { position } = customer.group;
    const close = frame.view === "kiosk";
    bubble.position.set(
      position.x - (close ? 0.34 : 0.3),
      0.7 + customer.radius * 0.5,
      position.z + (close ? -0.1 : 0.02),
    );
    bubble.quaternion.copy(frame.camera.quaternion);
    bubble.scale.setScalar(
      (close ? 1 : 1.35) * (0.6 + 0.4 * Math.min(1, customer.timer * 6)),
    );
    if (!customer.answered && customer.timer > customer.patience * 0.36) {
      customer.answered = true;
      show(...customer.sign);
    }
    if (customer.timer <= customer.patience) return;

    customer.state = "leaving";
    customer.answered = false;
    customer.placard.visible = true;
    bubble.visible = false;
    helping = null;
    quietUntil = frame.time + 5200;
    customers.forEach((other) => {
      if (other.state === "waiting") other.place -= 1;
    });
  };

  const rejoin = (customer: Customer) => {
    const [x, z] = slot(customers.length);
    customer.leg = 0;
    customer.state = "waiting";
    customer.place = customers.length - 1;
    customer.placard.visible = false;
    customer.group.position.x = x;
    customer.group.position.z = z;
    customer.group.scale.setScalar(0.01);
  };

  const updateCustomer = (customer: Customer, frame: Frame) => {
    const { time, delta, camera, aim, view } = frame;
    const { group, body, radius, phase } = customer;
    const { position } = group;
    customer.timer += delta;
    if (customer.state === "asking") updateAsking(customer, frame);

    let [x, z] =
      customer.state === "leaving"
        ? WAY_OUT[customer.leg]
        : slot(customer.place);
    if (
      customer.state === "leaving" &&
      Math.hypot(x - position.x, z - position.z) < 0.06
    ) {
      if (customer.leg < WAY_OUT.length - 1) customer.leg += 1;
      else rejoin(customer);
      [x, z] = [position.x, position.z];
    }

    const dx = x - position.x;
    const dz = z - position.z;
    const distance = Math.hypot(dx, dz);
    const moving = distance > 0.012;
    if (moving) {
      const step = Math.min(distance, 1.25 * delta) / distance;
      position.x += dx * step;
      position.z += dz * step;
    }

    const bounce = (period: number, height: number) =>
      Math.abs(Math.sin(time / period + phase)) * height;
    let hop = 0;
    if (cheeringUntil > time) hop = bounce(130, 0.2);
    else if (moving) hop = bounce(95, 0.075);
    else if (!still) hop = Math.max(0, Math.sin(time / 700 + phase)) * 0.008;
    position.y = radius + hop;
    body.scale.set(1 - hop * 0.6, 1 + hop * 1.1, 1 - hop * 0.6);
    group.scale.setScalar(Math.min(1, group.scale.x + delta * 2.5));

    // They watch the counter, glance at the camera, and turn to the light.
    const toCamera = Math.atan2(
      camera.position.x - position.x,
      camera.position.z - position.z,
    );
    const inTheLight =
      Math.hypot(aim.x - position.x, aim.y - radius, aim.z - position.z) < 0.75;
    const close = view === "kiosk";
    let facing: number;
    if (
      staringUntil > time ||
      cheeringUntil > time ||
      (!moving && inTheLight) ||
      (customer.state === "leaving" && close)
    ) {
      facing = toCamera;
    } else if (moving && distance > 0.05) {
      facing = Math.atan2(dx, dz);
    } else {
      facing = Math.atan2(
        (3 - position.x) * 0.55 +
          (camera.position.x - position.x) * (close ? 0.3 : 0.17),
        (KIOSK_Z - position.z) * 0.5 +
          (camera.position.z - position.z) * (close ? 0.42 : 0.24),
      );
    }
    customer.yaw += wrapAngle(facing - customer.yaw) * Math.min(1, delta * 9);
    body.rotation.y = customer.yaw;
    const blink = (time + phase * 900) % 3900 < 120 ? 0.12 : 1;
    customer.eyes.forEach((eye) => {
      eye.scale.y = blink;
    });
  };

  const gaze = new THREE.Vector3();

  return {
    show,
    speak,
    get helped() {
      return helped;
    },
    get peopleAhead() {
      return Math.max(0, AHEAD_OF_YOU - helped);
    },
    skipTheWait() {
      helped = AHEAD_OF_YOU;
    },
    /** Serves whoever is next, quickly, because the visitor asked. */
    serveNext() {
      if (!serve(1.35)) return false;
      helped += 1;
      return true;
    },
    get busy() {
      return helping !== null;
    },
    cutTheLine(time: number) {
      staringUntil = time + 2300;
      show("There’s a line.");
    },
    /** The visitor's own turn, from just off camera. */
    askFromCamera(text: string, camera: THREE.Camera) {
      helping = new THREE.Vector3(1.6, 0.4, 0.2);
      show("Next, please");
      speak(text);
      bubble.position.set(1.75, 0.98, -0.35);
      bubble.quaternion.copy(camera.quaternion);
      bubble.scale.setScalar(1);
    },
    finishHelping(time: number) {
      helping = null;
      bubble.visible = false;
      cheeringUntil = time + 2600;
      quietUntil = time + 9200;
    },
    tick(frame: Frame) {
      const { time, view, camera, aim } = frame;
      // The line moves by itself while someone is looking at the whole room.
      if (!still && view === "room" && time > quietUntil) serve(2.7);
      customers.forEach((customer) => updateCustomer(customer, frame));

      gaze.copy(helping ?? aim).lerp(camera.position, helping ? 0.25 : 0.55);
      clerk.lookAt(gaze);
      clerk.position.y = 1.17 + Math.sin(time / 900) * 0.006;
      const blink = time % 4200 < 130 ? 0.12 : 1;
      clerkEyes.forEach((eye) => {
        eye.scale.y = blink;
      });
    },
  };
}
