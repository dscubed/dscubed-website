"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import WordPoint from "./WordPointFront";
import { resetTitlePhase, setTitlePhase } from "@/app/components/home/heroSync";

type Vec3 = [number, number, number];

// The hero cycles through three looks: a neural-network web, two nested
// cubes, and the DSCubed logo. The logo is two nested hexagons, which is what
// a cube looks like seen corner-on, so the cubes turn corner-on and their
// outlines settle into the logo.

// ─── Network ──────────────────────────────────────────────────────────────────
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
const NET_CENTER: Vec3 = NETWORK.reduce(
  (a, p) => [a[0] + p[0] / 8, a[1] + p[1] / 8, a[2] + p[2] / 8] as Vec3,
  [0, 0, 0] as Vec3,
);

// ─── Logo (from the two paths in app/components/Logo.tsx, SVG units) ─────────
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
const LOGO_SCALE = 0.13;
// Camera looks from -z, so screen-right is -x; SVG y points down.
function logoPoint([x, y]: [number, number]): Vec3 {
  return [-(x - 67.5) * LOGO_SCALE, -(y - 78.5) * LOGO_SCALE, 0];
}

// ─── Cubes ────────────────────────────────────────────────────────────────────
// Sizes chosen so each cube's corner-on outline matches a logo hexagon:
// outline radius = 1.633 x half-size.
const OUTER_H = (77.6 * LOGO_SCALE) / 1.633;
const INNER_H = (50.5 * LOGO_SCALE) / 1.633;
const corner = (i: number, h: number): Vec3 => [i & 1 ? h : -h, i & 2 ? h : -h, i & 4 ? h : -h];

// Corner-on orientation: the cube diagonal points at the camera and one
// outline corner points straight up, like the logo.
const Q_ISO = (() => {
  const d = new THREE.Vector3(1, 1, 1).normalize();
  const up = new THREE.Vector3(-2, 4, -2).normalize(); // corner (-,+,-) off the diagonal
  const side = new THREE.Vector3().crossVectors(up, d);
  const from = new THREE.Matrix4().makeBasis(side, up, d);
  // Target: outline corner up (+y), diagonal toward the camera (-z).
  const to = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, -1),
  );
  const m = to.multiply(from.transpose());
  return new THREE.Quaternion().setFromRotationMatrix(m);
})();

// Which outer-cube corner each word sits on (front.json order).
const WORD_CUBE_CORNER = [7, 5, 1, 2, 3, 0, 4, 6];

// ─── Nodes ────────────────────────────────────────────────────────────────────
// Each node has a network position, a position in the cube frame (rotated each
// frame), and a logo position. Logo-only nodes ride on their nearest cube
// corner until the logo forms, then slide out to their place.
type Node = {
  net: Vec3;
  cube: Vec3;
  logo: Vec3;
  word: number; // index into words, or -1
  inCube: boolean; // visible as a cube corner
};

