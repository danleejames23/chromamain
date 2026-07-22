import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import TitleBar from "./components/TitleBar";
import Sidebar from "./components/Sidebar";
import Canvas from "./components/Canvas";
import RightSidebar from "./components/RightSidebar";
import OutputPanel from "./components/OutputPanel";
import SurfacesPanel from "./panels/SurfacesPanel";
import MediaPanel from "./panels/MediaPanel";
import LayersPanel from "./panels/LayersPanel";
import PresetsPanel from "./panels/PresetsPanel";
import DevicesPanel from "./panels/DevicesPanel";
import EmptyPanel from "./panels/EmptyPanel";
import "./styles/app.css";
import { createModel } from "./core";
import type { RenderCommand, Vec2 } from "./core/types";

export type Panel = "surfaces" | "media" | "layers" | "presets" | "devices" | "settings" | "properties";

export default function App() {
  // ── Model ────────────────────────────────────
  const model = useMemo(() => createModel(), []);
  const { sources, shapes, layers, output } = model;

  // ── State ────────────────────────────────────
  const [activePanel, setActivePanel] = useState<Panel>("surfaces");
  const [showRightSidebar, setShowRightSidebar] = useState(true);
  const [projectorOutput, setProjectorOutput] = useState(false);
  const [renderCommands, setRenderCommands] = useState<RenderCommand[]>([]);
  const [activeSourceId, setActiveSourceId] = useState<string>("");
  const [activeShapeId, setActiveShapeId] = useState<string>("");

  const projectorWindowRef = useRef<Window | null>(null);

  // ── Initialize default scene ────────────────
  useEffect(() => {
    // Create a default test pattern source
    const src = sources.addSource("test-pattern", { pattern: "color-bars", name: "Test Pattern" });
    // Create a default quad shape
    const shp = shapes.addShape("quad", { name: "Surface 1" });
    // Link them with a layer
    layers.addLayer(src.id, shp.id, undefined, { name: "Layer 1" });

    setActiveSourceId(src.id);
    setActiveShapeId(shp.id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Subscribe to output updates ─────────────
  useEffect(() => {
    const unsub = output.onUpdate(() => {
      setRenderCommands([...output.getRenderCommands()]);
    });
    // Initial render
    setRenderCommands([...output.getRenderCommands()]);
    return unsub;
  }, [output]);

  // ── Projector output toggle ─────────────────
  const handleToggleOutput = useCallback(() => {
    if (projectorOutput) {
      if (projectorWindowRef.current && !projectorWindowRef.current.closed) {
        projectorWindowRef.current.close();
      }
      projectorWindowRef.current = null;
      setProjectorOutput(false);
    } else {
      const projUrl = window.location.origin + "/projector.html";
      const pw = window.open(projUrl, "chroma-projector",
        "width=1920,height=1080,menubar=no,toolbar=no,location=no,status=no"
      );
      if (pw) {
        projectorWindowRef.current = pw;
        setProjectorOutput(true);
      } else {
        alert("Popup blocked! Please allow popups for this site to open the projector output.\n\nAlternatively, open this URL in a new window:\n" + projUrl);
      }
    }
  }, [projectorOutput]);

  // ── Cleanup projector on unmount ────────────
  useEffect(() => {
    return () => {
      if (projectorWindowRef.current && !projectorWindowRef.current.closed) {
        projectorWindowRef.current.close();
      }
    };
  }, []);

  // ── Force re-render on transform change ────
  const [renderTick, setRenderTick] = useState(0);
  const handleTransformChange = useCallback(() => {
    setRenderTick((t) => t + 1);
  }, []);

  // ── Vertex drag handler ─────────────────────
  const handleVertexDrag = useCallback((shapeId: string, vertexIndex: number, pos: Vec2) => {
    const shape = shapes.getShape(shapeId);
    if (!shape) return;
    const newVerts = [...shape.vertices];
    newVerts[vertexIndex] = pos;
    shapes.updateShape(shapeId, { vertices: newVerts });
  }, [shapes]);

  // ── Render active panel ─────────────────────
  const renderPanel = () => {
    switch (activePanel) {
      case "surfaces":
        return (
          <SurfacesPanel
            shapes={shapes}
            activeShapeId={activeShapeId}
            onSelectShape={setActiveShapeId}
            onTransformChange={handleTransformChange}
          />
        );
      case "media":
        return (
          <MediaPanel
            sources={sources}
            shapes={shapes}
            layers={layers}
            activeSourceId={activeSourceId}
            activeShapeId={activeShapeId}
            onSelectSource={setActiveSourceId}
          />
        );
      case "layers":
        return (
          <LayersPanel
            layers={layers}
            sources={sources}
            shapes={shapes}
          />
        );
      case "presets":
        return <PresetsPanel />;
      case "devices":
        return <DevicesPanel />;
      default:
        return <EmptyPanel />;
    }
  };

  return (
    <div className="app">
      <TitleBar projectorOutput={projectorOutput} />
      <div className="app-body">
        <Sidebar
          activePanel={activePanel}
          onPanelChange={setActivePanel}
          onToggleRightSidebar={() => setShowRightSidebar(!showRightSidebar)}
        />
        <div className="panel-area">
          {renderPanel()}
        </div>
        <main className="main-area">
          <Canvas
            commands={renderCommands}
            projectorOutput={projectorOutput}
            onVertexDrag={handleVertexDrag}
            shapeManager={shapes}
            activeShapeId={activeShapeId}
          />
        </main>
        {showRightSidebar && <RightSidebar />}
      </div>
      <OutputPanel onToggleOutput={handleToggleOutput} projectorOutput={projectorOutput} />
    </div>
  );
}
