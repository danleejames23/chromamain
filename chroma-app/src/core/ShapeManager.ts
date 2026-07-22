// ──────────────────────────────────────────────
// CHROMA — ShapeManager
// Manages all projection shapes: Quad, Mesh, Polygon, etc.
// ──────────────────────────────────────────────

import type { ShapeData, ShapeType, Vec2, Transform3D } from "./types";

// Simple ID generator
let _shapeCounter = 0;
function uid(): string {
  return `shp_${Date.now().toString(36)}_${++_shapeCounter}`;
}

function defaultName(type: ShapeType, index: number): string {
  const labels: Record<ShapeType, string> = {
    quad: "Quad",
    mesh: "Mesh",
    polygon: "Polygon",
    triangle: "Triangle",
    ellipse: "Ellipse",
  };
  return `${labels[type]} ${index}`;
}

type ShapeChangeListener = () => void;

/**
 * Default vertices for each shape type, mapped in normalised space [-1, 1].
 */
function defaultVertices(type: ShapeType): Vec2[] {
  switch (type) {
    case "quad":
      return [
        { x: -0.75, y: 0.75 },  // TL
        { x: 0.75, y: 0.75 },   // TR
        { x: 0.75, y: -0.75 },  // BR
        { x: -0.75, y: -0.75 }, // BL
      ];
    case "triangle":
      return [
        { x: 0, y: 0.75 },     // top
        { x: -0.75, y: -0.75 }, // bottom-left
        { x: 0.75, y: -0.75 },  // bottom-right
      ];
    case "polygon":
      // Pentagon as default
      return [0, 1, 2, 3, 4].map((i) => {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        return { x: Math.cos(angle) * 0.75, y: Math.sin(angle) * 0.75 };
      });
    case "ellipse":
      // Represented as 32-point polygon
      return Array.from({ length: 32 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 32;
        return { x: Math.cos(angle) * 0.75, y: Math.sin(angle) * 0.5 };
      });
    case "mesh":
      // 4x3 grid of quads → 5x4 vertices
      return Array.from({ length: 20 }, (_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        return {
          x: -0.75 + (col / 4) * 1.5,
          y: 0.75 - (row / 3) * 1.5,
        };
      });
  }
}

/**
 * ShapeManager — CRUD for projection surfaces.
 * Each shape defines where content is projected.
 */
export class ShapeManager {
  private _shapes: Map<string, ShapeData> = new Map();
  private _transforms: Map<string, Transform3D> = new Map();
  private _listeners: Set<ShapeChangeListener> = new Set();
  private _typeCounters: Record<ShapeType, number> = {
    quad: 0,
    mesh: 0,
    polygon: 0,
    triangle: 0,
    ellipse: 0,
  };

  // ── Lifecycle ────────────────────────────

