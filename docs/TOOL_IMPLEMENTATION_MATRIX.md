# ALP Tools — Complete 56-Tool Implementation Matrix

**Summary**: `56` Planned | **`48` Active & Functionally Verified** | **`8` Disabled Pending External `GEMINI_API_KEY` Live Verification**

## Category Availability Summary
- **PDF Tools**: `8` of `8` active (`merge-pdf`, `split-pdf`, `compress-pdf`, `jpg-to-pdf`, `pdf-to-jpg`, `rotate-pdf`, `protect-pdf`, `unlock-pdf`)
- **Image Tools**: `8` of `8` active (`image-compressor`, `image-resizer`, `image-cropper`, `image-converter`, `passport-size-photo-maker`, `signature-resizer`, `background-remover`, `image-to-text`)
- **Student Tools**: `8` of `8` active
- **Developer Tools**: `8` of `8` active
- **Daily Utility Tools**: `8` of `8` active
- **Business Tools**: `8` of `8` active (`expense-tracker`, `udhaar-manager`, and cloud invoice/quotation save require login + `MONGODB_URI`)
- **AI Tools**: `0` of `8` active (full frontend + Gemini backend + quota enforcement implemented; kept `disabled` in `packages/shared/src/tool-definitions/registry.js` until `GEMINI_API_KEY` is configured and live provider responses succeed)

---

## Complete 56-Tool Matrix

