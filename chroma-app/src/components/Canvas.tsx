import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { Canvas as ThreeCanvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import "./Canvas.css";
import type { RenderCommand, Vec2, SourceData, Transform3D } from "../core/types";
import ShapeManager from "../core/ShapeManager";

/* ─── HELPERS ──────────────────────────────────── */

function verticesToArray(vs: Vec2[]): number[] {
  const arr: number[] = [];
  for (const v of vs) arr.push(v.x, v.y, 0);
  return arr;
}

/* ─── TEST PATTERN GENERATOR ──────────────────── */

function createTestPatternTexture(kind: string): THREE.DataTexture {
  const w = 512, h = 288;
  const data = new Uint8Array(w * h * 4);

  const stripes = [
    [0.75, 0.75, 0.75], [0.75, 0.75, 0.0], [0.0, 0.75, 0.75],
    [0.0, 0.75, 0.0],   [0.75, 0.0, 0.75],  [0.75, 0.0, 0.0],
    [0.0, 0.0, 0.75],
  ];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (kind === "grid") {
        data[idx] = 10; data[idx+1] = 10; data[idx+2] = 14; data[idx+3] = 255;
        if (x % 80 < 2 || y % 80 < 2) {
          data[idx] = 99; data[idx+1] = 102; data[idx+2] = 241; data[idx+3] = 200;
        }
        if (x % 480 < 3 || y % 480 < 3) {
          data[idx] = 129; data[idx+1] = 140; data[idx+2] = 248; data[idx+3] = 255;
        }
        continue;
      }
      if (kind === "focus") {
        data[idx] = 20; data[idx+1] = 20; data[idx+2] = 30; data[idx+3] = 255;
        const cx = w/2, cy = h/2;
        const d = Math.sqrt((x-cx)**2 + (y-cy)**2);
        if (Math.round(d) % 40 < 2) {
          data[idx] = 255; data[idx+1] = 255; data[idx+2] = 255; data[idx+3] = 255;
        }
        continue;
      }
      // Default: color bars
      const si = Math.min(Math.floor((x / w) * stripes.length), stripes.length - 1);
      const [r, g, b] = stripes[si];
      data[idx] = r * 255; data[idx+1] = g * 255;
      data[idx+2] = b * 255; data[idx+3] = 255;
      if ((x % 40 < 1 || y % 40 < 1) && y < h * 0.75) {
        data[idx] = Math.min(data[idx] + 40, 255);
        data[idx+1] = Math.min(data[idx+1] + 40, 255);
        data[idx+2] = Math.min(data[idx+2] + 40, 255);
      }
    }
  }

  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

/* ─── SOURCE TEXTURE CACHE ────────────────────── */

const textureCache = new Map<string, THREE.Texture>();

function getSourceTexture(source: SourceData): THREE.Texture {
  const key = source.id;
  if (textureCache.has(key)) return textureCache.get(key)!;

  if (source.type === "test-pattern") {
    const tex = createTestPatternTexture(source.pattern || "color-bars");
    textureCache.set(key, tex);
    return tex;
  }

  if (source.type === "color") {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = source.color || "#FF0000";
    ctx.fillRect(0, 0, 2, 2);
    const tex = new THREE.CanvasTexture(canvas);
    textureCache.set(key, tex);
    return tex;
  }

  if (source.type === "image" && source.uri) {
    const tex = new THREE.TextureLoader().load(source.uri);
    textureCache.set(key, tex);
    return tex;
  }

  return createTestPatternTexture("color-bars");
}

/* ─── LAYER MESH ──────────────────────────────── */

