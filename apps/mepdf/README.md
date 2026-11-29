<p align="center">
  <img src="./.github/assets/banner.webp" alt="mePDF Studio Banner" width="100%" />
</p>
<div align="center">
  <img src="./.github/assets/icon.png" alt="mePDF Studio Icon" width="84" height="84" />
  <h1>mePDF Studio</h1>
  <p><strong>Professional Client-Side PDF Engineering & Document Cockpit</strong></p>
  <p>สตูดิโอวิศวกรรมเอกสาร PDF ค็อกพิทจัดการหน้า บีบอัด และฉีด OCR ในเครื่อง</p>
  <p>
    [![Status](https://img.shields.io/badge/Status-Active%20v1.0.4-10b981?style=for-the-badge)](https://mecrafts.vercel.app/mepdf/)
    <a href="https://mecrafts.vercel.app/mepdf/"><img src="https://img.shields.io/badge/Web%20Studio-Open%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white" alt="Web Studio" /></a>
    <a href="https://github.com/methastrategy/meCraft"><img src="https://img.shields.io/badge/Monorepo-methastrategy%2FmeCraft-0f172a?style=for-the-badge&logo=github" alt="Monorepo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

> **Active Production Studio:** Available on Web ([https://mecrafts.vercel.app/mepdf/](https://mecrafts.vercel.app/mepdf/)) and Windows (`mepdf.exe` via [meCraft Releases](https://github.com/methastrategy/meCraft/releases)).

---

## 📌 Overview

Merge, split, visual page cockpit, lossless & scanned compression, AES-256 encryption, and searchable OCR text injection.

รวม/แยก PDF, ค็อกพิทหน้าเพจแบบ Visual, บีบอัดแบบไม่สูญเสียคุณภาพ, เข้ารหัส AES-256 และฉีด OCR Text เพื่อค้นหา

### ✨ Capabilities

| English | ภาษาไทย |
| :--- | :--- |
| 4-Point Deskew & Local Otsu Binarization | ปรับระนาบ 4-Point Deskew & ลบเงา Otsu ท้องถิ่น |
| Lossless Deflate & Scanned PDF Compression | บีบอัดเอกสาร Lossless Deflate สูงสุด 90% |
| Client-Side Searchable OCR Text Injection | ฝังข้อความ OCR ค้นหาคำได้ในเครื่อง 100% |
| AES-256 Bank-Grade Encryption & Sanitization | เข้ารหัสความปลอดภัยระดับธนาคาร AES-256 |
| Visual Page Cockpit: Drag, Split, Merge | จัดระเบียบหน้า ลากสลับ/แยก/รวมไฟล์อิสระ |

- **Supported Formats:** `PDF` · `TIFF` · `PNG` · `JPG` · `TXT`
- **Privacy Standard:** 100% In-Device RAM Execution — zero cloud uploads, zero telemetry.
- **Repository Mirror:** [`methastrategy/mePdf`](https://github.com/methastrategy/mePdf) (synced from [`methastrategy/meCraft`](https://github.com/methastrategy/meCraft/tree/main/apps/mepdf))

---

## 🛠️ Build & Development

This studio shares workspace packages (`@mecraft/core-bridge`, `@mecraft/ui-tokens`, `@mecraft/studio-shell`) from the main **meCraft** monorepo. To install dependencies and run locally, clone the monorepo:

```bash
git clone https://github.com/methastrategy/meCraft.git
cd meCraft
npm install

# Run Web Dev Server
npm run dev --workspace=@mecraft/mepdf

# Typecheck
npm run typecheck --workspace=@mecraft/mepdf
```

---

## 📄 License

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 Metha / methastrategy.
