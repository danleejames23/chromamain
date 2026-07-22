import { useState } from "react";
import "../styles/panel.css";

interface Preset {
  id: string;
  name: string;
  surfaces: number;
  layers: number;
  thumbnail: string;
}

const initialPresets: Preset[] = [
  { id: "p1", name: "Default Grid", surfaces: 1, layers: 2, thumbnail: "grid" },
  { id: "p2", name: "Dual Projector", surfaces: 2, layers: 3, thumbnail: "dual" },
  { id: "p3", name: "Cylinder Wrap", surfaces: 1, layers: 1, thumbnail: "cylinder" },
  { id: "p4", name: "Corner Blend", surfaces: 2, layers: 2, thumbnail: "corner" },
  { id: "p5", name: "Stage Backdrop", surfaces: 1, layers: 4, thumbnail: "stage" },
  { id: "p6", name: "Custom", surfaces: 3, layers: 5, thumbnail: "custom" },
];

export default function PresetsPanel() {
  const [presets] = useState<Preset[]>(initialPresets);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    console.log(`[CHROMA] Selected preset: ${presets.find((p) => p.id === id)?.name}`);
  };

  const handleSaveCurrent = () => {
    console.log("[CHROMA] Save Current — saving current surface/layer config as preset...");
  };

  const handleImport = () => {
    console.log("[CHROMA] Import preset — opening file dialog...");
  };

  const handleExport = () => {
    const selected = presets.find((p) => p.id === selectedPresetId);
    console.log(`[CHROMA] Export preset — exporting ${selected?.name ?? "selected"}...`);
  };

  const handleExportAll = () => {
    console.log("[CHROMA] Export All — exporting all presets...");
  };

  const handleImportBundle = () => {
    console.log("[CHROMA] Import Bundle — opening bundle file...");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-header-top">
          <h2 className="panel-title">Presets</h2>
          <span className="panel-count">{presets.length}</span>
        </div>
        <p className="panel-subtitle">Save and load surface configurations</p>
      </div>

      <div className="panel-toolbar">
        <button className="panel-btn panel-btn-primary" onClick={handleSaveCurrent}>
          💾 Save Current
        </button>
        <button className="panel-btn" onClick={handleImport}>
          Import
        </button>
        <button className="panel-btn" onClick={handleExport}>
          Export
        </button>
      </div>

      <div className="preset-grid">
        {presets.map((p) => (
          <div
            key={p.id}
            className={`preset-card ${selectedPresetId === p.id ? "preset-card-selected" : ""}`}
            onClick={() => handleSelectPreset(p.id)}
          >
            <div className="preset-thumb">
              <svg viewBox="0 0 80 50" width="100%" height="100%">
                <rect width="80" height="50" fill="var(--bg-elevated)" rx="4" />
                {p.thumbnail === "grid" && (
                  <>
                    <rect x="15" y="10" width="50" height="30" fill="none" stroke="var(--accent)" strokeWidth="0.8" rx="2" />
                    <line x1="40" y1="10" x2="40" y2="40" stroke="var(--accent)" strokeWidth="0.3" />
                    <line x1="15" y1="25" x2="65" y2="25" stroke="var(--accent)" strokeWidth="0.3" />
                  </>
                )}
                {p.thumbnail === "dual" && (
                  <>
                    <rect x="5" y="10" width="32" height="30" fill="none" stroke="var(--cyan)" strokeWidth="0.8" rx="2" />
                    <rect x="43" y="10" width="32" height="30" fill="none" stroke="var(--accent)" strokeWidth="0.8" rx="2" />
                    <line x1="39" y1="15" x2="39" y2="35" stroke="var(--text-muted)" strokeWidth="0.5" strokeDasharray="2 2" />
                  </>
                )}
                {p.thumbnail === "cylinder" && (
                  <ellipse cx="40" cy="25" rx="28" ry="16" fill="none" stroke="var(--green)" strokeWidth="0.8" />
                )}
                {p.thumbnail === "corner" && (
                  <>
                    <rect x="5" y="5" width="33" height="20" fill="none" stroke="var(--amber)" strokeWidth="0.8" rx="2" />
                    <rect x="42" y="25" width="33" height="20" fill="none" stroke="var(--accent)" strokeWidth="0.8" rx="2" />
                  </>
                )}
                {p.thumbnail === "stage" && (
                  <>
                    <rect x="10" y="18" width="60" height="22" fill="none" stroke="var(--accent)" strokeWidth="0.8" rx="2" />
                    <rect x="20" y="8" width="40" height="12" fill="none" stroke="var(--cyan)" strokeWidth="0.6" rx="2" />
                  </>
                )}
                {p.thumbnail === "custom" && (
                  <>
                    <rect x="8" y="8" width="25" height="18" fill="none" stroke="var(--accent)" strokeWidth="0.8" rx="2" />
                    <rect x="38" y="8" width="15" height="34" fill="none" stroke="var(--cyan)" strokeWidth="0.8" rx="2" />
                    <rect x="56" y="20" width="18" height="22" fill="none" stroke="var(--green)" strokeWidth="0.8" rx="2" />
                  </>
                )}
              </svg>
            </div>
            <div className="preset-info">
              <span className="preset-name">{p.name}</span>
              <span className="preset-meta">{p.surfaces} surface{p.surfaces > 1 ? "s" : ""} · {p.layers} layer{p.layers > 1 ? "s" : ""}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Preset Management</div>
        <div className="panel-row">
          <span className="panel-label">Auto-save</span>
          <label className="toggle">
            <input type="checkbox" defaultChecked />
            <span className="toggle-track"></span>
          </label>
        </div>
        <div className="panel-row">
          <span className="panel-label">Startup preset</span>
          <select className="panel-select">
            <option>Last session</option>
            <option>Default Grid</option>
            <option>None (blank)</option>
          </select>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Export / Import</div>
        <div className="panel-grid-2col">
          <button className="panel-action-btn" onClick={handleExportAll}>
            📤 Export All
          </button>
          <button className="panel-action-btn" onClick={handleImportBundle}>
            📥 Import Bundle
          </button>
        </div>
      </div>
    </div>
  );
}
