<p align="center">
  <img src="./.github/assets/banner.webp" alt="meDeck Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="meDeck Studio Icon" width="84" height="84" />
  <h1>meDeck Studio</h1>
  <p><strong>High-Impact Interactive Presentation & Keynote Slide Studio</strong></p>
  <p>สร้างสไลด์นำเสนอเชิงโต้ตอบ กราฟิกการนำเสนอ และส่งออก PDF/WebDeck</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Preview%20Shell%20v1.0.0-f59e0b?style=for-the-badge)](https://mecrafts.vercel.app/medeck/)
    <a href="https://mecrafts.vercel.app/medeck/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> [!NOTE]
> **Preview Shell:** Currently a UI/UX workbench built on `@mecraft/studio-shell` and `@mecraft/ui-tokens`. Standalone Windows installers are not yet published for this preview studio.

---

## 📌 Overview

Apple Keynote-grade presentation canvas, DrawingML vector shapes, text warps, PPTX clean-room authoring, and web-ready deck exports.

ผืนผ้าใบนำเสนอระดับ Apple Keynote, รูปทรงเวกเตอร์ DrawingML, บิดข้อความ, สร้างไฟล์ PPTX ปราศจากคลาวด์ และส่งออก WebDeck ทันที

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| Apple Keynote-Grade Cinematic Slide Canvas | แคนวาสสไลด์นำเสนอคมชัดระดับภาพยนตร์ |
| DrawingML Clean-Room Vector Shapes & Text Warps | รูปทรงเวกเตอร์ DrawingML และบิดข้อความอิสระ |
| Smart Guides & Fluid Physics Transitions | เส้นกะระยะอัจฉริยะและแอนิเมชันทรานซิชันฟิสิกส์ |
| Zero-Cloud PPTX & Standalone HTML WebDeck Export | ส่งออกไฟล์ PPTX และ HTML WebDeck ไร้คลาวด์ |
| Dual-Monitor Presenter Display Cockpit | หน้าจอผู้บรรยายสองจอแยกพร้อมบันทึกส่วนตัว |

- **Supported Formats:** `PPTX` · `KEY` · `PDF` · `HTML5` · `PNG`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/meDeck`](https://github.com/methastrategy/meDeck) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/medeck))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/medeck

# Typecheck
npm run typecheck --workspace=@mecraft/medeck
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
