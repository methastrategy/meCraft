<p align="center">
  <img src="./.github/assets/banner.webp" alt="meDocs Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="meDocs Icon" width="84" height="84" />
  <h1>meDocs</h1>
  <p><strong>Distraction-Free Markdown Typewriter & KaTeX Studio</strong></p>
  <p>โปรแกรมพิมพ์งานไร้สิ่งรบกวน Markdown, สมการ KaTeX และผัง Mermaid สด</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Active%20v1.0.4-10b981?style=for-the-badge)](https://mecrafts.vercel.app/medocs/)
    <a href="https://mecrafts.vercel.app/medocs/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> **Active Production Studio:** Available on Web ([https://mecrafts.vercel.app/medocs/](https://mecrafts.vercel.app/medocs/)) and Windows (`medoc.exe` via [meCraft Releases](https://github.com/methastrategy/meCraft/releases)).

---

## 📌 Overview

Distraction-free typography, split-view real-time Markdown, live KaTeX LaTeX equations, inline Mermaid diagrams, and instant zero-cloud PDF/DOCX generation.

ตัวพิมพ์ไร้สิ่งรบกวน, หน้าต่างแยกซ้าย-ขวาพิมพ์ Markdown และสมการ KaTeX สด, ไดอะแกรม Mermaid เวกเตอร์ และสร้างเอกสารสิ่งพิมพ์ PDF/DOCX ในเครื่อง 100%

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| Split-View Real-Time Markdown & KaTeX Engine | หน้าต่างแยกซ้าย-ขวาพิมพ์ Markdown และ KaTeX สด |
| Inline Mermaid Vector Diagrams & Syntax Highlighting | เรนเดอร์ Mermaid ไดอะแกรมเวกเตอร์และเน้นสีโค้ด |
| Distraction-Free Zen Fullscreen Focus Mode | โหมด Zen ไร้สิ่งรบกวนเขียนงานสบายตาระดับสมาธิ |
| Client-Side Instant PDF Publishing via pdf-lib | สร้าง PDF สิ่งพิมพ์ในหน่วยความจำเครื่องผ่าน pdf-lib |
| Local-First Vault & Dynamic Outline Heading Jump | ระบบจัดเก็บไฟล์ในเครื่องและกระโดดตามหัวข้อ Outline |

- **Supported Formats:** `MD` · `MARKDOWN` · `PDF` · `DOCX` · `TXT`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/meDocs`](https://github.com/methastrategy/meDocs) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/medocs))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/medocs

# Typecheck
npm run typecheck --workspace=@mecraft/medocs
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
