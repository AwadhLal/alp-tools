# ALP Tools — Tool Implementation Matrix

Status values: `NOT_STARTED` | `IN_PROGRESS` | `IMPLEMENTED` | `TESTED` | `BLOCKED`

> **Rule**: Only tools with status `IMPLEMENTED` or `TESTED` (and `status: "active"` in `@alp-tools/shared`) are exposed as available on the platform.

## Summary
- Total Planned Tools: 56
- Active / Available in Phase 7: 44 tools (`TESTED` / `IMPLEMENTED`); 4 infra-blocked tools (`disabled`) + 8 AI tools (`disabled` until `GEMINI_API_KEY` is configured)

## Category A: PDF Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 1 | Merge PDF | `merge-pdf` | `client` | `TESTED` | `TESTED` | `pdf-lib` | Encrypted PDFs require password or fail gracefully |
| 2 | Split PDF | `split-pdf` | `client` | `TESTED` | `TESTED` | `pdf-lib`, `jszip` | Large PDFs bounded by browser memory |
| 3 | Compress PDF | `compress-pdf` | `server` | `BLOCKED` | `NOT_STARTED` | `qpdf` / `ghostscript` | Disabled: requires isolated native binary worker |
| 4 | JPG to PDF | `jpg-to-pdf` | `client` | `TESTED` | `TESTED` | `pdf-lib` | Browser memory limit for huge batches |
| 5 | PDF to JPG | `pdf-to-jpg` | `client` | `IMPLEMENTED` | `NOT_STARTED` | `pdfjs-dist`, `jszip` | High DPI rendering is CPU-intensive |
| 6 | Rotate PDF | `rotate-pdf` | `client` | `TESTED` | `TESTED` | `pdf-lib` | Encrypted PDFs not supported without unlock |
| 7 | Protect PDF | `protect-pdf` | `server` | `BLOCKED` | `NOT_STARTED` | `qpdf` | Disabled: requires isolated server worker |
| 8 | Unlock PDF | `unlock-pdf` | `server` | `BLOCKED` | `NOT_STARTED` | `qpdf` | Disabled: requires isolated server worker |

## Category B: Image Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 9 | Image Compressor | `image-compressor` | `client` | `TESTED` | `TESTED` | `browser-image-compression`, Canvas | Browser codec support varies for WebP |
| 10 | Image Resizer | `image-resizer` | `client` | `TESTED` | `TESTED` | Canvas API | Max canvas dimensions per browser |
| 11 | Image Cropper | `image-cropper` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Canvas API | None |
| 12 | Image Converter | `image-converter` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Canvas API | JPEG does not support alpha transparency |
| 13 | Passport Size Photo Maker | `passport-size-photo-maker` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Canvas API, `jspdf` | No guarantee of government acceptance |
| 14 | Signature Resizer | `signature-resizer` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Canvas API | Exact KB target may not be achievable for tiny limits |
| 15 | Background Remover | `background-remover` | `client` | `BLOCKED` | `NOT_STARTED` | Verified segmentation model | Disabled until verified model weights are configured |
| 16 | Image to Text | `image-to-text` | `client` | `IMPLEMENTED` | `NOT_STARTED` | `tesseract.js` | OCR accuracy depends on image clarity |

## Category C: Student Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 17 | CGPA Calculator | `cgpa-calculator` | `client` | `TESTED` | `TESTED` | Pure JS / `decimal.js` | University scales vary; configurable |
| 18 | Percentage Calculator | `percentage-calculator` | `client` | `TESTED` | `TESTED` | Pure JS / `decimal.js` | None |
| 19 | Attendance Calculator | `attendance-calculator` | `client` | `TESTED` | `TESTED` | Pure JS | None |
| 20 | Marks Calculator | `marks-calculator` | `client` | `TESTED` | `TESTED` | Pure JS / `decimal.js` | None |
| 21 | Study Planner | `study-planner` | `hybrid` | `IMPLEMENTED` | `NOT_STARTED` | LocalStorage / MongoDB | Sync requires login |
| 22 | Resume Builder | `resume-builder` | `hybrid` | `IMPLEMENTED` | `NOT_STARTED` | `jspdf` / React print | No ATS guarantee |
| 23 | Typing Speed Test | `typing-speed-test` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Pure JS | None |
| 24 | Word Counter | `word-counter` | `client` | `TESTED` | `TESTED` | `Intl.Segmenter` | None |

