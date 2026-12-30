# ALP Tools — Hosting Resource & Cost Estimate

Because **40+ tools execute client-side in the user's browser**, compute costs scale primarily with backend API usage, MongoDB storage, Gemini AI token volume, and the isolated document/ONNX worker (`workers/document-processor`).

> **Note**: Do **not** deploy `onnxruntime` (`u2netp.onnx`) + `qpdf`/PDF workloads onto ultra-low-RAM free containers (`<=512 MB` RAM), as concurrent image segmentation or high-DPI PDF processing can trigger OOM kills. Minimum `1 GB` RAM is recommended for the isolated worker.

## Tiered Architecture & Monthly Infrastructure Options (Estimates)

| Component | Recommended Provider | Free / Staging Hobby Tier | Production / Low-Cost Starter | Notes |
|---|---|---|---|---|
| **Frontend SPA + PWA + `/ocr/*` static assets** | Vercel | \$0 / mo (Hobby) | \$20 / mo (Pro, commercial use) | Global CDN; security & asset cache rules in `client/vercel.json` |
| **Backend REST API (`server/`)** | Render Web Service (Node 22) | \$0 / mo (sleeps on idle) | \$7 / mo (Starter, 512 MB RAM, always-on) | Handles auth, business API, AI proxy, and worker proxy |
| **Isolated PDF & ONNX Worker (`workers/document-processor`)** | Render Docker Service / Fly.io / VPS (`>= 1 GB` RAM) | Local Docker Desktop (\$0) | \$7–\$15 / mo (1–2 GB RAM container) | Enforces `1g` RAM, `1.5` CPU, private network / secret auth |
| **Database** | MongoDB Atlas | \$0 / mo (M0 512 MB staging) | \$9–\$57 / mo (Flex / M10 dedicated backups) | Enable daily snapshots for production |
| **Gemini AI API** | Google AI Studio / Vertex | Free quota tier (strict RPM/RPD limits) | Pay-as-you-go token pricing | Enforced daily per-plan quotas in `UsageQuota` protect spend |
| **Transactional Email (SMTP)** | Resend / Postmark / Gmail App SMTP | \$0 free tier (~100–3,000 emails/mo) | \$15–\$20 / mo | Required for verification & password reset delivery |
| **Payments** | Razorpay | 0 monthly fee (Test mode sandbox) | ~2% per domestic INR transaction + GST | Live activation gated on KYC & legal policy approval |

### Summary
- **Staging / Controlled Beta**: Runs cleanly at **\$0–\$7/mo** (Vercel Hobby + MongoDB M0 + local/low-cost Docker host + Razorpay Test Mode + Gmail/Resend free tier).
- **Commercial Public Launch**: Budget approximately **\$35–\$65/mo** baseline (Vercel Pro + Render Starter API + 1–2 GB worker container + MongoDB Atlas automated backups), scaling only as active users grow.
