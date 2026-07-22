// ──────────────────────────────────────────────
// CHROMA — Shared Types for Projection Mapping
// Ported from MapMap's architecture
// ──────────────────────────────────────────────

export type SourceType = "color" | "image" | "video" | "test-pattern";
export type ShapeType = "quad" | "mesh" | "polygon" | "triangle" | "ellipse";
export type TestPatternKind =
  | "color-bars"
  | "grid"
  | "focus"
  | "chroma-id"
  | "test-card";
export type BlendMode = "normal" | "add" | "multiply" | "screen";

/** 2D vector — used for vertices and UV coordinates */
export interface Vec2 {
  x: number;
  y: number;
}

// ── Source ────────────────────────────────────

/**
 * SourceData defines the content to project.
 * Oneof: color, image, video, or test-pattern.
 */
export interface SourceData {
  id: string;
  name: string;
  type: SourceType;
  opacity: number; // 0-1
  playing: boolean; // relevant for video / animated test patterns

  // Color source
  color?: string; // hex e.g. "#FF0000"

  // Image source
  uri?: string;

  // Video source
  videoUri?: string;
  rate?: number; // playback rate multiplier
  volume?: number; // 0-1

  // Test pattern
  pattern?: TestPatternKind;
}

// ── Shape ─────────────────────────────────────

/**
 * ShapeData defines the projection surface.
 * Quad is the primary shape; Mesh adds subdivision for curved surfaces.
 */
export interface ShapeData {
  id: string;
  name: string;
  type: ShapeType;
  vertices: Vec2[]; // ordered, clockwise
  locked: boolean;

  // Mesh-specific: grid subdivision
  nColumns?: number;
  nRows?: number;
}

// ── Layer ─────────────────────────────────────

/**
 * LayerData links a Source to a Shape.
 * - TextureLayer: source content is texture-mapped through inputShape → shape
 * - ColorLayer: simpler, fills shape with source color
 * inputShapeId is optional; when set, defines the UV region in the source texture.
 */
export interface LayerData {
  id: string;
  name: string;
  sourceId: string;
  shapeId: string;
  inputShapeId?: string; // UV region within the source texture
  visible: boolean;
  solo: boolean;
  locked: boolean;
  opacity: number; // 0-1 — multiplied with source.opacity for final
  depth: number; // z-order (lower = drawn first / behind)
  blendMode: BlendMode;
}

// ── Render Command ────────────────────────────

/**
 * A resolved render command produced by OutputEngine.
 * Canvas components consume these to create Three.js meshes.
 */
export interface RenderCommand {
  layerId: string;
  source: SourceData;
  shape: ShapeData;
  inputShape: ShapeData | null; // null = full-source UV
  opacity: number; // computed: layer.opacity * source.opacity
  blendMode: BlendMode;
  depth: number;
}
