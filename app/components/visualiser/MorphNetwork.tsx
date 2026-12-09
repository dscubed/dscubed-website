"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import WordPoint from "./WordPointFront";

type Vec3 = [number, number, number];

// ─── The three looks ──────────────────────────────────────────────────────────

// 1. Neural network: the original word layout, every word joined to every other.
const NETWORK: Vec3[] = [
  [5.398126341474347, 12.104259447220764, 1.8080497581650483],
  [-1.981195477859582, 6.763470758628738, 9.060538942506216],
  [10.229667072486562, -0.15082564874835605, 0.2561293094734186],
  [-8.230095896621705, 1.0, -1.898982044488417],
  [4.982734172556226, -1.3711144563192816, 9.712204659786991],
  [-1.8230601053545095, 4.463904107174396, -7.883693960037585],
  [3.917340945751632, -7.609676182384553, 1.256398542081088],
  [-3.937883504745913, 13.061277763883474, -0.6022948786244067],
];

// 2. Cube: words on the eight corners, tilted so it reads as 3D straight away.
function cubeCorner(i: number): Vec3 {
  const h = 6.2;
  const x = i & 1 ? h : -h;
  const y = i & 2 ? h : -h;
  const z = i & 4 ? h : -h;
  const ty = (38 * Math.PI) / 180;
  const tx = (28 * Math.PI) / 180;
  const x1 = x * Math.cos(ty) + z * Math.sin(ty);
  const z1 = -x * Math.sin(ty) + z * Math.cos(ty);
  return [x1, y * Math.cos(tx) - z1 * Math.sin(tx), y * Math.sin(tx) + z1 * Math.cos(tx)];
}
// Which cube corner each word takes (front.json order), chosen so words move
// a short way from their network spots.
const WORD_CUBE_CORNER = [7, 5, 1, 2, 3, 0, 4, 6];

// 3. DSCubed logo, from the two paths in app/components/Logo.tsx (SVG units),
// extruded into a front and a back face so it has real depth.
const LOGO_PATHS: [number, number][][] = [
  [
    [111.282, 53.2729], [94.443, 62.9744], [94.443, 94.0229], [67.4986, 109.546],
    [40.557, 94.0229], [40.557, 62.9744], [67.4986, 47.4515], [67.4986, 28.0486],
    [23.7181, 53.2729], [23.7181, 103.724], [67.4986, 128.952], [111.282, 103.724],
  ],
  [
    [134.857, 117.309], [118.018, 107.607], [67.4986, 136.714], [16.9821, 107.607],
    [16.9821, 49.3928], [67.4986, 20.2857], [118.018, 49.3928], [134.857, 39.6914],
    [67.4986, 0.88], [0.143188, 39.6914], [0.143188, 117.309], [67.4986, 156.117],
  ],
];
// Logo corner (path, vertex) each word takes, in front.json order.
const WORD_LOGO_CORNER: [number, number][] = [
  [0, 7], [1, 11], [1, 7], [1, 0], [1, 8], [0, 3], [1, 10], [1, 9],
];
const LOGO_SCALE = 0.13;
const LOGO_DEPTH = 1.6;
// Camera looks from -z, so screen-right is -x; SVG y points down.
function logoPoint([x, y]: [number, number], z: number): Vec3 {
  return [-(x - 67.5) * LOGO_SCALE, -(y - 78.5) * LOGO_SCALE, z];
}

// ─── Timeline ─────────────────────────────────────────────────────────────────
// Hold each look, then morph to the next. It never rests mid-morph.
const HOLD = [7, 5, 5]; // network, cube, logo (seconds)
const MORPH = 1.6;
const CYCLE = HOLD[0] + HOLD[1] + HOLD[2] + 3 * MORPH;
const DRAW_DURATION = 1.0;
const LINE_OPACITY = 0.5;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Weights of [network, cube, logo] at time t into the cycle.
function weights(t: number): [number, number, number] {
  let u = t % CYCLE;
  const w: [number, number, number] = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    if (u < HOLD[k]) {
      w[k] = 1;
      return w;
    }
    u -= HOLD[k];
    if (u < MORPH) {
      const e = ease(u / MORPH);
      w[k] = 1 - e;
      w[(k + 1) % 3] = e;
      return w;
    }
    u -= MORPH;
  }
  w[0] = 1;
  return w;
}