function buildModel() {
  const nodes: Node[] = [];
  const outer: number[] = [];
  const inner: number[] = [];
  for (let i = 0; i < 8; i++) {
    const w = WORD_CUBE_CORNER.indexOf(i);
    outer.push(nodes.length);
    nodes.push({
      net: [NETWORK[w][0] - NET_CENTER[0], NETWORK[w][1] - NET_CENTER[1], NETWORK[w][2] - NET_CENTER[2]],
      cube: corner(i, OUTER_H),
      logo: [0, 0, 0],
      word: w,
      inCube: true,
    });
  }
  for (let i = 0; i < 8; i++) {
    inner.push(nodes.length);
    nodes.push({ net: [0, 0, 0], cube: corner(i, INNER_H), logo: [0, 0, 0], word: -1, inCube: true });
  }

  // Match logo vertices to cube corners as seen corner-on.
  const seen = (n: Node) => new THREE.Vector3(...n.cube).applyQuaternion(Q_ISO);
  const logoVerts = LOGO_PATHS.map((path) => path.map(logoPoint));
  const vertNode: number[][] = logoVerts.map((p) => p.map(() => -1));
  const claim = (cands: number[], pi: number) => {
    for (const ni of cands) {
      const s = seen(nodes[ni]);
      if (Math.hypot(s.x, s.y) < 1) continue; // diagonal corners, handled below
      let best = -1;
      let bestD = Infinity;
      logoVerts[pi].forEach((v, vi) => {
        const d = Math.hypot(v[0] - s.x, v[1] - s.y);
        if (vertNode[pi][vi] < 0 && d < bestD) {
          bestD = d;
          best = vi;
        }
      });
      vertNode[pi][best] = ni;
      nodes[ni].logo = logoVerts[pi][best];
    }
  };
  claim(outer, 1);
  claim(inner, 0);
  // The two corners on each cube's diagonal sit at the centre when corner-on;
  // send them to the inner shape's top/bottom and side notches.
  const diag = (cands: number[], targets: [number, number][]) => {
    const ds = cands.filter((ni) => Math.hypot(seen(nodes[ni]).x, seen(nodes[ni]).y) < 1);
    ds.sort((a, b) => seen(nodes[a]).z - seen(nodes[b]).z);
    ds.forEach((ni, k) => {
      const [pi, vi] = targets[k];
      vertNode[pi][vi] = ni;
      nodes[ni].logo = logoVerts[pi][vi];
    });
  };
  diag(outer, [[0, 6], [0, 3]]);
  diag(inner, [[0, 5], [0, 2]]);
  // Remaining logo vertices: ride on the nearest cube corner.
  const all = [...outer, ...inner];
  logoVerts.forEach((path, pi) =>
    path.forEach((v, vi) => {
      if (vertNode[pi][vi] >= 0) return;
      let near = all[0];
      let nd = Infinity;
      for (const ni of all) {
        const s = seen(nodes[ni]);
        const d = Math.hypot(v[0] - s.x, v[1] - s.y);
        if (d < nd) {
          nd = d;
          near = ni;
        }
      }
      vertNode[pi][vi] = nodes.length;
      nodes.push({ net: [0, 0, 0], cube: nodes[near].cube, logo: v, word: -1, inCube: false });
    }),
  );

  const netEdges: [number, number][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) netEdges.push([outer[i], outer[j]]);
  const cubeEdges: [number, number][] = [];
  for (const set of [outer, inner])
    for (let i = 0; i < 8; i++)
      for (let j = i + 1; j < 8; j++) {
        const d = i ^ j;
        if (d === 1 || d === 2 || d === 4) cubeEdges.push([set[i], set[j]]);
      }
  const logoEdges: [number, number][] = [];
  vertNode.forEach((ids) => ids.forEach((a, k) => logoEdges.push([a, ids[(k + 1) % ids.length]])));
  return { nodes, netEdges, cubeEdges, logoEdges };
}
const MODEL = buildModel();

// ─── Timeline ─────────────────────────────────────────────────────────────────
const HOLD = { net: 3.5, cube: 3.5, logo: 4.5 }; // short holds so visitors see the morph within seconds
const T_NET_CUBE = 1.6;
const T_CUBE_LOGO = 2.6;
const T_LOGO_NET = 1.6;
const CYCLE = HOLD.net + T_NET_CUBE + HOLD.cube + T_CUBE_LOGO + HOLD.logo + T_LOGO_NET;
const DRAW_DURATION = 1.0;
const LINE_OPACITY = 0.5;
const CUBE_TILT = 0.5;
const CUBE_SPIN = 0.35; // rad/s while the cubes are showing

const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

type Frame = {
  wNet: number;
  wCube: number;
  wLogo: number;
  iso: number; // how far the cubes have turned corner-on
  face: number; // how far the whole shape has turned to face the viewer
  cubeTime: number; // seconds of cube spin so far
};

// Title phase on the same clock: highlight just before the cubes turn,
// condense into DS³ as they become the logo, unfold as it breaks apart.
const LOGO_START = HOLD.net + T_NET_CUBE + HOLD.cube;
const NET_START = LOGO_START + T_CUBE_LOGO + HOLD.logo;
function titleAt(t: number) {
  const u = t % CYCLE;
  if (u < LOGO_START - 1.0) return { phase: 0 as const, unfolding: false };
  if (u < LOGO_START + 0.5) return { phase: 1 as const, unfolding: false };
  if (u < NET_START) return { phase: 2 as const, unfolding: false };
  if (u < NET_START + T_LOGO_NET * 0.7) return { phase: 1 as const, unfolding: true };
  return { phase: 0 as const, unfolding: false };
}