function LayerMesh({ command }: { command: RenderCommand }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => getSourceTexture(command.source), [command.source]);
  const vertices = command.shape.vertices;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = verticesToArray(vertices);
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));

    const uvs: number[] = [];
    for (let i = 0; i < vertices.length; i++) {
      uvs.push(i / (vertices.length - 1), 0.5);
    }
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));

    const indices: number[] = [];
    if (vertices.length === 4) {
      indices.push(0, 1, 2, 0, 2, 3);
    } else {
      for (let i = 1; i < vertices.length - 1; i++) {
        indices.push(0, i, i + 1);
      }
    }
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [vertices]);

  useFrame(() => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position;
    const arr = pos.array as Float32Array;
    const vs = command.shape.vertices;
    for (let i = 0; i < vs.length; i++) {
      arr[i * 3] = vs[i].x;
      arr[i * 3 + 1] = vs[i].y;
      arr[i * 3 + 2] = 0;
    }
    pos.needsUpdate = true;
  });

  let blending: THREE.Blending = THREE.NormalBlending;
  if (command.blendMode === "add") blending = THREE.AdditiveBlending;
  else if (command.blendMode === "multiply") blending = THREE.MultiplyBlending;
  else if (command.blendMode === "screen") blending = THREE.AdditiveBlending;

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshBasicMaterial
        map={texture}
        transparent={command.opacity < 1}
        opacity={command.opacity}
        blending={blending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ─── WARP GRID ───────────────────────────────── */

function WarpGrid({ commands }: { commands: RenderCommand[] }) {
  const lineRef = useRef<THREE.LineSegments>(null);
  const divisions = 8;

  useFrame(() => {
    if (!lineRef.current || commands.length === 0) return;
    const corners = commands[0].shape.vertices;
    if (corners.length < 4) return;

    const positions: number[] = [];
    for (let row = 0; row <= divisions; row++) {
      const t = row / divisions;
      const p0 = lerp2(corners[0], corners[3], t);
      const p1 = lerp2(corners[1], corners[2], t);
      for (let col = 0; col <= divisions; col++) {
        const s = col / divisions;
        const p = lerp2(p0, p1, s);
        positions.push(p.x, p.y, 0);
      }
    }
    for (let col = 0; col <= divisions; col++) {
      const s = col / divisions;
      const p0 = lerp2(corners[0], corners[1], s);
      const p1 = lerp2(corners[2], corners[3], s);
      for (let row = 0; row <= divisions; row++) {
        const t = row / divisions;
        const p = lerp2(p0, p1, t);
        positions.push(p.x, p.y, 0);
      }
    }

    const geo = lineRef.current.geometry;
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.attributes.position.needsUpdate = true;
  });

  if (commands.length === 0) return null;

  return (
    <lineSegments ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial color="#6366F1" transparent opacity={0.3} depthWrite={false} />
    </lineSegments>
  );
}

/* ─── XYZ AXIS ────────────────────────────────── */

function XyzAxis({ shapeManager, activeShapeId }: { shapeManager: ShapeManager | null; activeShapeId: string | null }) {
  const lineRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!lineRef.current || !shapeManager || !activeShapeId) {
      if (lineRef.current) lineRef.current.visible = false;
      return;
    }
    const t = shapeManager.getTransform(activeShapeId);
    if (!t) {
      lineRef.current.visible = false;
      return;
    }
    lineRef.current.visible = true;
    lineRef.current.position.set(t.position.x, t.position.y, t.position.z);
  });

  if (!activeShapeId) return null;

  return (
    <group ref={lineRef}>
      {/* X axis — Red */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0.6, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#FF4444" linewidth={2} />
      </line>
      {/* X arrow */}
      <mesh position={[0.62, 0, 0]}>
        <coneGeometry args={[0.04, 0.08, 8]} />
        <meshBasicMaterial color="#FF4444" />
      </mesh>
      {/* Y axis — Green */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0, 0.6, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#44FF44" linewidth={2} />
      </line>
      {/* Y arrow */}
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.04, 0.08, 8]} />
        <meshBasicMaterial color="#44FF44" />
      </mesh>
      {/* Z axis — Blue */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0, 0, 0.4]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#4488FF" linewidth={2} />
      </line>
      {/* Z arrow */}
      <mesh position={[0, 0, 0.42]}>
        <coneGeometry args={[0.04, 0.08, 8]} />
        <meshBasicMaterial color="#4488FF" />
      </mesh>
      {/* Center dot */}
      <mesh>
        <circleGeometry args={[0.03, 12]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}

/* ─── CORNER HANDLE ───────────────────────────── */

function CornerHandle({
  position, onDrag,
}: {
  position: Vec2;
  onDrag: (pos: Vec2) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const { camera, gl } = useThree();
  const dragRef = useRef({
    plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
    intersect: new THREE.Vector3(),
    raycaster: new THREE.Raycaster(),
  });

  useEffect(() => {
    document.body.style.cursor = dragging ? "grabbing" : hovered ? "grab" : "default";
    return () => { document.body.style.cursor = "default"; };
  }, [dragging, hovered]);

  const handlePointerDown = useCallback((e: any) => {
    e.stopPropagation();
    setDragging(true);
    const state = dragRef.current;

    const moveHandler = (ev: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      state.raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      if (state.raycaster.ray.intersectPlane(state.plane, state.intersect)) {
        onDrag({
          x: THREE.MathUtils.clamp(state.intersect.x, -1, 1),
          y: THREE.MathUtils.clamp(state.intersect.y, -1, 1),
        });
      }
    };
    const upHandler = () => {
      setDragging(false);
      document.removeEventListener("pointermove", moveHandler);
      document.removeEventListener("pointerup", upHandler);
    };
    document.addEventListener("pointermove", moveHandler);
    document.addEventListener("pointerup", upHandler);
  }, [onDrag, camera, gl]);

  return (
    <mesh
      position={[position.x, position.y, 0.5]}
      onPointerDown={handlePointerDown}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <circleGeometry args={[0.06, 24]} />
      <meshBasicMaterial color={hovered ? "#818CF8" : "#6366F1"} transparent opacity={0.9} depthWrite={false} />
      <mesh>
        <circleGeometry args={[0.025, 16]} />
        <meshBasicMaterial color="#ffffff" depthWrite={false} />
      </mesh>
    </mesh>
  );
}

/* ─── CORNER HANDLES GROUP ────────────────────── */

function CornerHandlesGroup({
  commands, onVertexDrag,
}: {
  commands: RenderCommand[];
  onVertexDrag: (shapeId: string, vertexIndex: number, pos: Vec2) => void;
}) {
  if (commands.length === 0) return null;
  const shape = commands[0].shape;
  return (
    <>
      {shape.vertices.map((v, i) => (
        <CornerHandle
          key={`${shape.id}-${i}`}
          position={v}
          onDrag={(pos) => onVertexDrag(shape.id, i, pos)}
        />
      ))}
    </>
  );
}

/* ─── FRAME CAPTURE ──────────────────────────── */

function FrameCapture({ outputActive }: { outputActive: boolean }) {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    if (!outputActive) return;

    let active = true;
    const channel = new BroadcastChannel("chroma-output");
    channel.postMessage({ type: "chroma-ready" });

    let frameCount = 0;
    let lastFps = performance.now();

    const capture = () => {
      if (!active) return;
      try {
        gl.render(scene, camera);
        const dataUrl = gl.domElement.toDataURL("image/jpeg", 0.75);
        channel.postMessage({ type: "frame", dataUrl });
        frameCount++;
        const now = performance.now();
        if (now - lastFps >= 1000) {
          try { channel.postMessage({ type: "fps", fps: frameCount }); } catch {}
          frameCount = 0;
          lastFps = now;
        }
      } catch (err) {
        console.warn("[FrameCapture]", err);
      }
      if (active) requestAnimationFrame(capture);
    };

    const rafId = requestAnimationFrame(capture);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      try { channel.close(); } catch {}
    };
  }, [outputActive, gl, scene, camera]);

  return null;
}

