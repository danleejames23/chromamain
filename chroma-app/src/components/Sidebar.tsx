import "./Sidebar.css";

export type Panel = "surfaces" | "media" | "layers" | "presets" | "devices" | "settings" | "properties";

interface SidebarProps {
  activePanel: Panel;
  onPanelChange: (panel: Panel) => void;
  onToggleRightSidebar: () => void;
}

const topItems: { id: Panel; label: string; icon: string }[] = [
  { id: "surfaces", label: "Surfaces", icon: "◆" },
  { id: "media", label: "Media", icon: "▶" },
  { id: "layers", label: "Layers", icon: "☰" },
  { id: "devices", label: "Devices", icon: "⌯" },
  { id: "presets", label: "Presets", icon: "♺" },
];

export default function Sidebar({ activePanel, onPanelChange, onToggleRightSidebar }: SidebarProps) {
  return (
    <nav className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-icons">
          {topItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-icon ${activePanel === item.id ? "active" : ""}`}
              onClick={() => onPanelChange(item.id)}
              title={item.label}
            >
              <span className="sidebar-icon-symbol">{item.icon}</span>
              <span className="sidebar-icon-label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="sidebar-bottom">
        <button
          className={`sidebar-icon ${activePanel === "settings" ? "active" : ""}`}
          onClick={onToggleRightSidebar}
          title="Toggle Properties"
        >
          <span className="sidebar-icon-symbol">⚙</span>
          <span className="sidebar-icon-label">Props</span>
        </button>
      </div>
    </nav>
  );
}
