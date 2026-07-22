import { useState } from "react";
import "../styles/panel.css";
import type SourceManager from "../core/SourceManager";
import type ShapeManager from "../core/ShapeManager";
import type LayerManager from "../core/LayerManager";

interface MediaPanelProps {
  sources: SourceManager;
  shapes: ShapeManager;
  layers: LayerManager;
  activeSourceId: string;
  activeShapeId: string;
  onSelectSource: (id: string) => void;
}

export default function MediaPanel({
  sources,
  shapes,
  layers,
  activeSourceId,
  activeShapeId,
  onSelectSource,
}: MediaPanelProps) {
  const [tab, setTab] = useState<"library" | "local" | "ndi">("library");
  const allSources = sources.getAllSources();

  const handleAddTestPattern = (pattern: string) => {
    const src = sources.addSource("test-pattern", {
      pattern: pattern as any,
    } as any);
    onSelectSource(src.id);

    // Create a layer if there's no active one
    if (activeShapeId) {
      layers.addLayer(src.id, activeShapeId, undefined, { name: src.name });
    }
  };

  const handleAddColor = () => {
    const src = sources.addSource("color", { color: "#6366F1" });
    onSelectSource(src.id);
    if (activeShapeId) {
      layers.addLayer(src.id, activeShapeId, undefined, { name: src.name });
    }
  };

  const handleImport = () => {
    console.log("[CHROMA] Import — opening file dialog...");
  };

  const handleBrowseFiles = () => {
    console.log("[CHROMA] Browse Files — opening system file picker...");
  };

  const handleScanNetwork = () => {
    console.log("[CHROMA] Scan NDI Network — searching for sources...");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-header-top">
          <h2 className="panel-title">Media</h2>
        </div>
        <p className="panel-subtitle">Content sources and generators</p>
      </div>

      <div className="panel-tabs">
        <button
          className={`panel-tab ${tab === "library" ? "active" : ""}`}
          onClick={() => setTab("library")}
        >
          Library
        </button>
        <button
          className={`panel-tab ${tab === "local" ? "active" : ""}`}
          onClick={() => setTab("local")}
        >
          Local Files
        </button>
        <button
          className={`panel-tab ${tab === "ndi" ? "active" : ""}`}
          onClick={() => setTab("ndi")}
        >
          NDI / Syphon
        </button>
      </div>

      {tab === "library" && (
        <>
          <div className="panel-section">
            <div className="panel-section-title">Active Sources ({allSources.length})</div>
            {allSources.length > 0 ? (
              <div className="panel-list">
                {allSources.map((s) => (
                  <div
                    key={s.id}
                    className={`panel-item ${activeSourceId === s.id ? "panel-item-active" : ""}`}
                    onClick={() => onSelectSource(s.id)}
                  >
                    <div className="panel-item-left">
                      <div className="panel-item-icon">
                        {s.type === "color" ? "🎨" : s.type === "test-pattern" ? "▦" : s.type === "image" ? "🖼" : "🎬"}
                      </div>
                      <div className="panel-item-info">
                        <span className="panel-item-name">{s.name}</span>
                        <span className="panel-item-meta">{s.type}{s.pattern ? ` · ${s.pattern}` : ""}</span>
                      </div>
                    </div>
                    <div className="panel-item-actions">
                      <button
                        className="panel-icon-btn"
                        title="Remove source"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Also remove any layers using this source
                          const relatedLayers = layers.getLayersForSource(s.id);
                          relatedLayers.forEach(l => layers.removeLayer(l.id));
                          sources.removeSource(s.id);
                          if (activeSourceId === s.id) {
                            const remaining = sources.getAllSources();
                            onSelectSource(remaining.length > 0 ? remaining[remaining.length - 1].id : "");
                          }
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="panel-info">
                <span className="panel-info-icon">ℹ</span>
                <span>No sources yet. Create one below.</span>
              </div>
            )}
          </div>

          <div className="panel-section">
            <div className="panel-section-title">Generators</div>
            <div className="generator-grid">
              <div className="generator-item" onClick={() => handleAddTestPattern("color-bars")}>
                <div className="generator-preview">
                  <svg viewBox="0 0 80 45" width="100%" height="100%">
                    <rect x="0" y="0" width="11.4" height="45" fill="#6366F1" />
                    <rect x="11.4" y="0" width="11.4" height="45" fill="#22C55E" />
                    <rect x="22.8" y="0" width="11.4" height="45" fill="#EF4444" />
                    <rect x="34.2" y="0" width="11.4" height="45" fill="#F59E0B" />
                    <rect x="45.6" y="0" width="11.4" height="45" fill="#22D3EE" />
                    <rect x="57" y="0" width="11.4" height="45" fill="#A855F7" />
                    <rect x="68.4" y="0" width="11.6" height="45" fill="#ffffff" />
                  </svg>
                </div>
                <div className="generator-name">Color Bars</div>
              </div>
              <div className="generator-item" onClick={() => handleAddTestPattern("grid")}>
                <div className="generator-preview" style={{ background: '#0A0A0E' }}>
                  <svg viewBox="0 0 80 45" width="100%" height="100%">
                    <line x1="0" y1="22.5" x2="80" y2="22.5" stroke="#6366F1" strokeWidth="0.5" opacity="0.5" />
                    <line x1="40" y1="0" x2="40" y2="45" stroke="#6366F1" strokeWidth="0.5" opacity="0.5" />
                    <rect x="10" y="10" width="60" height="25" fill="none" stroke="#22D3EE" strokeWidth="0.5" opacity="0.6" />
                  </svg>
                </div>
                <div className="generator-name">Grid</div>
              </div>
              <div className="generator-item" onClick={() => handleAddTestPattern("focus")}>
                <div className="generator-preview" style={{ background: '#0A0A0E' }}>
                  <svg viewBox="0 0 80 45" width="100%" height="100%">
                    <circle cx="40" cy="22.5" r="15" fill="none" stroke="#ffffff" strokeWidth="0.3" opacity="0.5" />
                    <line x1="40" y1="2" x2="40" y2="43" stroke="#ffffff" strokeWidth="0.3" opacity="0.4" />
                    <line x1="10" y1="22.5" x2="70" y2="22.5" stroke="#ffffff" strokeWidth="0.3" opacity="0.4" />
                  </svg>
                </div>
                <div className="generator-name">Focus</div>
              </div>
              <div className="generator-item" onClick={handleAddColor}>
                <div className="generator-preview" style={{ background: 'linear-gradient(135deg, #6366F1, #22D3EE, #A855F7)' }}>
                </div>
                <div className="generator-name">Color</div>
              </div>
            </div>
          </div>

          <div className="panel-section">
            <div className="panel-section-title">Source Settings</div>
            <div className="panel-row">
              <span className="panel-label">Output resolution</span>
              <select className="panel-select">
                <option>Match surface</option>
                <option>1920×1080</option>
                <option>1280×720</option>
                <option>Custom</option>
              </select>
            </div>
            <div className="panel-row">
              <span className="panel-label">Frame rate</span>
              <select className="panel-select">
                <option>60 fps</option>
                <option>30 fps</option>
                <option>24 fps</option>
              </select>
            </div>
          </div>
        </>
      )}

      {tab === "local" && (
        <div className="panel-dropzone">
          <div className="dropzone-content">
            <span className="dropzone-icon">📁</span>
            <span className="dropzone-text">Drop media files here</span>
            <span className="dropzone-hint">or click to browse</span>
            <button className="panel-btn panel-btn-primary" style={{ marginTop: 12 }} onClick={handleBrowseFiles}>
              Browse Files
            </button>
          </div>
          <div className="dropzone-formats">
            Supported: MP4, MOV, PNG, JPG, WebM, GIF
          </div>
        </div>
      )}

      {tab === "ndi" && (
        <div className="panel-section">
          <div className="panel-section-title">NDI Sources</div>
          <div className="panel-info">
            <span className="panel-info-icon">ℹ</span>
            <span>No NDI sources found on network. Ensure NDI tools are running.</span>
          </div>
          <button className="panel-btn" style={{ marginTop: 8, width: '100%' }} onClick={handleScanNetwork}>
            🔄 Scan Network
          </button>
          <div className="panel-section-title" style={{ marginTop: 16 }}>Syphon Server</div>
          <div className="panel-row">
            <span className="panel-label">Enable server</span>
            <label className="toggle">
              <input type="checkbox" />
              <span className="toggle-track"></span>
            </label>
          </div>
          <div className="panel-row">
            <span className="panel-label">Server name</span>
            <input type="text" className="panel-input" defaultValue="CHROMA Output" />
          </div>
        </div>
      )}
    </div>
  );
}
