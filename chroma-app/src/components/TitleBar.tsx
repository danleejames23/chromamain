import "./TitleBar.css";

interface TitleBarProps {
  projectorOutput?: boolean;
  streaming?: boolean;
}

/** Safely invoke a Tauri window method, no-op if not in Tauri */
function tauriWindowAction(action: "minimize" | "toggleMaximize" | "close") {
  try {
    const w = (window as any).__TAURI__?.window?.getCurrent();
    if (w && typeof w[action] === "function") {
      w[action]();
    }
  } catch {
    // not running in Tauri — safe no-op
  }
}

export default function TitleBar({ projectorOutput, streaming }: TitleBarProps) {
  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar-left">
        <div className="titlebar-logo">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
            <path
              d="M16 2L30 12V20L16 30L2 20V12L16 2Z"
              stroke="url(#prism)"
              strokeWidth="1.5"
              fill="rgba(99,102,241,0.12)"
            />
            <path
              d="M16 6L8 11V21L16 26L24 21V11L16 6Z"
              stroke="url(#prism)"
              strokeWidth="1"
              fill="rgba(99,102,241,0.06)"
            />
            <line x1="16" y1="6" x2="16" y2="26" stroke="#6366F1" strokeWidth="1" opacity="0.4" />
            <defs>
              <linearGradient id="prism" x1="2" y1="2" x2="30" y2="30">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="50%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#818CF8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span className="titlebar-title">CHROMA</span>
        <span className="titlebar-version">v0.1.0</span>
      </div>
      <div className="titlebar-center">
        {projectorOutput ? (
          <span className={`titlebar-status ${streaming ? "titlebar-status-live" : ""}`}>
            {streaming ? "● Projector Live" : "Projector Connected"}
          </span>
        ) : (
          <span className="titlebar-status">Ready</span>
        )}
      </div>
      <div className="titlebar-right">
        <div className="titlebar-window-controls">
          <button className="titlebar-btn" onClick={() => tauriWindowAction("minimize")}>
            <svg width="12" height="12" viewBox="0 0 12 1"><line x1="0" y1="0.5" x2="12" y2="0.5" stroke="currentColor" strokeWidth="1"/></svg>
          </button>
          <button className="titlebar-btn" onClick={() => tauriWindowAction("toggleMaximize")}>
            <svg width="12" height="12" viewBox="0 0 12 12"><rect x="1" y="1" width="10" height="10" stroke="currentColor" strokeWidth="1" fill="none"/></svg>
          </button>
          <button className="titlebar-btn titlebar-close" onClick={() => tauriWindowAction("close")}>
            <svg width="12" height="12" viewBox="0 0 12 12"><line x1="1" y1="1" x2="11" y2="11" stroke="currentColor" strokeWidth="1.5"/><line x1="11" y1="1" x2="1" y2="11" stroke="currentColor" strokeWidth="1.5"/></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
