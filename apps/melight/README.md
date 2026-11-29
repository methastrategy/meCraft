<p align="center">
  <img src="./.github/assets/banner.webp" alt="meLight Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="meLight Studio Icon" width="84" height="84" />
  <h1>meLight Studio</h1>
  <p><strong>HDR Tone Mapping, Parametric Exposure & RAW Photo Grade Lab</strong></p>
  <p>ปรับแต่งภาพถ่าย RAW, ปรับแสง Parametric Exposure และ Tone Mapping HDR</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Preview%20Shell%20v1.0.0-f59e0b?style=for-the-badge)](https://mecrafts.vercel.app/melight/)
    <a href="https://mecrafts.vercel.app/melight/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> [!NOTE]
> **Preview Shell:** Currently a UI/UX workbench built on `@mecraft/studio-shell` and `@mecraft/ui-tokens`. Standalone Windows installers are not yet published for this preview studio.

---

## 📌 Overview

High dynamic range tone-mapping, exposure calibration, parametric curves, and batch photography grading.

Tone-mapping HDR, ปรับ Exposure, Curves แบบ Parametric และ Grade ภาพถ่ายแบบ Batch

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| High Dynamic Range (HDR) Tone-Mapping | เกลี่ยแสงมืด/สว่างด้วย HDR Tone-Mapping |
| Parametric RGB Curves & Exposure Calibration | ปรับ Parametric RGB Curves และแสงละเอียด |
| Zero-Loss Demosaicing & Sensor Profiles | ถอดรหัสเซนเซอร์ภาพ RAW 16-Bit ไร้ Noise |
| HSL Selective Color Adjustment Wheels | วงล้อปรับสี HSL แยกรายเฉดสีอย่างแม่นยำ |
| Instant Recipe Presets & Batch Grading | บันทึกสูตร Preset และคัดลอกโทนสีแบบชุด |

- **Supported Formats:** `RAW` · `CR2` · `NEF` · `ARW` · `DNG` · `TIFF`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/meLight`](https://github.com/methastrategy/meLight) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/melight))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/melight

# Typecheck
npm run typecheck --workspace=@mecraft/melight
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
