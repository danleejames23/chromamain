import { useState } from "react";
import "./RightSidebar.css";

type RightTab = "surface" | "media" | "output";
type WarpMode = "keystone" | "cornerpin" | "bezier" | "cylinder" | "fisheye" | "spherical";

export default function RightSidebar() {
  const [activeTab, setActiveTab] = useState<RightTab>("surface");

  // Warp mode state
  const [warpMode, setWarpMode] = useState<WarpMode>("cornerpin");

  // Transform inputs - managed with refs via onChange
  const [transform, setTransform] = useState({ posX: 0, posY: 0, width: 1.5, height: 1.5, rot: 0, skewX: 0, skewY: 0 });

  // Output sliders
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [opacity, setOpacity] = useState(100);
  const [gamma, setGamma] = useState(100);

  // Edge blend
  const [blendLeft, setBlendLeft] = useState(0);
  const [blendRight, setBlendRight] = useState(0);
  const [blendTop, setBlendTop] = useState(0);
  const [blendBottom, setBlendBottom] = useState(0);

  // Mask
  const [feather, setFeather] = useState(0);

  // Color correction
  const [hueShift, setHueShift] = useState(0);
  const [temperature, setTemperature] = useState(0);
  const [tint, setTint] = useState(0);

  const handleWarpMode = (mode: WarpMode) => {
    setWarpMode(mode);
    console.log(`[CHROMA] Warp mode: ${mode}`);
  };

  const handleQuickAction = (action: string) => {
    console.log(`[CHROMA] Quick action: ${action}`);
  };

  return (
    <aside className="right-sidebar">
      <div className="rs-header">
        <h3>Properties</h3>
        <div className="rs-tabs">
          <button
            className={`rs-tab ${activeTab === "surface" ? "active" : ""}`}
            onClick={() => setActiveTab("surface")}
          >
            Surface
          </button>
          <button
            className={`rs-tab ${activeTab === "media" ? "active" : ""}`}
            onClick={() => setActiveTab("media")}
          >
            Media
          </button>
          <button
            className={`rs-tab ${activeTab === "output" ? "active" : ""}`}
            onClick={() => setActiveTab("output")}
          >
            Output
          </button>
        </div>
      </div>

      <div className="rs-scroll">
        {/* Transform */}
        <div className="rs-group">
          <div className="rs-group-title">Transform</div>
          <div className="rs-matrix">
            <div className="rs-matrix-label"></div>
            <div className="rs-matrix-label">X</div>
            <div className="rs-matrix-label">Y</div>
            <div className="rs-matrix-label">W</div>
            <div className="rs-matrix-label">H</div>
            <div className="rs-matrix-label">Pos</div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.posX}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, posX: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.posY}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, posY: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.width}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, width: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.height}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, height: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-label">Rot</div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.rot}
                step={1}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, rot: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-cell rs-matrix-empty"></div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.skewX}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, skewX: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="rs-matrix-cell">
              <input
                type="number"
                value={transform.skewY}
                step={0.01}
                className="rs-input rs-input-mono"
                onChange={(e) => setTransform((t) => ({ ...t, skewY: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
        </div>

        {/* Warp Mode */}
        <div className="rs-group">
          <div className="rs-group-title">Warp</div>
          <div className="rs-btn-grid rs-btn-grid-3">
            <button
              className={`rs-btn ${warpMode === "keystone" ? "active" : ""}`}
              onClick={() => handleWarpMode("keystone")}
            >
              ⇱ Keystone
            </button>
            <button
              className={`rs-btn ${warpMode === "cornerpin" ? "active" : ""}`}
              onClick={() => handleWarpMode("cornerpin")}
            >
              ⇲ Corner Pin
            </button>
            <button
              className={`rs-btn ${warpMode === "bezier" ? "active" : ""}`}
              onClick={() => handleWarpMode("bezier")}
            >
              ⤡ Bézier
            </button>
            <button
              className={`rs-btn ${warpMode === "cylinder" ? "active" : ""}`}
              onClick={() => handleWarpMode("cylinder")}
            >
              ⟲ Cylinder
            </button>
            <button
              className={`rs-btn ${warpMode === "fisheye" ? "active" : ""}`}
              onClick={() => handleWarpMode("fisheye")}
            >
              ◻ Fisheye
            </button>
            <button
              className={`rs-btn ${warpMode === "spherical" ? "active" : ""}`}
              onClick={() => handleWarpMode("spherical")}
            >
              ⟐ Spherical
            </button>
          </div>
        </div>

        {/* Quick Warp */}
        <div className="rs-group">
          <div className="rs-group-title">Quick Adjust</div>
          <div className="rs-btn-grid rs-btn-grid-4">
            <button className="rs-btn rs-btn-icon" title="Flip Horizontal" onClick={() => handleQuickAction("flip-h")}>
              ↔
            </button>
            <button className="rs-btn rs-btn-icon" title="Flip Vertical" onClick={() => handleQuickAction("flip-v")}>
              ↕
            </button>
            <button className="rs-btn rs-btn-icon" title="Rotate 90°" onClick={() => handleQuickAction("rotate-90")}>
              ↻
            </button>
            <button className="rs-btn rs-btn-icon" title="Reset" onClick={() => {
              handleQuickAction("reset");
              setTransform({ posX: 0, posY: 0, width: 1.5, height: 1.5, rot: 0, skewX: 0, skewY: 0 });
              setBrightness(100);
              setContrast(100);
              setSaturation(100);
              setOpacity(100);
              setGamma(100);
              setBlendLeft(0);
              setBlendRight(0);
              setBlendTop(0);
              setBlendBottom(0);
              setFeather(0);
              setHueShift(0);
              setTemperature(0);
              setTint(0);
            }}>
              ⌂
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="rs-group">
          <div className="rs-group-title">Output</div>
          <div className="rs-row">
            <span className="rs-label">Brightness</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={100}
                value={brightness}
                className="rs-slider"
                onChange={(e) => setBrightness(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{brightness}%</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Contrast</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={100}
                value={contrast}
                className="rs-slider"
                onChange={(e) => setContrast(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{contrast}%</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Saturation</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={200}
                value={saturation}
                className="rs-slider"
                onChange={(e) => setSaturation(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{saturation}%</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Opacity</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                className="rs-slider"
                onChange={(e) => setOpacity(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{opacity}%</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Blend mode</span>
            <select className="rs-select">
              <option>Normal</option>
              <option>Add</option>
              <option>Multiply</option>
              <option>Screen</option>
              <option>Overlay</option>
              <option>Difference</option>
              <option>Color Dodge</option>
            </select>
          </div>
          <div className="rs-row">
            <span className="rs-label">Gamma</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={50}
                max={250}
                value={gamma}
                className="rs-slider"
                onChange={(e) => setGamma(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{(gamma / 100).toFixed(1)}</span>
            </div>
          </div>
        </div>

        {/* Edge Blend */}
        <div className="rs-group">
          <div className="rs-group-title">Edge Blend</div>
          <div className="rs-row">
            <span className="rs-label">Left</span>
            <input
              type="range"
              min={0}
              max={100}
              value={blendLeft}
              className="rs-slider rs-slider-wide"
              onChange={(e) => setBlendLeft(parseInt(e.target.value))}
            />
          </div>
          <div className="rs-row">
            <span className="rs-label">Right</span>
            <input
              type="range"
              min={0}
              max={100}
              value={blendRight}
              className="rs-slider rs-slider-wide"
              onChange={(e) => setBlendRight(parseInt(e.target.value))}
            />
          </div>
          <div className="rs-row">
            <span className="rs-label">Top</span>
            <input
              type="range"
              min={0}
              max={100}
              value={blendTop}
              className="rs-slider rs-slider-wide"
              onChange={(e) => setBlendTop(parseInt(e.target.value))}
            />
          </div>
          <div className="rs-row">
            <span className="rs-label">Bottom</span>
            <input
              type="range"
              min={0}
              max={100}
              value={blendBottom}
              className="rs-slider rs-slider-wide"
              onChange={(e) => setBlendBottom(parseInt(e.target.value))}
            />
          </div>
          <div className="rs-row">
            <span className="rs-label">Curve</span>
            <select className="rs-select">
              <option>Linear</option>
              <option>Smooth</option>
              <option>Sharp</option>
            </select>
          </div>
        </div>

        {/* Mask */}
        <div className="rs-group">
          <div className="rs-group-title">Mask</div>
          <div className="rs-btn-grid rs-btn-grid-2">
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Add Mask")}>
              ＋ Add Mask
            </button>
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Invert Mask")}>
              ◇ Invert
            </button>
          </div>
          <div className="rs-row" style={{ marginTop: 8 }}>
            <span className="rs-label">Mask type</span>
            <select className="rs-select">
              <option>None</option>
              <option>Alpha Mask</option>
              <option>Luma Key</option>
              <option>Chroma Key</option>
              <option>Shape Mask</option>
            </select>
          </div>
          <div className="rs-row">
            <span className="rs-label">Feather</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={50}
                value={feather}
                className="rs-slider"
                onChange={(e) => setFeather(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{feather}px</span>
            </div>
          </div>
        </div>

        {/* Color Correction */}
        <div className="rs-group">
          <div className="rs-group-title">Color Correction</div>
          <div className="rs-row">
            <span className="rs-label">Hue shift</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={0}
                max={360}
                value={hueShift}
                className="rs-slider"
                onChange={(e) => setHueShift(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{hueShift}°</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Temperature</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={-100}
                max={100}
                value={temperature}
                className="rs-slider"
                onChange={(e) => setTemperature(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{temperature > 0 ? `+${temperature}` : temperature}</span>
            </div>
          </div>
          <div className="rs-row">
            <span className="rs-label">Tint</span>
            <div className="rs-slider-row">
              <input
                type="range"
                min={-100}
                max={100}
                value={tint}
                className="rs-slider"
                onChange={(e) => setTint(parseInt(e.target.value))}
              />
              <span className="rs-slider-val">{tint > 0 ? `+${tint}` : tint}</span>
            </div>
          </div>
        </div>

        {/* Test Patterns */}
        <div className="rs-group">
          <div className="rs-group-title">Test Patterns</div>
          <div className="rs-btn-grid rs-btn-grid-2">
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Test Pattern: Grid")}>
              ▦ Grid
            </button>
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Test Pattern: Crosshatch")}>
              ▣ Crosshatch
            </button>
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Test Pattern: Color Bars")}>
              ▤ Color Bars
            </button>
            <button className="rs-btn" onClick={() => console.log("[CHROMA] Test Pattern: Focus Dot")}>
              ◉ Focus Dot
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
