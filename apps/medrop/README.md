<p align="center">
  <img src="./.github/assets/banner.webp" alt="meDrop Radial Converter Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="meDrop Radial Converter Icon" width="84" height="84" />
  <h1>meDrop Radial Converter</h1>
  <p><strong>Zero-Window Radial Drag & Drop File Converter HUD</strong></p>
  <p>วงแหวนแปลงไฟล์เรเดียลรอบเคอร์เซอร์เมาส์ ลากวางแปลงทันทีใน RAM</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Active%20v1.0.0-10b981?style=for-the-badge)](https://mecrafts.vercel.app/medrop/)
    <a href="https://mecrafts.vercel.app/medrop/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> **Active Web Studio:** Available directly on Web ([https://mecrafts.vercel.app/medrop/](https://mecrafts.vercel.app/medrop/)) with 100% client-side in-device execution.

---

## 📌 Overview

Hold Ctrl and drag any file in Windows Explorer: instant radial donut menu converts images, PDFs, vectors & documents locally in RAM, or transfers to meCraft studios.

เพียงลากไฟล์ใน Windows Explorer พร้อมกด Ctrl: เมนูวงแหวนรอบเมาส์จะแปลงไฟล์ภาพ, PDF, เวกเตอร์, เอกสารใน RAM ทันที หรือส่งต่อเข้าสู่สตูดิโอ meCraft

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| Native Windows Low-Level Mouse & Keyboard Hook | Native Windows Low-Level Hook ดักจับเมาส์ความเร็วสูง |
| Dynamic SVG Radial Arc HUD with 120fps Spring Physics | วงแหวนเรขาคณิต SVG Donut แอนิเมชัน 120fps ลื่นไหล |
| Client-Side RAM In-Place Conversion (No Cloud) | แปลงไฟล์ใน RAM บันทึกข้างไฟล์เดิม ไม่แตะ Cloud |
| Context-Aware Smart Format Filtering by Extension | กรอง Format ปลายทางอัตโนมัติตามนามสกุลไฟล์ |
| Cross-App Studio Gateway via ClipBus Memory Pipeline | ส่งต่อไฟล์เข้า mePDF / mePhoto ด้วย ClipBus Pipeline |

- **Supported Formats:** `PDF` · `PNG` · `JPG` · `WEBP` · `SVG` · `MD` · `DOCX`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/meDrop`](https://github.com/methastrategy/meDrop) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/medrop))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/medrop

# Typecheck
npm run typecheck --workspace=@mecraft/medrop
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
