---
title: "Scans → PDF"
date: 2026-12-07
summary: "Convert batches of PNG/JPEG scans to PDF entirely in your browser. Lossless, fast, and nothing is ever uploaded."
client_side: true
mount_id: "app"
tool_js: "app.js"
tool_css: "app.css"
offline_url: "/tools/img2pdf/img2pdf.html"
tags: ["PDF", "Browser Tool", "TypeScript"]
---

## How it works

- **Flexible grouping**: Create one PDF per image, combine all images into a single PDF, split every *N* pages, group by filename prefix (`scan-A_001.jpg`, `scan-A_002.jpg` → `scan-A.pdf`), or create one PDF per subfolder.
- **Lossless and fast**: JPEGs and standard PNGs are embedded directly into the PDF without re-encoding. PNGs with alpha or interlacing are decoded and losslessly deflated.
- **Accurate physical page sizes**: By default, each page matches the scan's embedded DPI (with a configurable fallback DPI), or you can fit pages to Letter or A4 with custom margins.
- **Flexible output**: Write PDFs directly into a local folder in Chromium-based browsers (via the File System Access API), or download everything bundled as a ZIP archive.
- **Offline ready**: Use the **Download Offline HTML** button above to save a single self-contained `img2pdf.html` file that runs offline from `file://`.
