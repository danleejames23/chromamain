// ──────────────────────────────────────────────
// CHROMA — Core barrel export
// ──────────────────────────────────────────────

export type {
  SourceType,
  ShapeType,
  TestPatternKind,
  BlendMode,
  Vec2,
  SourceData,
  ShapeData,
  LayerData,
  RenderCommand,
} from "./types";

// Re-export classes
export { SourceManager } from "./SourceManager";
export { ShapeManager } from "./ShapeManager";
export { LayerManager } from "./LayerManager";
export { OutputEngine } from "./OutputEngine";

// Import for internal use in createModel
import { SourceManager } from "./SourceManager";
import { ShapeManager } from "./ShapeManager";
import { LayerManager } from "./LayerManager";
import { OutputEngine } from "./OutputEngine";

/**
 * Create a fully-wired model triad (SourceManager + ShapeManager + LayerManager
 * + OutputEngine) ready to be consumed by React components.
 */
export function createModel() {
  const sources = new SourceManager();
  const shapes = new ShapeManager();
  const layers = new LayerManager(sources, shapes);
  const output = new OutputEngine(sources, shapes, layers);
  return { sources, shapes, layers, output };
}