function frameAt(t: number): Frame {
  let u = t % CYCLE;
  const f: Frame = { wNet: 0, wCube: 0, wLogo: 0, iso: 0, face: 0, cubeTime: 0 };
  if (u < HOLD.net) return { ...f, wNet: 1 };
  u -= HOLD.net;
  if (u < T_NET_CUBE) {
    const e = ease(u / T_NET_CUBE);
    return { ...f, wNet: 1 - e, wCube: e };
  }
  u -= T_NET_CUBE;
  if (u < HOLD.cube) return { ...f, wCube: 1, cubeTime: u };
  u -= HOLD.cube;
  if (u < T_CUBE_LOGO) {
    const p = u / T_CUBE_LOGO;
    const turn = ease(p / 0.65); // first: turn corner-on and face the viewer
    const slide = ease((p - 0.5) / 0.5); // then: edges settle into the logo
    return { ...f, wCube: 1 - slide, wLogo: slide, iso: turn, face: turn, cubeTime: HOLD.cube };
  }
  u -= T_CUBE_LOGO;
  if (u < HOLD.logo) return { ...f, wLogo: 1, iso: 1, face: 1 };
  u -= HOLD.logo;
  const e = ease(u / T_LOGO_NET);
  return { ...f, wLogo: 1 - e, wNet: e, iso: 1, face: 1 - e };
}

// Logo faces the viewer with a slight tilt so it never reads as flat.
const LOGO_TILT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, -0.28, 0));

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
  // Each visit starts the sequence fresh, title included.
  useEffect(() => {
    resetTitlePhase();
    return resetTitlePhase;
  }, []);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const partsRef = useRef<{
    sets: THREE.LineSegments[];
    dots: THREE.Mesh[];
    pos: Vec3[];
    tmp: { q: THREE.Quaternion; desired: THREE.Quaternion; spin: THREE.Quaternion; cube: THREE.Quaternion; v: THREE.Vector3 };
  } | null>(null);

  useEffect(() => {
    const g = root.current;
    if (!g) return;
    const make = (count: number) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
      return new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }),
      );
    };
    const dotGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const sets = [make(MODEL.netEdges.length), make(MODEL.cubeEdges.length), make(MODEL.logoEdges.length)];
    const dots = MODEL.nodes.map(
      () => new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: "#c4c9d2", transparent: true, opacity: 0 })),
    );
    g.add(...sets, ...dots);
    partsRef.current = {
      sets,
      dots,
      pos: MODEL.nodes.map((n) => n.net),
      tmp: {
        q: new THREE.Quaternion(),
        desired: new THREE.Quaternion(),
        spin: new THREE.Quaternion(),
        cube: new THREE.Quaternion(),
        v: new THREE.Vector3(),
      },
    };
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
    const fr = frameAt(Math.max(0, elapsed.current - DRAW_DURATION));
    if (started && elapsed.current > DRAW_DURATION) setTitlePhase(titleAt(elapsed.current - DRAW_DURATION));
    const { q, desired, spin, cube, v } = parts.tmp;

    // Turn the whole shape to face the viewer as the logo forms. Eased in world
    // space, so a drag still turns it and it settles back when let go.
    const parent = g.parent;
    if (parent) {
      desired.copy(parent.quaternion).slerp(LOGO_TILT, fr.face);
      q.copy(parent.quaternion).multiply(g.quaternion);
      q.slerp(desired, Math.min(1, delta * 4));
      g.quaternion.copy(parent.quaternion).invert().multiply(q);
    }

    // Cube orientation: a tilted spin, turning to corner-on for the logo.
    spin.setFromEuler(new THREE.Euler(CUBE_TILT, 0.6 + fr.cubeTime * CUBE_SPIN, 0));
    cube.copy(spin).slerp(Q_ISO, fr.iso);

    MODEL.nodes.forEach((n, i) => {
      v.set(n.cube[0], n.cube[1], n.cube[2]).applyQuaternion(cube);
      const p: Vec3 = [
        n.net[0] * fr.wNet + v.x * fr.wCube + n.logo[0] * fr.wLogo,
        n.net[1] * fr.wNet + v.y * fr.wCube + n.logo[1] * fr.wLogo,
        n.net[2] * fr.wNet + v.z * fr.wCube + n.logo[2] * fr.wLogo,
      ];
      parts.pos[i] = p;
      const dot = parts.dots[i];
      dot.position.set(p[0], p[1], p[2]);
      const vis = n.word >= 0 ? 0 : n.inCube ? Math.max(fr.wCube, fr.wLogo) : fr.wLogo;
      (dot.material as THREE.MeshBasicMaterial).opacity = 0.85 * vis;
      if (n.word >= 0) wordRefs.current[n.word]?.position.set(p[0], p[1], p[2]);
    });

    const edgeSets = [MODEL.netEdges, MODEL.cubeEdges, MODEL.logoEdges];
    const opac = [LINE_OPACITY * fr.wNet, (LINE_OPACITY + 0.1) * fr.wCube, (LINE_OPACITY + 0.15) * fr.wLogo];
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