/* ─── HELPERS ──────────────────────────────────── */

function lerp2(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/* ─── SCENE ────────────────────────────────────── */

function Scene({
  commands,
  onVertexDrag,
  outputActive,
  shapeManager,
  activeShapeId,
}: {
  commands: RenderCommand[];
  onVertexDrag: (shapeId: string, vertexIndex: number, pos: Vec2) => void;
  outputActive: boolean;
  shapeManager: ShapeManager | null;
  activeShapeId: string | null;
}) {
  return (
    <>
      <ambientLight intensity={1} />
      {commands.map((cmd) => (
        <LayerMesh key={cmd.layerId} command={cmd} />
      ))}
      <WarpGrid commands={commands} />
      <XyzAxis shapeManager={shapeManager} activeShapeId={activeShapeId} />
      <CornerHandlesGroup commands={commands} onVertexDrag={onVertexDrag} />
      <FrameCapture outputActive={outputActive} />
    </>
  );
}

/* ─── MAIN CANVAS ──────────────────────────────── */

interface CanvasProps {
  commands?: RenderCommand[];
  projectorOutput?: boolean;
  onVertexDrag?: (shapeId: string, vertexIndex: number, pos: Vec2) => void;
  shapeManager?: ShapeManager | null;
  activeShapeId?: string | null;
}

export default function Canvas({
  commands = [],
  projectorOutput = false,
  onVertexDrag,
  shapeManager = null,
  activeShapeId = null,
}: CanvasProps) {
  const handleFullscreen = useCallback(() => {
    const el = document.querySelector(".canvas-viewport");
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen();
    }
  }, []);

  return (
    <div className="canvas-container">
      <div className="canvas-toolbar">
        <div className="canvas-toolbar-left">
          <span className="canvas-title">Output Preview</span>
          {projectorOutput && <span className="canvas-live-badge">● LIVE</span>}
          <span style={{ marginLeft: 12, opacity: 0.5, fontSize: 11 }}>
            {commands.length} layer{commands.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="canvas-toolbar-right">
          <button className="canvas-btn canvas-btn-primary" onClick={handleFullscreen}>
            ⛶ Fullscreen
          </button>
        </div>
      </div>
      <div className="canvas-viewport">
        <ThreeCanvas
          camera={{ position: [0, 0, 2.5], fov: 50, near: 0.1, far: 10 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
          style={{ background: "#0A0A0E" }}
        >
          <Scene
            commands={commands}
            onVertexDrag={onVertexDrag || (() => {})}
            outputActive={projectorOutput}
            shapeManager={shapeManager}
            activeShapeId={activeShapeId}
          />
        </ThreeCanvas>
        <div className="canvas-overlay-info">
          <span>Drag corners to warp</span>
          {commands.length > 0 && commands[0]?.shape && (
            <span className="canvas-coords">
              {commands[0].shape.name} · {commands[0].source.name}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
