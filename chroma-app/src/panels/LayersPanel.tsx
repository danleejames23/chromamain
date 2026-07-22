import { useState } from "react";
import "../styles/panel.css";
import type LayerManager from "../core/LayerManager";
import type SourceManager from "../core/SourceManager";
import type ShapeManager from "../core/ShapeManager";

interface LayersPanelProps {
  layers: LayerManager;
  sources: SourceManager;
  shapes: ShapeManager;
}

export default function LayersPanel({ layers, sources, shapes }: LayersPanelProps) {
  const allLayers = layers.getAllLayers();

  const handleAddLayer = () => {
    // Find first source and shape to create a default layer
    const allSources = sources.getAllSources();
    const allShapes = shapes.getAllShapes();
    if (allSources.length > 0 && allShapes.length > 0) {
      layers.addLayer(allSources[0].id, allShapes[0].id, undefined, {
        name: `Layer ${allLayers.length + 1}`,
      });
    }
  };

  const handleToggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const l = layers.getLayer(id);
    if (l) layers.updateLayer(id, { visible: !l.visible });
  };

  const handleToggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const l = layers.getLayer(id);
    if (l) layers.updateLayer(id, { locked: !l.locked });
  };

  const handleToggleSolo = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const l = layers.getLayer(id);
    if (l) layers.updateLayer(id, { solo: !l.solo });
  };

  const handleMoveUp = (id: string) => {
    const l = layers.getLayer(id);
    if (l) layers.bringToFront(id);
  };

  const handleMoveDown = (id: string) => {
    const l = layers.getLayer(id);
    if (l) layers.sendToBack(id);
  };

  const layerLabel = (l: { sourceId: string; shapeId: string }) => {
    const s = sources.getSource(l.sourceId);
    const sh = shapes.getShape(l.shapeId);
    return `${s?.name ?? "?"} → ${sh?.name ?? "?"}`;
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-header-top">
          <h2 className="panel-title">Layers</h2>
          <span className="panel-count">{allLayers.length}</span>
        </div>
        <p className="panel-subtitle">Blend, mask, and order your content</p>
      </div>

      <div className="panel-toolbar">
        <button className="panel-btn panel-btn-primary" onClick={handleAddLayer}>
          ＋ Add Layer
        </button>
      </div>

      {allLayers.length === 0 ? (
        <div className="panel-info" style={{ margin: 16 }}>
          <span className="panel-info-icon">✦</span>
          <span>No layers yet. Add sources from the Media panel first.</span>
        </div>
      ) : (
        <div className="panel-list layers-list">
          {[...allLayers].reverse().map((l) => (
            <div
              key={l.id}
              className={`layer-item ${!l.visible ? "layer-hidden" : ""}`}
            >
              <div className="layer-handle" onClick={() => handleMoveUp(l.id)} title="Move up">▲</div>
              <div className="layer-info">
                <span className="layer-name">{l.name}</span>
                <span className="layer-type">{layerLabel(l)} · {Math.round(l.opacity * 100)}%</span>
              </div>
              <div className="layer-controls">
                <button
                  className={`layer-btn ${l.solo ? "layer-btn-active" : ""}`}
                  title="Solo"
                  onClick={(e) => handleToggleSolo(l.id, e)}
                >
                  S
                </button>
                <button
                  className={`layer-btn ${l.visible ? "layer-btn-active" : ""}`}
                  title={l.visible ? "Visible" : "Hidden"}
                  onClick={(e) => handleToggleVisibility(l.id, e)}
                >
                  👁
                </button>
                <button
                  className={`layer-btn ${l.locked ? "layer-btn-active" : ""}`}
                  title={l.locked ? "Locked" : "Unlocked"}
                  onClick={(e) => handleToggleLock(l.id, e)}
                >
                  🔒
                </button>
                <button
                  className="layer-btn"
                  title="Move down"
                  onClick={() => handleMoveDown(l.id)}
                >
                  ▼
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="panel-section">
        <div className="panel-section-title">Layer Properties</div>
        <div className="panel-row">
          <span className="panel-label">Blend mode</span>
          <select className="panel-select">
            <option>Normal</option>
            <option>Add</option>
            <option>Multiply</option>
            <option>Screen</option>
            <option>Overlay</option>
            <option>Difference</option>
          </select>
        </div>
        <div className="panel-row">
          <span className="panel-label">Opacity</span>
          <div className="panel-slider-row">
            <input type="range" min={0} max={100} defaultValue={100} className="panel-slider" />
            <span className="panel-slider-val">100%</span>
          </div>
        </div>
        <div className="panel-row">
          <span className="panel-label">Mask</span>
          <select className="panel-select">
            <option>None</option>
            <option>Alpha Mask</option>
            <option>Luma Key</option>
            <option>Chroma Key</option>
          </select>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Transforms</div>
        <div className="panel-grid-2col">
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Flip Vertical")}>
            ↕ Flip V
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Flip Horizontal")}>
            ↔ Flip H
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Rotate 90°")}>
            ↻ Rotate 90°
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Rotate 180°")}>
            ⟳ Rotate 180°
          </button>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Effects</div>
        <button className="panel-action-btn" style={{ width: '100%', marginBottom: 4 }}>
          ＋ Add Effect
        </button>
        <div className="panel-info">
          <span className="panel-info-icon">✦</span>
          <span>Drop effects onto layers to apply — color correction, blur, glow, edge detect</span>
        </div>
      </div>
    </div>
  );
}