// ─── Nodes and edges ──────────────────────────────────────────────────────────

type Node = { net: Vec3; cube: Vec3; logo: Vec3; word: number; back: boolean };

function buildModel() {
  const c = NETWORK.reduce((a, p) => [a[0] + p[0] / 8, a[1] + p[1] / 8, a[2] + p[2] / 8] as Vec3, [0, 0, 0] as Vec3);
  const nodes: Node[] = [];
  const front: number[][] = [];
  const back: number[][] = [];
  LOGO_PATHS.forEach((path, pi) => {
    front.push([]);
    back.push([]);
    path.forEach((pt, vi) => {
      const word = WORD_LOGO_CORNER.findIndex(([p, v]) => p === pi && v === vi);
      // Non-word nodes only exist in the logo; elsewhere they wait at the
      // centre, invisible.
      const net: Vec3 = word >= 0 ? [NETWORK[word][0] - c[0], NETWORK[word][1] - c[1], NETWORK[word][2] - c[2]] : [0, 0, 0];
      const cube: Vec3 = word >= 0 ? cubeCorner(WORD_CUBE_CORNER[word]) : [0, 0, 0];
      front[pi].push(nodes.length);
      nodes.push({ net, cube, logo: logoPoint(pt, -LOGO_DEPTH), word, back: false });
      back[pi].push(nodes.length);
      nodes.push({ net: [0, 0, 0], cube: [0, 0, 0], logo: logoPoint(pt, LOGO_DEPTH), word: -1, back: true });
    });
  });
  const wordNode: number[] = [];
  nodes.forEach((n, i) => {
    if (n.word >= 0) wordNode[n.word] = i;
  });
  const netEdges: [number, number][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) netEdges.push([wordNode[i], wordNode[j]]);
  const cubeEdges: [number, number][] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = WORD_CUBE_CORNER[i] ^ WORD_CUBE_CORNER[j];
      if (d === 1 || d === 2 || d === 4) cubeEdges.push([wordNode[i], wordNode[j]]);
    }
  const logoEdges: [number, number][] = [];
  for (let pi = 0; pi < LOGO_PATHS.length; pi++) {
    const n = LOGO_PATHS[pi].length;
    for (let k = 0; k < n; k++) {
      logoEdges.push([front[pi][k], front[pi][(k + 1) % n]]);
      logoEdges.push([back[pi][k], back[pi][(k + 1) % n]]);
      logoEdges.push([front[pi][k], back[pi][k]]);
    }
  }
  return { nodes, netEdges, cubeEdges, logoEdges };
}
const MODEL = buildModel();

// When the logo is showing it turns to face the viewer, with this slight tilt
// so its depth stays visible.
const LOGO_TILT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.32, 0));