  on(listener: ShapeChangeListener): () => void {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  private _notify(): void {
    for (const fn of this._listeners) {
      try {
        fn();
      } catch (e) {
        console.error("[ShapeManager] listener error", e);
      }
    }
  }

  // ── CRUD ─────────────────────────────────

  addShape(
    type: ShapeType,
    overrides: Partial<ShapeData> = {},
  ): ShapeData {
    this._typeCounters[type]++;
    const { id: _ignored, ...safeOverrides } = overrides;
    const shape: ShapeData = {
      name: defaultName(type, this._typeCounters[type]),
      type,
      vertices: defaultVertices(type),
      locked: false,
      ...safeOverrides,
      id: uid(),
    };
    if (type === "mesh") {
      shape.nColumns ??= 4;
      shape.nRows ??= 3;
    }
    this._shapes.set(shape.id, shape);
    this._notify();
    return shape;
  }

  removeShape(id: string): boolean {
    const existed = this._shapes.delete(id);
    if (existed) this._notify();
    return existed;
  }

  getShape(id: string): ShapeData | undefined {
    return this._shapes.get(id);
  }

  getAllShapes(): ShapeData[] {
    return Array.from(this._shapes.values());
  }

  updateShape(id: string, patch: Partial<ShapeData>): boolean {
    const existing = this._shapes.get(id);
    if (!existing) return false;
    const { id: _id, type: _type, ...safePatch } = patch;
    this._shapes.set(id, { ...existing, ...safePatch });
    this._notify();
    return true;
  }

  clear(): void {
    this._shapes.clear();
    this._transforms.clear();
    this._typeCounters = {
      quad: 0, mesh: 0, polygon: 0, triangle: 0, ellipse: 0,
    };
    this._notify();
  }

  // ── Geometry helpers ─────────────────────

  /** Compute the bounding box of a shape. */
  getBounds(id: string): { min: Vec2; max: Vec2; center: Vec2 } | null {
    const shape = this._shapes.get(id);
    if (!shape || shape.vertices.length === 0) return null;

    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    for (const v of shape.vertices) {
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
    }

    return {
      min: { x: minX, y: minY },
      max: { x: maxX, y: maxY },
      center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    };
  }

  /** Compute the geometric center (centroid) of a shape. */
  getCenter(id: string): Vec2 | null {
    const shape = this._shapes.get(id);
    if (!shape || shape.vertices.length === 0) return null;

    let cx = 0, cy = 0;
    for (const v of shape.vertices) {
      cx += v.x;
      cy += v.y;
    }
    cx /= shape.vertices.length;
    cy /= shape.vertices.length;
    return { x: cx, y: cy };
  }

  /** Test if a point is inside a shape's polygon (ray casting). */
  containsPoint(id: string, point: Vec2): boolean {
    const shape = this._shapes.get(id);
    if (!shape || shape.vertices.length < 3) return false;
    return this._pointInPolygon(point, shape.vertices);
  }

  /** Clone a shape with a new ID. */
  clone(id: string): ShapeData | null {
    const shape = this._shapes.get(id);
    if (!shape) return null;
    const clone: ShapeData = {
      ...shape,
      id: uid(),
      name: `${shape.name} (copy)`,
    };
    this._shapes.set(clone.id, clone);
    this._notify();
    return clone;
  }

  /** Count shapes by type. */
  countByType(type: ShapeType): number {
    return this._typeCounters[type] ?? 0;
  }

  // ── Transform controls ────────────────────

  /** Get or create the default transform for a shape. */
  getTransform(id: string): Transform3D {
    const existing = this._transforms.get(id);
    if (existing) return existing;
    // Compute center of vertices as default position
    const shape = this._shapes.get(id);
    let cx = 0, cy = 0;
    if (shape && shape.vertices.length > 0) {
      for (const v of shape.vertices) { cx += v.x; cy += v.y; }
      cx /= shape.vertices.length;
      cy /= shape.vertices.length;
    }
    const t: Transform3D = {
      position: { x: cx, y: cy, z: 0 },
      rotation: 0,
      scale: { x: 1, y: 1 },
    };
    this._transforms.set(id, t);
    return t;
  }

  /** Set a full or partial transform for a shape. */
  setTransform(id: string, patch: Partial<Transform3D>): void {
    const current = this.getTransform(id);
    this._transforms.set(id, { ...current, ...patch });
    this._notify();
  }

  /** Apply transform to base vertices, producing final world-space vertices. */
  applyTransform(vertices: Vec2[], transform: Transform3D): Vec2[] {
    const rad = (transform.rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const sx = transform.scale.x;
    const sy = transform.scale.y;
    const px = transform.position.x;
    const py = transform.position.y;

    return vertices.map((v) => {
      // Scale
      let x = v.x * sx;
      let y = v.y * sy;
      // Rotate around local origin
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      // Translate
      return { x: rx + px, y: ry + py };
    });
  }

  /** Get the world-space vertices of a shape (base + transform applied). */
  getWorldVertices(id: string): Vec2[] | null {
    const shape = this._shapes.get(id);
    if (!shape) return null;
    const t = this.getTransform(id);
    return this.applyTransform(shape.vertices, t);
  }

  // ── Internals ────────────────────────────

  /**
   * Ray-casting point-in-polygon test.
   * Returns true if the point is inside the polygon defined by vertices.
   */
  private _pointInPolygon(point: Vec2, vertices: Vec2[]): boolean {
    let inside = false;
    const n = vertices.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = vertices[i].x, yi = vertices[i].y;
      const xj = vertices[j].x, yj = vertices[j].y;

      const intersect =
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

      if (intersect) inside = !inside;
    }
    return inside;
  }
}

export default ShapeManager;