## Category D: Developer Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 25 | JSON Formatter | `json-formatter` | `client` | `TESTED` | `TESTED` | Native `JSON` | Very large JSON (>10MB) may be slow |
| 26 | Base64 Encoder & Decoder | `base64-encoder-decoder` | `client` | `TESTED` | `TESTED` | `TextEncoder` / `TextDecoder` | File size bounded |
| 27 | JWT Decoder | `jwt-decoder` | `client` | `TESTED` | `TESTED` | Pure JS | Does not verify cryptographic signature |
| 28 | Regex Tester | `regex-tester` | `client` | `TESTED` | `TESTED` | Pure JS / match cap | Match cap 500 to prevent UI freeze |
| 29 | UUID Generator | `uuid-generator` | `client` | `IMPLEMENTED` | `NOT_STARTED` | `crypto.randomUUID` | None |
| 30 | Color Picker | `color-picker` | `client` | `TESTED` | `TESTED` | Pure JS | None |
| 31 | HTML Preview | `html-preview` | `client` | `IMPLEMENTED` | `NOT_STARTED` | Sandboxed `iframe` | JS disabled by default for safety |
| 32 | URL Encoder & Decoder | `url-encoder-decoder` | `client` | `IMPLEMENTED` | `NOT_STARTED` | `encodeURIComponent` | None |

## Category E: Daily Utility Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 33 | Age Calculator | `age-calculator` | `client` | `TESTED` | `TESTED` | Pure JS | None |
| 34 | EMI Calculator | `emi-calculator` | `client` | `TESTED` | `TESTED` | `decimal.js` | Estimates only; excludes lender fees |
| 35 | QR Code Generator | `qr-code-generator` | `client` | `TESTED` | `TESTED` | `qrcode` | None |
| 36 | Password Generator | `password-generator` | `client` | `TESTED` | `TESTED` | `crypto.getRandomValues` | Never persisted |
| 37 | Unit Converter | `unit-converter` | `client` | `TESTED` | `TESTED` | `decimal.js` | None |
| 38 | Discount Calculator | `discount-calculator` | `client` | `TESTED` | `TESTED` | `decimal.js` | None |
| 39 | Date Calculator | `date-calculator` | `client` | `TESTED` | `TESTED` | Pure JS | None |
| 40 | Text Case Converter | `text-case-converter` | `client` | `TESTED` | `TESTED` | Pure JS | None |

## Category F: Business Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 41 | Invoice Generator | `invoice-generator` | `hybrid` | `TESTED` | `TESTED` | `decimal.js`, `jspdf`, MongoDB | Configurable GST; no automatic tax filing |
| 42 | Quotation Generator | `quotation-generator` | `hybrid` | `TESTED` | `TESTED` | `decimal.js`, `jspdf`, MongoDB | Save/convert requires login |
| 43 | GST Calculator | `gst-calculator` | `client` | `TESTED` | `TESTED` | `decimal.js` | User must verify applicable rate |
| 44 | Profit Calculator | `profit-calculator` | `client` | `TESTED` | `TESTED` | `decimal.js` | None |
| 45 | Digital Visiting Card | `digital-visiting-card` | `hybrid` | `TESTED` | `TESTED` | `qrcode`, vCard | Public profile requires explicit consent |
| 46 | Bill Generator | `bill-generator` | `client` | `TESTED` | `TESTED` | `decimal.js`, `jspdf` | None |
| 47 | Expense Tracker | `expense-tracker` | `server` | `IMPLEMENTED` | `NOT_STARTED` | MongoDB | Requires authentication |
| 48 | Udhaar Manager | `udhaar-manager` | `server` | `TESTED` | `TESTED` | MongoDB | Ledger only; no bank/lending |

## Category G: AI Tools (8)
| # | Tool Name | Slug | Processing Mode | Implementation Status | Test Status | Dependencies | Known Limitations |
|---|-----------|------|-----------------|----------------------|-------------|--------------|-------------------|
| 49 | AI Resume Analyzer | `ai-resume-analyzer` | `server` | `BLOCKED` | `TESTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set; heuristic only |
| 50 | AI Email Writer | `ai-email-writer` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
| 51 | AI Text Summarizer | `ai-text-summarizer` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
| 52 | AI Grammar Checker | `ai-grammar-checker` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
| 53 | AI Application Writer | `ai-application-writer` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
| 54 | AI Interview Assistant | `ai-interview-assistant` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
| 55 | AI Translator | `ai-translator` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set; may have errors |
| 56 | AI Document Assistant | `ai-document-assistant` | `server` | `BLOCKED` | `NOT_STARTED` | Gemini API | Disabled until `GEMINI_API_KEY` is set |