| # | Tool Name | Category | Route | Frontend | Backend / Worker | Mode | Dependencies | Credentials Needed | Availability | Verification Status | Known Limitations |
|---|-----------|----------|-------|----------|------------------|------|--------------|--------------------|--------------|---------------------|-------------------|
| 1 | Merge PDF | pdf | `/tools/pdf/merge-pdf` | Implemented | N/A | client | `pdf-lib` | None | **Active** | **Passed** (`mvpTools.test.jsx`) | Encrypted PDFs rejected gracefully |
| 2 | Split PDF | pdf | `/tools/pdf/split-pdf` | Implemented | N/A | client | `pdf-lib`, `jszip` | None | **Active** | **Passed** (`mvpTools.test.jsx`) | Bounded by browser memory |
| 3 | Compress PDF | pdf | `/tools/pdf/compress-pdf` | Implemented | Express + Python/Docker worker | server | `pypdf`, `Pillow` (optional `ghostscript`) | Worker running | **Active** | **Passed (Pytest + Live Chrome E2E)** | Reports accurately if output isn't smaller |
| 4 | JPG to PDF | pdf | `/tools/pdf/jpg-to-pdf` | Implemented | N/A | client | `pdf-lib` | None | **Active** | **Passed** (`mvpTools.test.jsx`) | Browser memory limit for large batches |
| 5 | PDF to JPG | pdf | `/tools/pdf/pdf-to-jpg` | Implemented | N/A | client | `pdfjs-dist`, `jszip` | None | **Active** | **Passed (Live Chrome E2E)** (`pdf-pages-jpg.zip`) | High-DPI rendering is CPU-intensive |
| 6 | Rotate PDF | pdf | `/tools/pdf/rotate-pdf` | Implemented | N/A | client | `pdf-lib` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | Encrypted PDFs not supported |
| 7 | Protect PDF | pdf | `/tools/pdf/protect-pdf` | Implemented | Express + Python/Docker worker | server | `qpdf` (`Apache-2.0`) / `pypdf` AES-256 | Worker running | **Active** | **Passed (Pytest + Live Chrome E2E)** | Passwords never persisted or logged |
| 8 | Unlock PDF | pdf | `/tools/pdf/unlock-pdf` | Implemented | Express + Python/Docker worker | server | `qpdf` / `pypdf` | Worker running | **Active** | **Passed (Pytest + Live Chrome E2E)** | Requires valid authorized password |
| 9 | Image Compressor | image | `/tools/image/image-compressor` | Implemented | N/A | client | `browser-image-compression` | None | **Active** | **Passed (Live Chrome E2E)** (`invalidRejected: true`) | Inline compression mode avoids external CDN worker |
| 10 | Image Resizer | image | `/tools/image/image-resizer` | Implemented | N/A | client | Canvas API | None | **Active** | **Passed (Live Chrome E2E)** (`resized-160x70-sample.png`) | Max canvas size per browser |
| 11 | Image Cropper | image | `/tools/image/image-cropper` | Implemented | N/A | client | Canvas API | None | **Active** | **Passed (Live Chrome E2E)** (`cropped-sample.png`) | Crop bounded by image dimensions |
| 12 | Image Converter | image | `/tools/image/image-converter` | Implemented | N/A | client | Canvas API | None | **Active** | **Passed (Live Chrome E2E)** (`sample.webp`) | JPEG fills transparency with white |
| 13 | Passport Size Photo Maker | image | `/tools/image/passport-size-photo-maker` | Implemented | N/A | client | Canvas API, `jspdf` | None | **Active** | **Passed (Live Chrome E2E)** (`passport-photo.jpg`, `.pdf`) | No government acceptance guarantee |
| 14 | Signature Resizer | image | `/tools/image/signature-resizer` | Implemented | N/A | client | Canvas API | None | **Active** | **Passed (Live Chrome E2E)** (`signature.jpg`) | Tiny KB limits may be unachievable |
| 15 | Background Remover | image | `/tools/image/background-remover` | Implemented | Express + Python/Docker worker | server | `onnxruntime`, `u2netp.onnx` (`Apache-2.0`) | Worker running | **Active** | **Passed (Pytest + Live Chrome E2E)** (`RGBA` PNG) | Worker requires `>= 1 GB` RAM |
| 16 | Image to Text | image | `/tools/image/image-to-text` | Implemented | N/A | client | `tesseract.js` + local `/ocr/*` | None | **Active** | **Passed (Live Chrome E2E)** (`"ALP 2026"` extracted) | Accuracy depends on image resolution/clarity |
| 17 | CGPA Calculator | student | `/tools/student/cgpa-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`mvpTools.test.jsx`) | Configurable university rules |
| 18 | Percentage Calculator | student | `/tools/student/percentage-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 19 | Attendance Calculator | student | `/tools/student/attendance-calculator` | Implemented | N/A | client | Pure JS | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 20 | Marks Calculator | student | `/tools/student/marks-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 21 | Study Planner | student | `/tools/student/study-planner` | Implemented | N/A (local) | hybrid | `localStorage` | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | Guest local storage only |
| 22 | Resume Builder | student | `/tools/student/resume-builder` | Implemented | N/A (local) | hybrid | `jspdf` | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | No ATS guarantee |
| 23 | Typing Speed Test | student | `/tools/student/typing-speed-test` | Implemented | N/A | client | Pure JS | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | None |
| 24 | Word Counter | student | `/tools/student/word-counter` | Implemented | N/A | client | `Intl.Segmenter` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 25 | JSON Formatter | developer | `/tools/developer/json-formatter` | Implemented | N/A | client | Native `JSON` | None | **Active** | **Passed** (`mvpTools.test.jsx` + Chrome) | Large JSON (>10MB) may be slow |
| 26 | Base64 Encoder & Decoder | developer | `/tools/developer/base64-encoder-decoder` | Implemented | N/A | client | `TextEncoder` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 27 | JWT Decoder | developer | `/tools/developer/jwt-decoder` | Implemented | N/A | client | Pure JS | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | Does not verify signature |
| 28 | Regex Tester | developer | `/tools/developer/regex-tester` | Implemented | N/A | client | `RegExp` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | Capped at 500 matches |
| 29 | UUID Generator | developer | `/tools/developer/uuid-generator` | Implemented | N/A | client | `crypto.randomUUID` | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | None |
| 30 | Color Picker | developer | `/tools/developer/color-picker` | Implemented | N/A | client | Pure JS | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 31 | HTML Preview | developer | `/tools/developer/html-preview` | Implemented | N/A | client | Sandboxed `iframe` | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | JS disabled by default |
| 32 | URL Encoder & Decoder | developer | `/tools/developer/url-encoder-decoder` | Implemented | N/A | client | `encodeURIComponent` | None | **Active** | **Passed** (`remainingActiveTools.test.jsx`) | None |
| 33 | Age Calculator | utility | `/tools/utility/age-calculator` | Implemented | N/A | client | Pure JS (UTC) | None | **Active** | **Passed** (`mvpTools.test.jsx`) | None |
| 34 | EMI Calculator | utility | `/tools/utility/emi-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | Estimates only |
| 35 | QR Code Generator | utility | `/tools/utility/qr-code-generator` | Implemented | N/A | client | `qrcode` | None | **Active** | **Passed** (`mvpTools.test.jsx` + Chrome) | None |
| 36 | Password Generator | utility | `/tools/utility/password-generator` | Implemented | N/A | client | `crypto.getRandomValues` | None | **Active** | **Passed** (`mvpTools.test.jsx`) | Never persisted |
| 37 | Unit Converter | utility | `/tools/utility/unit-converter` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 38 | Discount Calculator | utility | `/tools/utility/discount-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 39 | Date Calculator | utility | `/tools/utility/date-calculator` | Implemented | N/A | client | Pure JS (UTC) | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 40 | Text Case Converter | utility | `/tools/utility/text-case-converter` | Implemented | N/A | client | Pure JS | None | **Active** | **Passed** (`phase5Tools.test.jsx`) | None |
| 41 | Invoice Generator | business | `/tools/business/invoice-generator` | Implemented | Implemented | hybrid | `decimal.js`, `jspdf` | `MONGODB_URI` (save) | **Active** | **Passed** (`business.test.js`, `phase6Business.test.jsx`) | Cloud save requires login & DB |
| 42 | Quotation Generator | business | `/tools/business/quotation-generator` | Implemented | Implemented | hybrid | `decimal.js`, `jspdf` | `MONGODB_URI` (save) | **Active** | **Passed** (`phase6Business.test.jsx`) | Cloud save/convert requires login & DB |
| 43 | GST Calculator | business | `/tools/business/gst-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase6Business.test.jsx`) | User must verify applicable rate |
| 44 | Profit Calculator | business | `/tools/business/profit-calculator` | Implemented | N/A | client | `decimal.js` | None | **Active** | **Passed** (`phase6Business.test.jsx`) | None |
| 45 | Digital Visiting Card | business | `/tools/business/digital-visiting-card` | Implemented | N/A | hybrid | `qrcode`, vCard | None | **Active** | **Passed** (`phase6Business.test.jsx`) | Local vCard/QR export |
| 46 | Bill Generator | business | `/tools/business/bill-generator` | Implemented | N/A | client | `decimal.js`, `jspdf` | None | **Active** | **Passed** (`phase6Business.test.jsx`) | None |
| 47 | Expense Tracker | business | `/tools/business/expense-tracker` | Implemented | Implemented | server | Mongoose, `decimal.js` | `MONGODB_URI` | **Active** | **Passed (Auth Guard)** (`remainingActiveTools.test.jsx`); Live DB pending | Requires login & DB |
| 48 | Udhaar Manager | business | `/tools/business/udhaar-manager` | Implemented | Implemented | server | Mongoose, `decimal.js` | `MONGODB_URI` | **Active** | **Passed (Math + Auth Guard)** (`business.test.js`, `remainingActiveTools.test.jsx`); Live DB pending | Requires login & DB |
| 49 | AI Resume Analyzer | ai | `/tools/ai/ai-resume-analyzer` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Mocked** (`ai.test.js`, `phase7Ai.test.jsx`) | Disabled until `GEMINI_API_KEY` live-tested |
| 50 | AI Email Writer | ai | `/tools/ai/ai-email-writer` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 51 | AI Text Summarizer | ai | `/tools/ai/ai-text-summarizer` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 52 | AI Grammar Checker | ai | `/tools/ai/ai-grammar-checker` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 53 | AI Application Writer | ai | `/tools/ai/ai-application-writer` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 54 | AI Interview Assistant | ai | `/tools/ai/ai-interview-assistant` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 55 | AI Translator | ai | `/tools/ai/ai-translator` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
| 56 | AI Document Assistant | ai | `/tools/ai/ai-document-assistant` | Implemented | Implemented | server | Gemini API | `GEMINI_API_KEY` | **Disabled** | **Implemented; Live pending** | Disabled until `GEMINI_API_KEY` live-tested |
