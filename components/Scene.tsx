"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { buildShape, type Shape, type ShapeName } from "@/lib/shapes";

type Key = { name: ShapeName; stage: HTMLElement; centre: number };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * One world unit is one CSS pixel, so a shape can be placed exactly on the
 * [data-stage] element that the page layout reserves for it.
 */
function Blocks({
  count,
  still,
  onReady,
}: {
  count: number;
  still: boolean;
  onReady: () => void;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const group = useRef<THREE.Group>(null!);
  const light = useRef<THREE.DirectionalLight>(null!);
  const { size, invalidate, setDpr, gl, scene, camera } = useThree();
  const keys = useRef<Key[]>([]);
  const shapes = useRef(new Map<ShapeName, Shape>());
  const painted = useRef("");
  const cursor = useRef(-1);
  const pointer = useRef({ x: 0, y: 0, seen: false, sx: 0, sy: 0, power: 0 });
  const clock = useRef({ t: 0, slow: 0, frames: 0 });
  const a = useMemo(() => new Float32Array(6), []);
  const b = useMemo(() => new Float32Array(6), []);

  const shapeOf = (name: ShapeName) => {
    let shape = shapes.current.get(name);
    if (!shape) shapes.current.set(name, (shape = buildShape(name, count)));
    return shape;
  };

  // Per-block delay, so shapes assemble instead of sliding as one piece
  const delay = useMemo(
    () =>
      Float32Array.from({ length: count }, (_, i) =>
        Math.abs((Math.sin(i * 127.1) * 43758.5453) % 1),
      ),
    [count],
  );

  useLayoutEffect(() => {
    const { instanceMatrix } = mesh.current;
    instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < count; i++) instanceMatrix.array[i * 16 + 15] = 1;
    mesh.current.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(count * 3),
      3,
    ).setUsage(THREE.DynamicDrawUsage);
  }, [count]);

  // Compile the materials in the background, then start drawing
  useEffect(() => {
    let live = true;
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    gl.compileAsync(scene, camera).finally(() => live && onReady());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onReady]);

  // Each [data-shape] element is a keyframe of the scroll story
  useEffect(() => {
    const measure = () => {
      const steps = document.querySelectorAll<HTMLElement>("[data-shape]");
      keys.current = Array.from(steps, (el) => {
        const r = el.getBoundingClientRect();
        return {
          name: el.dataset.shape as ShapeName,
          stage: el
            .closest("[data-scene]")!
            .querySelector<HTMLElement>("[data-stage]")!,
          centre: r.top + window.scrollY + r.height / 2,
        };
      });
      invalidate();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);

    // Prepare the remaining shapes one at a time, so the page stays responsive
    let next = 0;
    let timer = window.setTimeout(function prepare() {
      if (next >= keys.current.length) return;
      shapeOf(keys.current[next++].name);
      timer = window.setTimeout(prepare, 60);
    }, 400);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      Object.assign(pointer.current, {
        x: e.clientX,
        y: e.clientY,
        seen: true,
      });
    };
    const redraw = () => invalidate();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", redraw, { passive: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", redraw);
    };
  }, [count, invalidate]);

  // The shadow camera covers exactly the viewport
  useLayoutEffect(() => {
    const cam = light.current.shadow.camera;
    const r = Math.max(size.width, size.height) * 0.62;
    Object.assign(cam, {
      left: -r,
      right: r,
      top: r,
      bottom: -r,
      near: 1,
      far: 5000,
    });
    cam.updateProjectionMatrix();
  }, [size]);

  useFrame((_, rawDt) => {
    const K = keys.current;
    if (!K.length) return;
    const dt = Math.min(rawDt, 0.05);
    const c = clock.current;
    if (!still) c.t += dt;
    const t = c.t;

    // Lower the resolution once if this device cannot hold the frame rate
    if (t > 1.5 && c.frames < 90) {
      c.frames++;
      if (rawDt > 0.03) c.slow++;
      if (c.frames === 90 && c.slow > 45) setDpr(1);
    }

    // Which shape does the reading position ask for?
    const vh = window.innerHeight;
    const reading = window.scrollY + vh * (size.width < 1024 ? 0.66 : 0.5);
    let target = 0;
    for (let i = 0; i < K.length - 1; i++) {
      const f = (reading - K[i].centre) / (K[i + 1].centre - K[i].centre);
      if (f > 0) target = i + smooth(0.3, 0.7, f);
    }
    const end = document.documentElement.scrollHeight - 4;
    if (window.scrollY + vh >= end) target = K.length - 1;

    if (still) cursor.current = Math.round(target);
    else if (cursor.current < 0) cursor.current = target;
    else cursor.current += (target - cursor.current) * (1 - Math.exp(-dt * 7));
    if (Math.abs(cursor.current - target) < 0.0005) cursor.current = target;

    const i0 = Math.min(K.length - 1, Math.floor(cursor.current));
    const i1 = Math.min(K.length - 1, i0 + 1);
    const f = cursor.current - i0;
    const A = shapeOf(K[i0].name);
    const B = f === 0 ? A : shapeOf(K[i1].name);
    const place = (stage: HTMLElement, shape: Shape) => {
      const r = stage.getBoundingClientRect();
      const sx = r.width / shape.w;
      const sy = r.height / shape.h;
      const s =
        shape.fit === "cover" ? Math.max(sx, sy) : Math.min(sx, sy) * 0.92;
      return {
        s,
        x: r.left + r.width / 2 - size.width / 2 - shape.cx * s,
        y: size.height / 2 - r.top - r.height / 2 - shape.cy * s,
        z: -shape.back * s,
      };
    };
    const pa = place(K[i0].stage, A);
    const pb = f === 0 ? pa : place(K[i1].stage, B);
    const mix = (u: number, v: number) => u + (v - u) * f;

    // Models lean slightly towards the pointer; full-width ones stay level
    const p = pointer.current;
    const ease = 1 - Math.exp(-dt * 4);
    const on = p.seen && !still ? 1 : 0;
    p.sx += (on * (p.x / size.width - 0.5) - p.sx) * ease;
    p.sy += (on * (p.y / size.height - 0.5) - p.sy) * ease;
    p.power += (on - p.power) * ease;
    const lean = mix(A.fit === "cover" ? 0 : 1, B.fit === "cover" ? 0 : 1);

    group.current.position.set(
      mix(pa.x, pb.x),
      mix(pa.y, pb.y),
      mix(pa.z, pb.z),
    );
    group.current.rotation.set(
      mix(A.rot[0], B.rot[0]) + p.sy * 0.16 * lean,
      mix(A.rot[1], B.rot[1]) + p.sx * 0.3 * lean,
      mix(A.rot[2], B.rot[2]),
    );

    // Pointer position in the wave's own plane, for the ripple
    const ripple = i0 === 0 && p.power > 0.01;
    const [tilt, turn] = A.rot;
    const across = (p.x - size.width / 2 - pa.x) / pa.s;
    const depth = (p.y - size.height / 2 + pa.y) / pa.s / Math.sin(tilt);
    const px = across * Math.cos(turn) - depth * Math.sin(turn);
    const pz = across * Math.sin(turn) + depth * Math.cos(turn);
    const intro = still || i0 > 0 ? 1 : smooth(0, 1.3, t);

    const m = mesh.current.instanceMatrix.array;
    const col = mesh.current.instanceColor!.array;
    // Colours only change during a morph
    const paint = `${i0}/${f}`;
    const repaint = paint !== painted.current;
    painted.current = paint;
    const lift = A === B ? 0 : Math.min(size.width, size.height) * 0.16;
    for (let i = 0; i < count; i++) {
      const o = i * 6;
      const q = i * 16;
      for (let k = 0; k < 6; k++) {
        a[k] = A.data[o + k];
        b[k] = B.data[o + k];
      }
      const u = f === 0 ? 0 : smooth(delay[i] * 0.4, 0.6 + delay[i] * 0.4, f);
      if (u < 1) A.live?.(i, t, a);
      if (u > 0) B.live?.(i, t, b);
      if (ripple && a[3]) {
        const d2 = (a[0] - px) ** 2 + (a[2] - pz) ** 2;
        if (d2 < 400) {
          const swell = 2.4 + 1.3 * Math.cos(Math.sqrt(d2) * 0.9 - t * 5);
          const r = p.power * Math.exp(-d2 / 70) * swell;
          a[4] += r;
          a[1] += r / 2;
        }
      }
      if (intro < 1) {
        const e = smooth(delay[i] * 0.25, 1, intro);
        a[4] *= e;
        a[1] *= e;
      }
      const wa = (1 - u) * pa.s;
      const wb = u * pb.s;
      m[q] = a[3] * wa + b[3] * wb;
      m[q + 5] = a[4] * wa + b[4] * wb;
      m[q + 10] = a[5] * wa + b[5] * wb;
      m[q + 12] = a[0] * wa + b[0] * wb;
      m[q + 13] = a[1] * wa + b[1] * wb;
      m[q + 14] =
        a[2] * wa + b[2] * wb + Math.sin(Math.PI * u) * lift * (0.3 + delay[i]);
      if (!repaint) continue;
      for (let k = i * 3; k < i * 3 + 3; k++)
        col[k] = A.color[k] * (1 - u) + B.color[k] * u;
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (repaint) mesh.current.instanceColor!.needsUpdate = true;
  });

  return (
    <>
      <hemisphereLight args={["#ffffff", "#c3ccd8", 1.75]} />
      <directionalLight
        ref={light}
        position={[-700, 1000, 2600]}
        intensity={2.1}
        castShadow
        shadow-radius={5}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={1}
      />
      <group ref={group}>
        <instancedMesh
          ref={mesh}
          args={[undefined, undefined, count]}
          castShadow
          receiveShadow
          frustumCulled={false}
        >
          <boxGeometry />
          <meshStandardMaterial roughness={0.85} metalness={0} />
        </instancedMesh>
      </group>
      {/* The page itself is the surface the model stands on */}
      <mesh receiveShadow position={[0, 0, -2]}>
        <planeGeometry args={[6000, 6000]} />
        <shadowMaterial color="#14203a" opacity={0.14} />
      </mesh>
    </>
  );
}

export default function Scene({ still }: { still: boolean }) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <Canvas
      orthographic
      shadows="percentage"
      flat
      dpr={[1, 1.75]}
      frameloop={!ready ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 3000], near: 1, far: 6000, zoom: 1 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Blocks
        count={window.innerWidth < 1024 ? 1500 : 3000}
        still={still}
        onReady={onReady}
      />
    </Canvas>
  );
}
