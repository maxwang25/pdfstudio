<div align="center">

# PDF Studio

**A privacy-first, fully on-device PDF editor for the mobile web.**
**隱私優先、完全在本機執行的行動網頁 PDF 編輯器。**

Edit text in place, run dual-engine Traditional Chinese OCR, scan paper documents,
sign, redact, and export — without your files ever leaving your device.

原位改字、雙引擎繁體中文 OCR、掃描文件、簽名、塗黑保密與匯出——
文件從不離開你的裝置。

[![Live Demo](https://img.shields.io/badge/Live%20Demo-maxwang25.github.io%2Fpdfstudio-0071E3?style=for-the-badge)](https://maxwang25.github.io/pdfstudio/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20On--Device-34C759?style=for-the-badge)](#privacy--隱私)
[![Platform](https://img.shields.io/badge/Platform-Mobile%20Web%20%7C%20PWA-1D1D1F?style=for-the-badge)](#quick-start--快速開始)

[English](#english) · [繁體中文](#繁體中文)

<img src="readme-images/home-light.png" width="260" alt="PDF Studio home — light" />
<img src="readme-images/home-dark.png" width="260" alt="PDF Studio home — dark" />
<img src="readme-images/editor-dark.png" width="260" alt="PDF Studio editor — Liquid Glass" />

</div>

---

## English

### Overview

PDF Studio is a professional-grade PDF workspace that runs entirely in your
browser. There is no account, no upload, and no server-side processing: parsing,
OCR, font subsetting, encryption, and export all happen locally on your device.

It is designed mobile-first — a decluttered home screen with three core actions
(**Open**, **Scan**, **Try a sample**), a thumb-friendly editor, and two refined
appearances: **Soft-Mist Honey Orange （柔霧蜜橘）** and **Liquid Glass**
(inspired by iOS 27, approximated within web-platform limits).

### Highlights

- **Native-first text editing** — edits the PDF content stream directly when
  possible, with automatic fallback to mask-and-redraw; style, color, and
  font class （黑體 / 明體 / 楷體） are matched automatically, and same-character
  glyphs can be harvested from the original document.
- **Dual-engine OCR** — Tesseract 5 (Traditional Chinese + English) cross-checked
  with PP-OCRv4 (ONNX, in-browser), with arbitration, dictionary/context
  one-character correction, and a manual/auto/balanced decision workflow.
  Protected fields (dates, amounts, ID numbers) always require human confirmation.
- **Document scanning** — automatic four-corner detection, perspective
  correction, shadow removal / grayscale / binarization, multi-page capture,
  export to PDF or images.
- **Complete toolbox** — signatures (one object per signature), annotations,
  page organizer with drag reorder, merge/extract, forms, redaction,
  password & permission protection, metadata scrubbing, batch searchable OCR,
  annotation export/import, and pixel-diff comparison.
- **Official-document templates** — 函 / 簽呈 layouts modeled on Taiwan's
  military document-handling manual （國軍文書檔案作業手冊）, with 制式檔頭，
  主旨／說明／辦法 structure.
- **Local fonts** — import your own `.ttf` / `.otf` on any platform, or pick
  installed fonts on desktop Chrome/Edge; fonts are subset and embedded locally
  with per-glyph verification.
- **Export anything** — PDF, JPG, PNG, WebP, TIFF, TXT, Markdown, CSV, ZIP,
  with target-file-size iteration and post-export render verification.

### Privacy

- **100% on-device.** Documents are never uploaded; there is no backend.
- **No automatic collection.** Opening a file does not save it anywhere.
  The document library only stores files you explicitly add, and can be
  cleared in one tap.
- **No analytics, no CDN.** OCR models and fonts are served same-origin and
  cached for offline use.
- Signatures are stored encrypted (AES-256-GCM) in local storage.

### Architecture

| Layer | Technology |
|---|---|
| UI | React 19 · TypeScript · Vite 8 |
| PDF rendering | PDF.js 6.5 (CMap + standard fonts, worker) |
| PDF writing | pdf-lib · HarfBuzz subsetting · QPDF (WASM) |
| OCR | Tesseract.js 7 · PP-OCRv4 / v5-trial via ONNX Runtime Web |
| Offline | Service Worker (versioned caches) · PWA manifest |
| Design system | Unified layout skeleton · CSS design tokens · interruptible spring motion |

Key engineering principles: audit-first development, staged P0→P2 fixes,
tests for every change, rendering-layer verification (not text extraction
alone), and honest labeling of anything not yet verified on a real device.

### Quick Start

**Use it now:** https://maxwang25.github.io/pdfstudio/
(Add to Home Screen on iOS/Android for an app-like, offline-capable experience.)

**Develop locally:**

```bash
pnpm install
pnpm dev        # local development server
pnpm test       # unit tests
pnpm build      # production build (dist/)
```

Requires Node.js ≥ 22 and pnpm 11.

### Roadmap

- [ ] Human ground-truth OCR benchmark on real-world documents
- [ ] PP-OCRv5 promotion decision (gated on benchmark + iPhone device tests)
- [ ] Continued iPhone real-device acceptance (touch, keyboard, VoiceOver)
- [ ] Deeper layout/table-structure recognition, fully on-device

### Known Limitations

- OCR accuracy figures to date come from synthetic benchmarks; real-document
  accuracy is not yet claimed.
- Symbol/zhuyin-dense lines are preserved as original images rather than
  recognized text.
- True Liquid Glass refraction is not available in Safari; the effect is a
  layered approximation.
- Some exports are format-limited (e.g. DOCX preserves line order only).

### License

No open-source license has been granted for this project yet; all rights are
reserved by the author. Third-party components remain under their respective
licenses (e.g. PDF.js — Apache-2.0; Tesseract.js — Apache-2.0; pdf-lib — MIT).

---

## 繁體中文

### 產品定位

PDF Studio 是一款專業級 PDF 工作台，完全在瀏覽器內執行。免帳號、免上傳、
無伺服器處理：解析、OCR、字型子集、加密與匯出全部在本機完成。

介面以行動裝置優先——首頁斷捨離只留三個核心行動（**開啟文件、掃描文件、
試用範例**），編輯器為拇指友善設計，並提供兩種外觀：**柔霧蜜橘**
（柔霧擬態凹槽＋暖橘液體）與**液態玻璃**（仿 iOS 27，於網頁平台限制內近似）。

### 核心功能

- **底層直改文字**：優先直接修改 PDF 內容流，失敗自動降級遮罩重繪；
  字級、顏色、字體類別（黑體／明體／楷體）自動匹配，並可從原文件
  收割同字字形替換。
- **雙引擎 OCR**：Tesseract 5（繁中＋英文）與 PP-OCRv4（ONNX，本機推論）
  交叉仲裁，繁中字典＋上下文一字校正，手動／自動／兼顧三種決策模式；
  日期、金額、證號等保護欄位永遠人工確認。
- **掃描文件**：自動偵測四角、透視校正、去陰影／灰階／黑白增強、
  多頁掃描，匯出 PDF 或圖片。
- **完整工具箱**：簽名（不管幾筆都是一個物件）、註解、整理頁面拖曳排序、
  合併／提取、表單、塗黑保密、密碼與權限、清除中繼資料、批次可搜尋 OCR、
  註解匯出／匯入、像素差異比對。
- **制式公文範本**：函／簽呈依《國軍文書檔案作業手冊》規格重製，
  含檔頭、主旨／說明／辦法三段式。
- **本機字體**：各平台可匯入 `.ttf` / `.otf`，桌面 Chrome/Edge 可挑選
  已安裝字體；字型在本機子集化嵌入並逐字驗證。
- **全格式匯出**：PDF、JPG、PNG、WebP、TIFF、TXT、Markdown、CSV、ZIP，
  支援目標檔案大小迭代壓縮與匯出後渲染自我驗證。

### 隱私

- **100% 本機執行**，文件永不上傳，無後端伺服器。
- **不自動收集**：開啟文件不會被保存；文件庫僅儲存你手動加入的檔案，
  可一鍵全部清除。
- **無追蹤、無外部 CDN**：OCR 模型與字型同源提供並快取，可離線使用。
- 簽名以 AES-256-GCM 加密儲存在本機。

### 技術架構

| 層級 | 技術 |
|---|---|
| 介面 | React 19 · TypeScript · Vite 8 |
| PDF 渲染 | PDF.js 6.5（CMap＋標準字型，Worker） |
| PDF 寫入 | pdf-lib · HarfBuzz 子集 · QPDF（WASM） |
| OCR | Tesseract.js 7 · PP-OCRv4 / v5 試驗（ONNX Runtime Web） |
| 離線 | Service Worker（版本化快取）· PWA |
| 設計系統 | 統一版面骨架 · CSS Design Tokens · 可打斷物理彈簧動效 |

工程原則：先審查建 baseline、分階段 P0→P2、每項修改有測試、
渲染層驗證（不只看文字抽取）、未經真機驗證的項目誠實標示。

### 快速開始

**立即使用：** https://maxwang25.github.io/pdfstudio/
（iOS/Android 可加入主畫面，獲得近似 App 的離線體驗。）

**本機開發：**

```bash
pnpm install
pnpm dev        # 本機開發伺服器
pnpm test       # 單元測試
pnpm build      # 正式建置（dist/）
```

需求：Node.js ≥ 22、pnpm 11。

### 路線圖

- [ ] 真實文件人工標註 OCR 基準測試
- [ ] PP-OCRv5 轉正決策（以基準測試＋iPhone 真機為門檻）
- [ ] iPhone 真機驗收持續進行（觸控、鍵盤、VoiceOver）
- [ ] 更深入的版面／表格結構辨識，全本機

### 已知限制

- 目前 OCR 量測來自合成基準，真實文件準確率尚未宣稱。
- 符號／注音密集行保留原圖，不轉文字。
- Safari 不支援真液態玻璃折射，效果為分層近似。
- 部分匯出格式有限制（如 DOCX 僅保留行序）。

### 授權

本專案尚未授予開源授權，權利保留於作者。第三方元件依其各自授權
（如 PDF.js — Apache-2.0；Tesseract.js — Apache-2.0；pdf-lib — MIT）。

---

<div align="center">

**PDF Studio** — Your documents. Your device. Nothing leaves.
**你的文件、你的裝置、什麼都不外流。**

</div>
