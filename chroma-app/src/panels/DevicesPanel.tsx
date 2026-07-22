import { useState } from "react";
import "../styles/panel.css";

interface BTDevice {
  id: string;
  name: string;
  type: "projector" | "speaker" | "remote" | "unknown";
  paired: boolean;
  connected: boolean;
  signal: number;
}

export default function DevicesPanel() {
  const [scanning, setScanning] = useState(false);
  const [pairedDevices, setPairedDevices] = useState<BTDevice[]>([
    { id: "hy300-1", name: "HY300 Pro Plus", type: "projector", paired: false, connected: false, signal: 0 },
  ]);
  const [nearbyDevices] = useState<BTDevice[]>([]);

  const handleScan = () => {
    setScanning(true);
    console.log("[CHROMA] Scanning for Bluetooth devices...");
    setTimeout(() => {
      setScanning(false);
      console.log("[CHROMA] Scan complete");
    }, 3000);
  };

  const handlePairNew = () => {
    console.log("[CHROMA] Pair New Device — opening pairing dialog...");
  };

  const handleToggleConnect = (deviceId: string) => {
    setPairedDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? { ...d, connected: !d.connected, paired: !d.connected || true }
          : d
      )
    );
    const device = pairedDevices.find((d) => d.id === deviceId);
    if (device) {
      console.log(
        `[CHROMA] ${device.connected ? "Disconnecting from" : "Connecting to"} ${device.name}...`
      );
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-header-top">
          <h2 className="panel-title">Devices</h2>
        </div>
        <p className="panel-subtitle">Projectors, displays &amp; bluetooth devices</p>
      </div>

      {/* Projector Info */}
      <div className="panel-section">
        <div className="panel-section-title">Active Projector</div>
        <div className="projector-card">
          <div className="projector-card-icon">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect x="4" y="12" width="32" height="20" rx="3" stroke="var(--accent)" strokeWidth="1.5" fill="var(--accent-dim)" />
              <rect x="8" y="8" width="24" height="4" rx="1" fill="var(--bg-hover)" />
              <circle cx="12" cy="28" r="2" fill="var(--cyan)" opacity="0.6" />
              <circle cx="28" cy="28" r="2" fill="var(--green)" />
              <rect x="4" y="32" width="8" height="3" rx="1" fill="var(--bg-hover)" />
              <rect x="28" y="32" width="8" height="3" rx="1" fill="var(--bg-hover)" />
            </svg>
          </div>
          <div className="projector-card-info">
            <span className="projector-card-name">HY300 Pro Plus</span>
            <span className="projector-card-meta">
              1920×1080 · HDMI · 60Hz
            </span>
            <div className="projector-card-status">
              <span className="status-dot status-dot-offline"></span>
              <span className="status-label">Not connected</span>
            </div>
          </div>
        </div>

        <div className="projector-conn-info" style={{ marginTop: 10 }}>
          <div className="panel-row">
            <span className="panel-label">Connection</span>
            <select className="panel-select">
              <option>HDMI (Display 2)</option>
              <option>WiFi Screen Mirror</option>
              <option>HDMI (Display 1)</option>
            </select>
          </div>
          <div className="panel-row">
            <span className="panel-label">Resolution</span>
            <select className="panel-select">
              <option>1920×1080 @ 60Hz</option>
              <option>1920×1080 @ 30Hz</option>
              <option>1280×720 @ 60Hz</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bluetooth */}
      <div className="panel-section">
        <div className="panel-section-title">Bluetooth Devices</div>
        <div className="panel-toolbar" style={{ padding: 0, border: 'none', marginBottom: 8 }}>
          <button
            className={`panel-btn ${scanning ? "panel-btn-primary" : ""}`}
            onClick={handleScan}
            disabled={scanning}
          >
            {scanning ? "⟳ Scanning..." : "🔍 Scan"}
          </button>
          <button className="panel-btn" onClick={handlePairNew}>
            Pair New
          </button>
        </div>

        {pairedDevices.length === 0 && nearbyDevices.length === 0 && (
          <div className="panel-info">
            <span className="panel-info-icon">ℹ</span>
            <span>No devices found. Ensure Bluetooth is enabled and scan for nearby devices.</span>
          </div>
        )}

        {pairedDevices.map((d) => (
          <div key={d.id} className="device-item">
            <div className="device-item-icon">
              {d.type === "projector" ? "⌯" : d.type === "speaker" ? "♪" : "◈"}
            </div>
            <div className="device-item-info">
              <div className="device-item-row">
                <span className="device-item-name">{d.name}</span>
                <span className={`device-item-badge ${d.connected ? "badge-connected" : ""}`}>
                  {d.connected ? "Connected" : "Paired"}
                </span>
              </div>
              <span className="device-item-meta">Bluetooth 5.0</span>
            </div>
            <button className="device-item-btn" onClick={() => handleToggleConnect(d.id)}>
              {d.connected ? "Disconnect" : "Connect"}
            </button>
          </div>
        ))}

        {nearbyDevices.map((d) => (
          <div key={d.id} className="device-item">
            <div className="device-item-icon">◈</div>
            <div className="device-item-info">
              <span className="device-item-name">{d.name}</span>
              <span className="device-item-meta">Signal: {d.signal}%</span>
            </div>
            <button className="device-item-btn">Pair</button>
          </div>
        ))}
      </div>

      {/* Projector Controls */}
      <div className="panel-section">
        <div className="panel-section-title">Projector Controls</div>
        <div className="panel-info" style={{ marginBottom: 8 }}>
          <span className="panel-info-icon">⌯</span>
          <span>Connect your projector via HDMI (Display 2) then start output below.</span>
        </div>
        <div className="panel-row">
          <span className="panel-label">Keystone</span>
          <div className="panel-slider-row">
            <input type="range" min={-40} max={40} defaultValue={0} className="panel-slider" />
            <span className="panel-slider-val">0°</span>
          </div>
        </div>
        <div className="panel-row">
          <span className="panel-label">Brightness</span>
          <div className="panel-slider-row">
            <input type="range" min={0} max={100} defaultValue={100} className="panel-slider" />
            <span className="panel-slider-val">100%</span>
          </div>
        </div>
        <div className="panel-row">
          <span className="panel-label">Screen mirror</span>
          <label className="toggle">
            <input type="checkbox" />
            <span className="toggle-track"></span>
          </label>
        </div>
      </div>

      {/* Display Info */}
      <div className="panel-section">
        <div className="panel-section-title">Display Info</div>
        <div className="panel-row">
          <span className="panel-label">Primary</span>
          <span className="panel-value">1920×1080 @ 60Hz</span>
        </div>
        <div className="panel-row">
          <span className="panel-label">Projector</span>
          <span className="panel-value">— (not detected)</span>
        </div>
        <div className="panel-row">
          <span className="panel-label">Output format</span>
          <select className="panel-select">
            <option>Match source</option>
            <option>1920×1080</option>
            <option>1080p cropped</option>
          </select>
        </div>
      </div>
    </div>
  );
}
