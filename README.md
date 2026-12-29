# Motion Graphics Template Gallery

A lightweight, local-first **Remotion Template Gallery & Live Video Overlay Preview** built with React, Vite, TypeScript, `@remotion/player`, and Zod.

Browse 86 transparent motion-graphics templates, tweak typography, accent lines, colors, easing curves, and layout live—**just like Premiere Pro's Essential Graphics panel**—preview them directly over local video footage without rendering first, save your presets, and export single templates with alpha transparency at up to 4K.

---

## Features

- **86 Transparent Motion-Graphics Templates**
  - 5 custom creator/real-estate templates (`Title MGFX V3`, `Subtitle Chapter Card`, `Host Name Intro`, `CTA Lower Third`, `Dynamic Checklist Callout`) + 81 MIT-licensed templates from [`reactvideoeditor/remotion-templates`](https://github.com/reactvideoeditor/remotion-templates) across 13 categories.
  - Every template renders on a transparent `<AbsoluteFill>` (`backgroundColor: "transparent"`) and supports the **`2.0-topic-span`** cue schema (`duration_sec`, `exit_buffer_sec` clamped `0.3–0.5s`, `exit_reason`).
- **Low-RAM Gallery Grid (8 GB Laptop Friendly)**
  - Uses `IntersectionObserver` lazy-mounting and paused hero frames—never mounts `<Video/>` inside grid cards; plays only on hover.
  - Instant category filter tabs and keyword search.
- **Premiere Pro–Style Essential Graphics Inspector**
  - **Content & Timing:** Edit text copy, theme/polarity, `duration_sec`, `exit_buffer_sec`, and unlimited dynamic checklist items (with independent per-item text and checkmark timestamps).
  - **Motion & Easing Curve:** Toggle **Transition In / Transition Out** independently, choose from 7 easing curves (`ease_out_cubic`, `ease_in_out_cubic`, `ease_out_quart`, `ease_out_expo`, `ease_out_back`, `linear`, or `custom_bezier` with live `X1/Y1/X2/Y2` sliders).
  - **Text & Typography:** **50 Google Fonts** (including `Inter`, `Montserrat`, `Lexend`, `Oswald`, `Playfair Display`, `Bebas Neue`, `JetBrains Mono`) loaded on demand to keep memory usage low, plus headline/sub sizes, letter spacing, and text color.
  - **Line, Border & Shape:** Accent line length, thickness, color, border width, and corner radius.
  - **Colors & Surface:** Primary accent, surface fill, pill fill/text colors, brand palette swatches, and transparent backdrop toggle.
  - **Align & Transform:** Global `X/Y`, independent **Headline** and **Sub/Pill** `X/Y` offsets, scale, container width (`30%–250%`), container height (`50%–220%`), and container padding.
- **Two-Layer Live Video Overlay Preview**
  - Switch between **Alpha Checkerboard**, **Dark `#1B1E22`**, **Light `#F4F5F2`**, or **Live Video Overlay**.
  - Drag-and-drop any local MP4/WebM (using `URL.createObjectURL` with automatic `URL.revokeObjectURL` cleanup) or stream a local project video via Vite's HTTP Range middleware.
  - Sync `start_time` directly to `<Video startFrom={Math.round(startTimeSec * fps)} />`, scrub frame-by-frame, toggle audio mute, and toggle **16:9 Action/Title Safe & YouTube 72px Player Bar** guides.
- **Save, Copy & Multi-Resolution Export**
  - **Save Template (`Ctrl+S`):** Persists edits to local disk (`saved-templates.json`) and immediately updates the Gallery Grid.
  - **Copy Cue JSON:** Exports a ready-to-paste `2.0-topic-span` cue entry.
  - **Download Video / Copy CLI:** Render and download the currently inspected template locally at **720p**, **1080p**, **1440p**, or **4K** in **WebM VP9 Alpha** (`yuva420p`), **ProRes 4444 MOV Alpha** (`yuva444p10le`), or **H.264 MP4**.

---

## Tech Stack

- **React 18** + **TypeScript** + **Vite 6**
- **Remotion 4** + **`@remotion/player`** + **`@remotion/cli`**
- **Zod** (schema-driven Essential Graphics inspector)

---

## Getting Started

### Prerequisites
- **Node.js 20+**
- **FFmpeg** on `PATH` (only required when using the **Download Video** render button)

### Install & Run

```bash
git clone https://github.com/jojosfplay99/motion-graphics-template-gallery.git
cd motion-graphics-template-gallery
npm install
npm run dev
```

Open `http://localhost:5178` in your browser.

### Production Build

```bash
npm run build
```

---

## Project Structure

```text
motion-graphics-template-gallery/
├── index.html
├── package.json
├── vite.config.ts                     # Local media Range streaming, /__saved persistence, & /__render endpoint
└── src/
    ├── App.tsx                        # Category filters, search, gallery grid, & saved state
    ├── styles.css                     # Dark studio UI, checkerboard, accordions, swatches
    ├── types/
    │   └── cueSchema.ts               # 2.0-topic-span Zod schema, 50 Google Fonts loader, easing resolver
    ├── templates/
    │   ├── registry.ts                # Central template registry (86 templates)
    │   ├── rveCatalog.ts              # Auto-registered catalog of 81 RVE MIT templates
    │   ├── RveTemplateWrapper.tsx     # Transparent backdrop + Essential Graphics + exit-buffer wrapper
    │   ├── TitleMgfxV3.tsx
    │   ├── SubtitleChapterCard.tsx
    │   ├── NameIntroFixedV1.tsx
    │   ├── CtaLowerThird.tsx
    │   ├── ChecklistCallout.tsx
    │   └── rve/                       # 81 imported MIT templates
    ├── compositions/
    │   ├── PreviewStage.tsx           # Two-layer <Video/> + transparent <Template/> + SafeZoneGuide
    │   └── RemotionRoot.tsx           # Remotion Root for single-template alpha CLI renders
    └── components/
        ├── GalleryCard.tsx            # Low-RAM IntersectionObserver card (hover to play)
        ├── InspectorModal.tsx         # Live overlay player, collapsible Background & Export accordions
        ├── ZodPropControls.tsx        # Premiere-style Essential Graphics accordion inspector
        └── SafeZoneGuide.tsx          # 16:9 action/title safe & YouTube 72px player bar overlay
```

---

## License

- Core gallery app and custom templates: **MIT License**
- Imported templates in `src/templates/rve/`: **MIT License** — originally created by [`reactvideoeditor/remotion-templates`](https://github.com/reactvideoeditor/remotion-templates).
