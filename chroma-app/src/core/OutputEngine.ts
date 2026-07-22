// ──────────────────────────────────────────────
// CHROMA — OutputEngine
// Rendering pipeline: resolves sources + shapes into render commands
// ──────────────────────────────────────────────

import type {
  SourceData,
  ShapeData,
  LayerData,
  RenderCommand,
  Vec2,
} from "./types";
import type SourceManager from "./SourceManager";
import type ShapeManager from "./ShapeManager";
import type { LayerManager } from "./LayerManager";

/**
 * OutputEngine — the rendering pipeline.
 *
 * Responsibilities:
 * 1. Resolve all visible layers into (source, shape, inputShape) tuples
 * 2. Sort by depth (bottom-to-top)
 * 3. Compute final opacity (layer.opacity × source.opacity)
 * 4. Produce RenderCommands that the Canvas component can consume
 *
 * The Canvas component (in src/components/Canvas.tsx) takes these
 * RenderCommands and creates the corresponding THREE.Mesh objects
 * with proper textures and geometry.
 */
export class OutputEngine {
  private _sources: SourceManager;
  private _shapes: ShapeManager;
  private _layers: LayerManager;
  private _onUpdate: (() => void) | null = null;

  constructor(
    sources: SourceManager,
    shapes: ShapeManager,
    layers: LayerManager,
  ) {
    this._sources = sources;
    this._shapes = shapes;
    this._layers = layers;

    // Re-emit when any model changes
    const notify = () => this._emitUpdate();
    sources.on(notify);
    shapes.on(notify);
    layers.on(notify);
  }

  // ── Callbacks ────────────────────────────

  /** Subscribe to render command updates. Returns unsubscribe. */
  onUpdate(cb: () => void): () => void {
    this._onUpdate = cb;
    // We only support one listener (the Canvas component).
    // The pattern is: Canvas calls onUpdate, OutputEngine fires it,
    // Canvas re-reads getRenderCommands().
    return () => {
      this._onUpdate = null;
    };
  }

  private _emitUpdate(): void {
    this._onUpdate?.();
  }

  // ── Pipeline ─────────────────────────────

  /**
   * Produce the ordered list of render commands.
   *
   * Steps:
   * 1. Get visible layers (respects solo logic)
   * 2. Sort by depth ascending (back to front)
   * 3. Resolve each layer to a RenderCommand
   * 4. Filter out layers whose source or shape no longer exist
   */
  getRenderCommands(): RenderCommand[] {
    const visibleLayers = this._layers.getVisibleLayers();
    const commands: RenderCommand[] = [];

    for (const layer of visibleLayers) {
      const cmd = this._resolveLayer(layer);
      if (cmd) {
        commands.push(cmd);
      }
    }

    return commands;
  }

  /**
   * Resolve a single layer into a RenderCommand.
   * Returns null if the source or shape is missing.
   */
  private _resolveLayer(layer: LayerData): RenderCommand | null {
    const source = this._sources.getSource(layer.sourceId);
    if (!source) return null;

    const shape = this._shapes.getShape(layer.shapeId);
    if (!shape) return null;

    const inputShape = layer.inputShapeId
      ? this._shapes.getShape(layer.inputShapeId) ?? null
      : null;

    const opacity = layer.opacity * source.opacity;

    return {
      layerId: layer.id,
      source,
      shape,
      inputShape,
      opacity: Math.max(0, Math.min(1, opacity)),
      blendMode: layer.blendMode,
      depth: layer.depth,
    };
  }

  // ── Stats ────────────────────────────────

  /** Count of renderable layers in the current frame. */
  get activeCommandCount(): number {
    return this.getRenderCommands().length;
  }

  /** Check if output is active (has any renderable content). */
  get hasContent(): boolean {
    return this.activeCommandCount > 0;
  }
}

export default OutputEngine;
