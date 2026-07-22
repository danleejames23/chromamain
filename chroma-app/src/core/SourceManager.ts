// ──────────────────────────────────────────────
// CHROMA — SourceManager
// Manages all sources: Color, Image, Video, TestPattern
// ──────────────────────────────────────────────

import type { SourceData, SourceType, TestPatternKind } from "./types";

// Simple ID generator — no external dependency
let _sourceCounter = 0;
function uid(): string {
  return `src_${Date.now().toString(36)}_${++_sourceCounter}`;
}

function defaultName(type: SourceType, index: number): string {
  const labels: Record<SourceType, string> = {
    color: "Color",
    image: "Image",
    video: "Video",
    "test-pattern": "Test Pattern",
  };
  return `${labels[type]} ${index}`;
}

type SourceChangeListener = () => void;

/**
 * SourceManager — CRUD for all projection sources.
 * Emits notifications on any change so React components can subscribe.
 */
export class SourceManager {
  private _sources: Map<string, SourceData> = new Map();
  private _listeners: Set<SourceChangeListener> = new Set();
  private _typeCounters: Record<SourceType, number> = {
    color: 0,
    image: 0,
    video: 0,
    "test-pattern": 0,
  };

  // ── Lifecycle ────────────────────────────

  /** Subscribe to any source change. Returns an unsubscribe function. */
  on(listener: SourceChangeListener): () => void {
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
        console.error("[SourceManager] listener error", e);
      }
    }
  }

  // ── CRUD ─────────────────────────────────

  /** Create a new source with sensible defaults. */
  addSource(
    type: SourceType,
    overrides: Partial<SourceData> = {},
  ): SourceData {
    this._typeCounters[type]++;
    const id = uid();
    const { id: _ignored, ...safeOverrides } = overrides;
    const source: SourceData = {
      name: defaultName(type, this._typeCounters[type]),
      type,
      opacity: 1,
      playing: type === "video",
      ...this._defaultsForType(type),
      ...safeOverrides,
      id, // always use the freshly generated id
    };
    this._sources.set(id, source);
    this._notify();
    return source;
  }

  /** Remove a source by ID. Returns true if it existed. */
  removeSource(id: string): boolean {
    const existed = this._sources.delete(id);
    if (existed) this._notify();
    return existed;
  }

  /** Get a source by ID, or undefined. */
  getSource(id: string): SourceData | undefined {
    return this._sources.get(id);
  }

  /** Return an array of all sources. */
  getAllSources(): SourceData[] {
    return Array.from(this._sources.values());
  }

  /** Update properties on a source. Performs a shallow merge. */
  updateSource(id: string, patch: Partial<SourceData>): boolean {
    const existing = this._sources.get(id);
    if (!existing) return false;
    // Don't allow changing id or type after creation
    const { id: _id, type: _type, ...safePatch } = patch;
    this._sources.set(id, { ...existing, ...safePatch });
    this._notify();
    return true;
  }

  /** Count sources by type. */
  countByType(type: SourceType): number {
    return this._typeCounters[type] ?? 0;
  }

  /** Remove all sources. */
  clear(): void {
    this._sources.clear();
    this._typeCounters = { color: 0, image: 0, video: 0, "test-pattern": 0 };
    this._notify();
  }

  // ── Internals ────────────────────────────

  private _defaultsForType(type: SourceType): Partial<SourceData> {
    switch (type) {
      case "color":
        return { color: "#FF0000" };
      case "image":
        return { uri: "" };
      case "video":
        return { videoUri: "", rate: 1.0, volume: 0.5 };
      case "test-pattern":
        return { pattern: "color-bars" as TestPatternKind };
    }
  }
}

export default SourceManager;
