<p align="center">
  <img src="./.github/assets/banner.webp" alt="mePhoto Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="mePhoto Studio Icon" width="84" height="84" />
  <h1>mePhoto Studio</h1>
  <p><strong>CamScanner-Grade Document Restoration & Perspective Photo Lab</strong></p>
  <p>ห้องปฏิบัติการตกแต่งภาพถ่าย กู้คืนเอกสาร และปรับระนาบมุมมอง</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Active%20v1.0.4-10b981?style=for-the-badge)](https://mecrafts.vercel.app/mephoto/)
    <a href="https://mecrafts.vercel.app/mephoto/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> **Active Production Studio:** Available on Web ([https://mecrafts.vercel.app/mephoto/](https://mecrafts.vercel.app/mephoto/)) and Windows (`mephoto.exe` via [meCraft Releases](https://github.com/methastrategy/meCraft/releases)).

---

## 📌 Overview

4-point homography perspective deskew, adaptive local Otsu binarization shadow eradication, Magic Color document enhancement, and 16-bit RAW darkroom.

ปรับมุมมอง 4 จุด Homography, กำจัดเงาด้วย Otsu Binarization ท้องถิ่น, เพิ่มความสวยงามเอกสารด้วย Magic Color และ Darkroom ปรับ RAW 16-bit

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| 4-Point Homography Perspective Correction | ดึงภาพถ่ายเอียงให้ตรงระนาบ 4-Point Homography |
| Adaptive Local Otsu Shadow Eradication | กำจัดเงาดำบนกระดาษด้วย Adaptive Otsu |
| Magic Color Document Photo Enhancement | เร่งความสดใสและคมชัดด้วย Magic Color |
| 16-Bit RAW / DNG Digital Darkroom | ห้องมืดตกแต่งภาพ RAW 16-Bit ไม่สูญเสียคุณภาพ |
| Batch Multi-Document Scan Restoration | แต่งภาพและกู้เอกสารพร้อมกันแบบชุด |

- **Supported Formats:** `RAW` · `DNG` · `PSD` · `PNG` · `JPG` · `WEBP`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/mePhoto`](https://github.com/methastrategy/mePhoto) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/mephoto))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/mephoto

# Typecheck
npm run typecheck --workspace=@mecraft/mephoto
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
