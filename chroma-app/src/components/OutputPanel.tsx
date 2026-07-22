import "./OutputPanel.css";

interface OutputPanelProps {
  onToggleOutput: () => void;
  projectorOutput: boolean;
}

export default function OutputPanel({
  onToggleOutput,
  projectorOutput,
}: OutputPanelProps) {
  const statusLabel = !projectorOutput
    ? "Not connected"
    : "HY300 Pro Plus (HDMI)";

  return (
    <footer className="output-panel">
      <div className="output-left">
        <span className="output-label">Projector:</span>
        <span className={`output-value ${projectorOutput ? "output-value-active" : ""}`}>{statusLabel}</span>
      </div>
      <div className="output-center">
        <button
          className={`output-btn ${projectorOutput ? "output-btn-stop" : "output-btn-play"}`}
          onClick={onToggleOutput}
        >
          {projectorOutput ? "⏹ Stop Output" : "⏵ Start Output"}
        </button>
      </div>
      <div className="output-right">
        <span className="output-fps">{projectorOutput ? "Streaming" : "— fps"}</span>
        <span className="output-res">1920×1080</span>
        <span className="output-format">HDMI</span>
      </div>
    </footer>
  );
}
