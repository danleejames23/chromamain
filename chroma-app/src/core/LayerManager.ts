// ──────────────────────────────────────────────
// CHROMA — LayerManager (MappingManager equivalent)
// Manages the links between Sources and Shapes
// ──────────────────────────────────────────────

import type { LayerData, BlendMode } from "./types";
import type SourceManager from "./SourceManager";
import type ShapeManager from "./ShapeManager";

let _layerCounter = 0;
function uid(): string {
  return `lyr_${Date.now().toString(36)}_${++_layerCounter}`;
}

type LayerChangeListener = () => void;

/**
 * LayerManager — the "mapping" layer that connects Sources to Shapes.
 *
 * Each layer defines how a source's content is rendered INTO a shape.
 * Layers are depth-ordered (lower depth = drawn first / behind).
 *
 * Solo logic: if ANY layer has solo=true, only solo layers are visible.
 */
export class LayerManager {
  private _layers: Map<string, LayerData> = new Map();
  private _listeners: Set<LayerChangeListener> = new Set();
  private _sources: SourceManager;
  private _shapes: ShapeManager;
  private _nextDepth = 0;

  constructor(sources: SourceManager, shapes: ShapeManager) {
    this._sources = sources;
    this._shapes = shapes;
  }

  // ── Lifecycle ────────────────────────────

  on(listener: LayerChangeListener): () => void {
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
        console.error("[LayerManager] listener error", e);
      }
    }
  }

  // ── CRUD ─────────────────────────────────

  /**
   * Add a layer linking a source to a shape.
   * @param sourceId - ID of the source to project
   * @param shapeId - ID of the shape to project onto
   * @param inputShapeId - Optional: defines UV region within the source texture
   * @param overrides - Additional layer properties
   * @returns The created layer, or null if source/shape doesn't exist
   */
  addLayer(
    sourceId: string,
    shapeId: string,
    inputShapeId?: string,
    overrides: Partial<LayerData> = {},
  ): LayerData | null {
    // Validate that source and shape exist
    if (!this._sources.getSource(sourceId)) {
      console.error(`[LayerManager] Source "${sourceId}" not found`);
      return null;
    }
    if (!this._shapes.getShape(shapeId)) {
      console.error(`[LayerManager] Shape "${shapeId}" not found`);
      return null;
    }

    const { id: _ignored, ...safeOverrides } = overrides;
    const layer: LayerData = {
      name: `Layer ${this._layers.size + 1}`,
      sourceId,
      shapeId,
      inputShapeId: inputShapeId ?? undefined,
      visible: true,
      solo: false,
      locked: false,
      opacity: 1,
      depth: this._nextDepth++,
      blendMode: "normal",
      ...safeOverrides,
      id: uid(),
    };

    this._layers.set(layer.id, layer);
    this._notify();
    return layer;
  }

  /** Remove a layer by ID. Returns true if it existed. */
  removeLayer(id: string): boolean {
    const existed = this._layers.delete(id);
    if (existed) this._notify();
    return existed;
  }

  /** Get a layer by ID. */
  getLayer(id: string): LayerData | undefined {
    return this._layers.get(id);
  }

  /** Return all layers, unsorted. */
  getAllLayers(): LayerData[] {
    return Array.from(this._layers.values());
  }

  /** Update layer properties. */
  updateLayer(id: string, patch: Partial<LayerData>): boolean {
    const existing = this._layers.get(id);
    if (!existing) return false;
    const { id: _id, ...safePatch } = patch;
    this._layers.set(id, { ...existing, ...safePatch });
    this._notify();
    return true;
  }

  /** Remove all layers. */
  clear(): void {
    this._layers.clear();
    this._nextDepth = 0;
    this._notify();
  }

  // ── Visibility & Solo Logic ──────────────

  /**
   * Check if a layer should be rendered.
   * If ANY layer has solo=true, only solo layers are visible.
   */
  layerIsVisible(layer: LayerData): boolean {
    if (!layer.visible) return false;
    const hasSolo = this._hasSoloLayer();
    return !hasSolo || layer.solo;
  }

  /**
   * Returns layers that should be rendered, sorted by depth (ascending).
   * Filters out invisible layers, handles solo logic.
   */
  getVisibleLayers(): LayerData[] {
    const hasSolo = this._hasSoloLayer();
    const all = Array.from(this._layers.values());

    return all
      .filter((l) => {
        if (!l.visible) return false;
        return !hasSolo || l.solo;
      })
      .sort((a, b) => a.depth - b.depth);
  }

  /** Check if any layer has solo enabled. */
  private _hasSoloLayer(): boolean {
    for (const layer of this._layers.values()) {
      if (layer.solo) return true;
    }
    return false;
  }

  // ── Layer Queries ────────────────────────

  /** Get all layers that use a given source. */
  getLayersForSource(sourceId: string): LayerData[] {
    return Array.from(this._layers.values()).filter(
      (l) => l.sourceId === sourceId,
    );
  }

  /** Get all layers that project onto a given shape. */
  getLayersForShape(shapeId: string): LayerData[] {
    return Array.from(this._layers.values()).filter(
      (l) => l.shapeId === shapeId,
    );
  }

  /** Get total layer count. */
  get size(): number {
    return this._layers.size;
  }

  // ── Reordering ────────────────────────────

  /**
   * Move a layer to a new depth (z-order).
   * Lower depth = drawn first (behind), higher = on top.
   */
  moveLayer(id: string, newDepth: number): boolean {
    const layer = this._layers.get(id);
    if (!layer) return false;
    layer.depth = newDepth;
    this._notify();
    return true;
  }

  /**
   * Bring a layer to the front (highest depth).
   */
  bringToFront(id: string): boolean {
    const maxDepth = Math.max(
      0,
      ...Array.from(this._layers.values()).map((l) => l.depth),
    );
    return this.moveLayer(id, maxDepth + 1);
  }

  /**
   * Send a layer to the back (lowest depth).
   */
  sendToBack(id: string): boolean {
    const minDepth = Math.min(
      0,
      ...Array.from(this._layers.values()).map((l) => l.depth),
    );
    return this.moveLayer(id, minDepth - 1);
  }

  /**
   * Reorder layers by providing a list of layer IDs in the desired order
   * (first = bottom/back, last = top/front).
   */
  reorderLayers(layerIds: string[]): boolean {
    const newDepthOffset = Math.min(
      0,
      ...Array.from(this._layers.values()).map((l) => l.depth),
    );

    for (let i = 0; i < layerIds.length; i++) {
      const layer = this._layers.get(layerIds[i]);
      if (!layer) return false;
      layer.depth = newDepthOffset + i;
    }

    this._notify();
    return true;
  }

  // ── Computed Values ──────────────────────

  /**
   * Compute the final opacity for a layer:
   * layer.opacity * source.opacity
   */
  getComputedOpacity(layer: LayerData): number {
    const source = this._sources.getSource(layer.sourceId);
    const sourceOpacity = source?.opacity ?? 1;
    return layer.opacity * sourceOpacity;
  }

  /**
   * Check if a layer can be rendered (has valid source + shape).
   * Returns true if both source and shape exist.
   */
  isRenderable(layerId: string): boolean {
    const layer = this._layers.get(layerId);
    if (!layer) return false;
    const source = this._sources.getSource(layer.sourceId);
    const shape = this._shapes.getShape(layer.shapeId);
    return !!source && !!shape;
  }
}

export default LayerManager;
