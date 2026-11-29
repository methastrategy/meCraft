<p align="center">
  <img src="./.github/assets/banner.webp" alt="meVector Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="meVector Studio Icon" width="84" height="84" />
  <h1>meVector Studio</h1>
  <p><strong>Precision Bézier Vector Illustration & SVG Studio</strong></p>
  <p>สตูดิโอวาดภาพเวกเตอร์ Bézier ความแม่นยำสูง และส่งออก SVG/PDF สะอาด</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Preview%20Shell%20v1.0.0-f59e0b?style=for-the-badge)](https://mecrafts.vercel.app/mevector/)
    <a href="https://mecrafts.vercel.app/mevector/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> [!NOTE]
> **Preview Shell:** Currently a UI/UX workbench built on `@mecraft/studio-shell` and `@mecraft/ui-tokens`. Standalone Windows installers are not yet published for this preview studio.

---

## 📌 Overview

Resolution-independent path editing, node manipulation, boolean vector geometry, and SVG/PDF icon workspace.

แก้ไขเส้นพาธอิสระจากความละเอียด, ดัดแปลง Node, ตรรกะเวกเตอร์ Boolean และพื้นที่ทำงานไอคอน SVG/PDF

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| Resolution-Independent Bézier Splines | วาดเส้น Bézier คมชัดทุกระดับความละเอียด |
| Sub-Pixel Node & Tangent Manipulation | ดัดแปลง Node ปรับแขนความโค้งแม่นยำ |
| Boolean Geometry (Unite, Minus, Intersect) | ตรรกะรูปทรง Boolean รวม/ตัด/เจาะรู |
| Clean SVG 2.0 & Vector PDF Exporter | ส่งออก SVG 2.0 และ PDF Vector ไม่แตก |
| Hardware-Accelerated Path Tessellation | เรนเดอร์เส้นพาธด้วย GPU ความเร็วสูง |

- **Supported Formats:** `SVG` · `AI` · `EPS` · `PDF` · `DXF`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/meVector`](https://github.com/methastrategy/meVector) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/mevector))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/mevector

# Typecheck
npm run typecheck --workspace=@mecraft/mevector
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
