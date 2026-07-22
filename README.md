# CHROMA — Projection Mapping Workstation

CHROMA is a desktop-grade projection mapping environment built with React 18, Three.js, and Vite. It combines a production-ready UI shell with a realtime GLSL/Three render pipeline so you can warp any media source onto custom surfaces, preview changes live, and mirror the output to a dedicated projector window.

## Feature Highlights

- **Precision warping UI** – 4-point quad warper with live grid, axis helpers, and draggable handles.
- **Layered rendering graph** – Surfaces, media sources, and layers are model-driven so you can add new quads, map sources, and reorder blends without touching scene code.
- **Realtime projector output** – A frameless popup (`/projector.html`) receives JPEG frames at ~30–60 fps via `postMessage`, giving you a clean fullscreen feed for any HDMI display.
- **Test pattern + media sources** – Built-in SMPTE bars, grids, and focus charts plus hooks for solid-color and external image/video textures.
- **Production-ready chrome** – Custom title bar, sidebar panels (Surfaces, Media, Layers, Presets, Devices), right-side properties area, and bottom output status with Start/Stop control.
- **Tauri-ready shell** – Includes `src-tauri/` scaffolding so you can package CHROMA as a native Win/macOS/Linux app once the flow is nailed.

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite 5
- **3D Engine:** Three.js with @react-three/fiber / drei helpers
- **State/Model:** Custom `createModel()` graph (sources, shapes, layers, output commands)
- **Desktop Shell:** Tauri (configured but optional)

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server (launches Vite on port 1420)
npx vite --port 1420
```

Open http://localhost:1420 in your browser. The UI renders the main workspace plus the quad warper preview.

### Projector Output

1. Click **Start Output** in the bottom toolbar.
2. Allow popups when prompted – the app opens `/projector.html` in a new window.
3. Drag the warp handles in the main viewport; the projector window mirrors every frame.
4. Use **Stop Output** (or close the popup) to stop streaming.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite dev server (same as `npx vite`). |
| `npm run build` | Builds the production bundle. |
| `npm run preview` | Serves the built bundle locally. |
| `npm run tauri dev` | (Optional) Launches the Tauri shell for desktop testing. |

## Packaging for Desktop (optional)

If you want a dedicated desktop build:

```bash
npm run tauri build
```

This compiles the Vite frontend, then produces native binaries via Tauri (output under `src-tauri/target/`).

## Repository Structure

```
projector-mapper/
├── BRAND.md          # Brand language + palette reference
├── README.md         # This file
└── chroma-app/
    ├── public/       # Static assets (projector.html, test images)
    ├── src/          # React + Three source
    ├── src-tauri/    # Tauri manifest + Rust entrypoint
    ├── package.json  # Scripts + dependencies
    └── ...
```

## Roadmap Ideas

- Media playlist + timeline (per layer)
- DMX / Art-Net output drivers
- OSC/MIDI remote control
- Multi-projector calibration profiles
- G-buffer based blending / feathering between surfaces

---

**Tagline:** _Light, shaped._
