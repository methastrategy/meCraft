<p align="center">
  <img src="./.github/assets/banner.webp" alt="me3D Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="me3D Studio Icon" width="84" height="84" />
  <h1>me3D Studio</h1>
  <p><strong>Spatial 3D Modeling, Scene Lighting & Geometry Workspace</strong></p>
  <p>ปั้นโมเดลโพลีกอน 3 มิติ, จัดวางวัสดุ PBR และแสงสตูดิโอ HDRI แบบเรียลไทม์</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Preview%20Shell%20v1.0.0-f59e0b?style=for-the-badge)](https://mecrafts.vercel.app/me3d/)
    <a href="https://mecrafts.vercel.app/me3d/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> [!NOTE]
> **Preview Shell:** Currently a UI/UX workbench built on `@mecraft/studio-shell` and `@mecraft/ui-tokens`. Standalone Windows installers are not yet published for this preview studio.

---

## 📌 Overview

Polygon mesh modeling, PBR material staging, real-time spatial previews, and GLTF/OBJ asset export.

โมเดลตาข่าย Polygon, จัดวาง PBR Material, Preview เชิงพื้นที่แบบ Real-time และส่งออก GLTF/OBJ

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| Subdivision Polygon Mesh Modeling Workspace | ปั้นโมเดลโพลีกอน Polygon Mesh ความแม่นยำสูง |
| PBR Metallic/Roughness Material Staging | จัดวางพื้นผิววัสดุ PBR เสมือนจริง |
| Real-Time HDRI Environmental Scene Lighting | จำลองแสงสตูดิโอและแสง HDRI แบบเรียลไทม์ |
| GLTF 2.0, OBJ & STL 3D Print Geometry Export | ส่งออกไฟล์สำหรับ 3D Print และเกม (GLTF/OBJ/STL) |
| Hardware WebGPU Spatial Viewport Gizmo | Viewport 3 มิติเร่งความเร็วด้วย WebGPU |

- **Supported Formats:** `GLTF` · `GLB` · `OBJ` · `STL` · `FBX` · `USDZ`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/me3D`](https://github.com/methastrategy/me3D) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/me3d))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/me3d

# Typecheck
npm run typecheck --workspace=@mecraft/me3d
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