export default function MorphNetwork({
  words,
  started,
  onComplete,
}: {
  words: string[];
  started: boolean;
  onComplete: () => void;
}) {
  const root = useRef<THREE.Group>(null);
  const wordRefs = useRef<(THREE.Group | null)[]>([]);
  const elapsed = useRef(0);
  const done = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const partsRef = useRef<{
    sets: THREE.LineSegments[];
    dots: THREE.Mesh[];
    pos: Vec3[];
    facing: THREE.Quaternion;
    desired: THREE.Quaternion;
  } | null>(null);

  useEffect(() => {
    const g = root.current;
    if (!g) return;
    const make = (count: number) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
      return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }));
    };
    const dotGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const sets = [make(MODEL.netEdges.length), make(MODEL.cubeEdges.length), make(MODEL.logoEdges.length)];
    const dots = MODEL.nodes.map(
      () => new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: "#c4c9d2", transparent: true, opacity: 0 })),
    );
    g.add(...sets, ...dots);
    partsRef.current = { sets, dots, pos: MODEL.nodes.map((n) => n.net), facing: new THREE.Quaternion(), desired: new THREE.Quaternion() };
    return () => {
      g.remove(...sets, ...dots);
      sets.forEach((s) => s.geometry.dispose());
      dotGeo.dispose();
      partsRef.current = null;
    };
  }, []);

  useFrame((_, delta) => {
    const g = root.current;
    const parts = partsRef.current;
    if (!g || !parts) return;

    if (started) elapsed.current += delta;
    if (started && !done.current && elapsed.current >= DRAW_DURATION) {
      done.current = true;
      onCompleteRef.current();
    }
    const draw = Math.min(1, elapsed.current / DRAW_DURATION);
    const [wNet, wCube, wLogo] = weights(Math.max(0, elapsed.current - DRAW_DURATION));

    // As the logo forms it turns to face the viewer. This eases in world space,
    // so a drag still turns it (no fighting the hand), and it settles back to
    // facing the viewer within a second or two of letting go.
    const parent = g.parent;
    if (parent) {
      const q = parts.facing;
      const desired = parts.desired.copy(parent.quaternion).slerp(LOGO_TILT, wLogo);
      q.copy(parent.quaternion).multiply(g.quaternion); // current world orientation
      q.slerp(desired, Math.min(1, delta * 2.5));
      g.quaternion.copy(parent.quaternion).invert().multiply(q);
    }

    MODEL.nodes.forEach((n, i) => {
      const p: Vec3 = [
        n.net[0] * wNet + n.cube[0] * wCube + n.logo[0] * wLogo,
        n.net[1] * wNet + n.cube[1] * wCube + n.logo[1] * wLogo,
        n.net[2] * wNet + n.cube[2] * wCube + n.logo[2] * wLogo,
      ];
      parts.pos[i] = p;
      const dot = parts.dots[i];
      dot.position.set(p[0], p[1], p[2]);
      (dot.material as THREE.MeshBasicMaterial).opacity = n.word >= 0 ? 0 : (n.back ? 0.35 : 0.8) * wLogo * wLogo;
      if (n.word >= 0) wordRefs.current[n.word]?.position.set(p[0], p[1], p[2]);
    });

    const edgeSets = [MODEL.netEdges, MODEL.cubeEdges, MODEL.logoEdges];
    const opac = [LINE_OPACITY * wNet, (LINE_OPACITY + 0.1) * wCube, (LINE_OPACITY + 0.15) * wLogo];
    parts.sets.forEach((seg, k) => {
      const arr = seg.geometry.attributes.position.array as Float32Array;
      edgeSets[k].forEach(([a, b], j) => {
        const A = parts.pos[a];
        const B = parts.pos[b];
        arr[j * 6] = A[0];
        arr[j * 6 + 1] = A[1];
        arr[j * 6 + 2] = A[2];
        arr[j * 6 + 3] = A[0] + (B[0] - A[0]) * draw;
        arr[j * 6 + 4] = A[1] + (B[1] - A[1]) * draw;
        arr[j * 6 + 5] = A[2] + (B[2] - A[2]) * draw;
      });
      seg.geometry.attributes.position.needsUpdate = true;
      (seg.material as THREE.LineBasicMaterial).opacity = opac[k];
    });
  });

  return (
    <group ref={root}>
      {words.slice(0, 8).map((w, i) => (
        <group
          key={w}
          ref={(el) => {
            wordRefs.current[i] = el;
          }}
          position={MODEL.nodes.find((n) => n.word === i)?.net ?? [0, 0, 0]}
        >
          <WordPoint word={w} position={[0, 0, 0]} />
        </group>
      ))}
    </group>
  );
}
