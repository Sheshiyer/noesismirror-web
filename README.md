<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=200&text=noesismirror&fontSize=50&fontAlignY=35&desc=Immersive%203D%20memory%20palace%20for%20witness%20premium%20packs&descAlignY=55&fontColor=ffffff" width="100%" />

</div>

<!-- readme-gen:start:badges -->
![Version](https://img.shields.io/badge/version-0.0.0-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Tests](https://img.shields.io/badge/tests-8%20passing-brightgreen?style=flat-square)
<!-- readme-gen:end:badges -->

<!-- readme-gen:start:tech-stack -->
<p align="center">
  <img src="https://skillicons.dev/icons?i=ts,react,threejs,tailwindcss,vite&theme=dark" alt="Tech Stack" />
</p>
<!-- readme-gen:end:tech-stack -->

<!-- readme-gen:start:social -->
<p align="center">
  <img src="https://img.shields.io/github/stars/Sheshiyer/noesismirror-web?style=flat-square&logo=github" alt="Stars" />
  <img src="https://img.shields.io/github/forks/Sheshiyer/noesismirror-web?style=flat-square" alt="Forks" />
  <img src="https://img.shields.io/github/issues/Sheshiyer/noesismirror-web?style=flat-square" alt="Issues" />
  <img src="https://img.shields.io/github/last-commit/Sheshiyer/noesismirror-web?style=flat-square" alt="Last Commit" />
</p>
<!-- readme-gen:end:social -->

<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=6,11,20&height=1" width="100%" />

> **noesismirror** turns a witness premium pack into a private, navigable 3D world. Each person gets a unique memory palace where beacons surface readings, audio, video, slides, and study guides — so deep chart insight becomes spatial discovery.

<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=6,11,20&height=1" width="100%" />

<!-- readme-gen:start:features -->
<table>
<tr>
<td width="50%" valign="top">

### 🌐 One World Per Person
Every `/p/:personId` route loads a bespoke terrain, palette, and beacon garden generated from the witness pack manifest.

</td>
<td width="50%" valign="top">

### 🗼 Beacons as Sections
Natal, timing, human design, numerology, synthesis, audio, and video each become a distinct landmark with its own flower morphology.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎮 Spatial Discovery
A third-person avatar explores the world. Approach a beacon to preview the asset, then open it in a non-intrusive overlay.

</td>
<td width="50%" valign="top">

### ⚡ Static-First, Dynamic-Ready
Build time generation of `world-config.json` means zero backend required for viewing. Regeneration endpoints can be added later.

</td>
</tr>
</table>
<!-- readme-gen:end:features -->

## Quick Start

```bash
git clone https://github.com/Sheshiyer/noesismirror-web.git
cd noesismirror-web
npm install
npm run dev
```

Run tests:

```bash
npm test
```

<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=6,11,20&height=1" width="100%" />

<!-- readme-gen:start:architecture -->
## Architecture

```mermaid
graph LR
    A[📱 Browser] -->|/p/:personId| B[⚛️ React App]
    B -->|loads| C[🗺️ world-config.json]
    B -->|renders| D[🌐 React Three Fiber Scene]
    D -->|beacons| E[🗼 Flower Variants]
    D -->|avatar| F[🚶 Character Controller]
    E -->|opens| G[📖 Asset Modal]
    C -->|built from| H[📄 manifest.json]
```
<!-- readme-gen:end:architecture -->

<!-- readme-gen:start:tree -->
## Project Structure

```
📦 noesismirror-web
├── 📂 src/
│   ├── 📂 components/   # UI components and asset modals
│   ├── 📂 hooks/        # Reusable React hooks
│   ├── 📂 stores/       # Zustand state stores
│   ├── 📂 types/        # TypeScript definitions
│   ├── 📂 utils/        # Manifest-to-world adapter
│   ├── 📂 world/        # 3D scene, terrain, beacons
│   ├── 📄 App.tsx       # Application shell
│   └── 📄 index.css     # Tailwind entry
├── 📂 public/packs/     # Static witness pack assets
├── 📂 scripts/          # Build and verification scripts
├── 📂 docs/             # Plans, discovery, architecture
├── 📄 package.json
├── 📄 vite.config.ts
├── 📄 tailwind.config.js
└── 📄 vitest.config.ts
```
<!-- readme-gen:end:tree -->

<!-- readme-gen:start:health -->
## Project Health

| Category | Status | Score |
|:---------|:------:|------:|
| Tests | ████████████████████ | 100% |
| Type Safety | ████████████████████ | 100% |
| Documentation | ████████████████░░░░ | 80% |
| CI/CD | ░░░░░░░░░░░░░░░░░░░░ | 0% |
| Coverage | ░░░░░░░░░░░░░░░░░░░░ | 0% |

> **Overall: 56%** — Bootstrap phase, CI and coverage pending.
<!-- readme-gen:end:health -->

<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=6,11,20&height=1" width="100%" />

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

[MIT](LICENSE)

<!-- readme-gen:start:footer -->
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer" width="100%" />

**Built with ❤️ by [Contributors](https://github.com/Sheshiyer/noesismirror-web/graphs/contributors)**

</div>
<!-- readme-gen:end:footer -->
