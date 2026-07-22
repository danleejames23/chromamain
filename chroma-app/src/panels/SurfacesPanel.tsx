import { useState } from "react";
import "../styles/panel.css";
import type ShapeManager from "../core/ShapeManager";
import type { Transform3D } from "../core/types";

interface SurfacesPanelProps {
  shapes: ShapeManager;
  activeShapeId: string;
  onSelectShape: (id: string) => void;
  onTransformChange?: () => void; // re-render trigger
}

export default function SurfacesPanel({ shapes, activeShapeId, onSelectShape, onTransformChange }: SurfacesPanelProps) {
  const allShapes = shapes.getAllShapes();
  const activeShape = activeShapeId ? shapes.getShape(activeShapeId) : null;
  const activeTransform = activeShapeId ? shapes.getTransform(activeShapeId) : null;

  const handleAddSurface = () => {
    const s = shapes.addShape("quad");
    onSelectShape(s.id);
  };

  const handleDuplicate = () => {
    if (!activeShapeId) return;
    const cloned = shapes.clone(activeShapeId);
    if (cloned) onSelectShape(cloned.id);
  };

  const handleToggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const s = shapes.getShape(id);
    if (s) shapes.updateShape(id, { locked: !s.locked });
  };

  const handleToggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const s = shapes.getShape(id);
    if (s) shapes.updateShape(id, { locked: !s.locked });
  };

  const updateTransform = (patch: Partial<Transform3D>) => {
    if (!activeShapeId) return;
    shapes.setTransform(activeShapeId, patch);
    if (onTransformChange) onTransformChange();
    // Force re-render
    const s = shapes.getShape(activeShapeId);
    if (s) shapes.updateShape(activeShapeId, {});
  };

  const handleNumChange = (field: string, value: string) => {
    if (!activeTransform) return;
    const num = parseFloat(value);
    if (isNaN(num)) return;
    const parts = field.split(".");
    if (parts.length === 2) {
      const [group, axis] = parts;
      const pos = activeTransform.position;
      const sc = activeTransform.scale;
      if (group === "position") {
        updateTransform({
          position: {
            x: axis === 'x' ? num : pos.x,
            y: axis === 'y' ? num : pos.y,
            z: axis === 'z' ? num : pos.z,
          },
        });
      } else if (group === "scale") {
        updateTransform({
          scale: {
            x: axis === 'x' ? Math.max(0.01, num) : sc.x,
            y: axis === 'y' ? Math.max(0.01, num) : sc.y,
          },
        });
      }
    } else if (field === "rotation") {
      updateTransform({ rotation: num });
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-header-top">
          <h2 className="panel-title">Surfaces</h2>
          <span className="panel-count">{allShapes.length}</span>
        </div>
        <p className="panel-subtitle">Projection surfaces and warps</p>
      </div>

      <div className="panel-toolbar">
        <button className="panel-btn panel-btn-primary" onClick={handleAddSurface}>
          ＋ New Surface
        </button>
        <button className="panel-btn" onClick={handleDuplicate}>
          Duplicate
        </button>
      </div>

      <div className="panel-list">
        {allShapes.map((s) => (
          <div
            key={s.id}
            className={`panel-item ${activeShapeId === s.id ? "panel-item-active" : ""}`}
            onClick={() => onSelectShape(s.id)}
          >
            <div className="panel-item-left">
              <div className="panel-item-icon">◆</div>
              <div className="panel-item-info">
                <span className="panel-item-name">{s.name}</span>
                <span className="panel-item-meta">
                  {s.type} · {s.vertices.length} pts
                </span>
              </div>
            </div>
            <div className="panel-item-actions">
              <button
                className="panel-icon-btn"
                title={s.locked ? "Hidden" : "Visible"}
                onClick={(e) => handleToggleVisibility(s.id, e)}
              >
                {s.locked ? "👁‍🗨" : "👁"}
              </button>
              <button
                className="panel-icon-btn"
                title={s.locked ? "Locked" : "Unlocked"}
                onClick={(e) => handleToggleLock(s.id, e)}
              >
                {s.locked ? "🔒" : "🔓"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ─── TRANSFORM PROPERTIES ─────────────── */}
      {activeTransform && (
        <div className="panel-section">
          <div className="panel-section-title">Surface Properties</div>

          {/* Position — X Y Z */}
          <div className="panel-label" style={{ fontSize: 10, marginBottom: 4, opacity: 0.6 }}>
            Position
          </div>
          <div className="panel-num-row">
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#FF4444" }}>X</span>
              <input
                className="panel-num-input"
                type="number"
                step="0.01"
                value={Number(activeTransform.position.x).toFixed(2)}
                onChange={(e) => handleNumChange("position.x", e.target.value)}
              />
            </div>
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#44FF44" }}>Y</span>
              <input
                className="panel-num-input"
                type="number"
                step="0.01"
                value={Number(activeTransform.position.y).toFixed(2)}
                onChange={(e) => handleNumChange("position.y", e.target.value)}
              />
            </div>
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#4488FF" }}>Z</span>
              <input
                className="panel-num-input"
                type="number"
                step="0.01"
                value={Number(activeTransform.position.z).toFixed(2)}
                onChange={(e) => handleNumChange("position.z", e.target.value)}
              />
            </div>
          </div>

          {/* Rotation */}
          <div className="panel-label" style={{ fontSize: 10, marginTop: 8, marginBottom: 4, opacity: 0.6 }}>
            Rotation
          </div>
          <div className="panel-num-row">
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#818CF8" }}>Z°</span>
              <input
                className="panel-num-input"
                type="number"
                step="1"
                value={Math.round(activeTransform.rotation)}
                onChange={(e) => handleNumChange("rotation", e.target.value)}
              />
            </div>
          </div>

          {/* Scale — X Y */}
          <div className="panel-label" style={{ fontSize: 10, marginTop: 8, marginBottom: 4, opacity: 0.6 }}>
            Scale
          </div>
          <div className="panel-num-row">
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#FF8888" }}>W</span>
              <input
                className="panel-num-input"
                type="number"
                step="0.01"
                min="0.01"
                value={Number(activeTransform.scale.x).toFixed(2)}
                onChange={(e) => handleNumChange("scale.x", e.target.value)}
              />
            </div>
            <div className="panel-num-field">
              <span className="panel-num-axis" style={{ color: "#88FF88" }}>H</span>
              <input
                className="panel-num-input"
                type="number"
                step="0.01"
                min="0.01"
                value={Number(activeTransform.scale.y).toFixed(2)}
                onChange={(e) => handleNumChange("scale.y", e.target.value)}
              />
            </div>
          </div>

          {/* Quick transform actions */}
          <div className="panel-grid-2col" style={{ marginTop: 10 }}>
            <button
              className="panel-action-btn"
              onClick={() => {
                const b = shapes.getBounds(activeShapeId!);
                if (b) {
                  updateTransform({
                    position: { x: 0, y: 0, z: 0 },
                    rotation: 0,
                    scale: { x: 1, y: 1 },
                  });
                }
              }}
            >
              ↺ Reset Transform
            </button>
            <button
              className="panel-action-btn"
              onClick={() => {
                const b = shapes.getBounds(activeShapeId!);
                if (b) updateTransform({ position: { ...activeTransform.position, x: 0, y: 0 } });
              }}
            >
              ◉ Center
            </button>
          </div>
        </div>
      )}

      <div className="panel-section">
        <div className="panel-section-title">Quick Actions</div>
        <div className="panel-grid-2col">
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Auto Keystone")}>
            ⇱ Auto Keystone
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] 4-Corner Pin")}>
            ⇲ 4-Corner Pin
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Bézier Curve")}>
            ⤡ Bézier Curve
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Cylinder Warp")}>
            ⟲ Cylinder Warp
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Edge Blend")}>
            ◻ Edge Blend
          </button>
          <button className="panel-action-btn" onClick={() => console.log("[CHROMA] Test Pattern")}>
            ◎ Test Pattern
          </button>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Surface Settings</div>
        <div className="panel-row">
          <span className="panel-label">Type</span>
          <select className="panel-select" value={activeShape?.type ?? "quad"}>
            <option value="quad">Quad</option>
            <option value="mesh">Mesh</option>
            <option value="triangle">Triangle</option>
            <option value="polygon">Polygon</option>
            <option value="ellipse">Ellipse</option>
          </select>
        </div>
        <div className="panel-row">
          <span className="panel-label">Vertices</span>
          <span className="panel-value">{activeShape?.vertices.length ?? 0}</span>
        </div>
        <div className="panel-row">
          <span className="panel-label">Aspect ratio</span>
          <select className="panel-select">
            <option>16:9</option>
            <option>16:10</option>
            <option>4:3</option>
            <option>1:1</option>
            <option>Custom</option>
          </select>
        </div>
        <div className="panel-row">
          <span className="panel-label">Output</span>
          <select className="panel-select">
            <option>Display 1</option>
            <option>Display 2</option>
            <option>Window</option>
          </select>
        </div>
      </div>
    </div>
  );
}
