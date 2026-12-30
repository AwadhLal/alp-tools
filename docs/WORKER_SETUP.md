# ALP Tools — Isolated Document & Image Worker Setup (`workers/document-processor`)

## 1. Architecture & Isolation Boundaries
`workers/document-processor` is a dedicated Python **FastAPI + Uvicorn** internal microservice decoupled from the public Express API:
- **No direct public exposure**: Listens on port `8001` inside the private `alp-internal` Docker network (or `127.0.0.1:8001` locally) and requires `X-Worker-Secret` checked via `hmac.compare_digest`.
- **Execution safety**: All subprocesses (`qpdf`, optional `gs`) invoke binaries via list arguments with `shell=False`—never string shell interpolation.
- **Resource & job limits**:
  - `WORKER_MAX_FILE_MB` (`50` MB cap)
  - `WORKER_MAX_CONCURRENT_JOBS` (`4` semaphore limit)
  - `WORKER_JOB_TIMEOUT_SEC` (`45` s timeout)
  - Per-job `tempfile.TemporaryDirectory` deleted automatically inside `finally:` blocks
  - Cooperative job cancellation via `POST /jobs/{job_id}/cancel`
- **Container hardening (`workers/document-processor/Dockerfile` & `docker-compose.yml`)**: Non-root `worker` user (`UID 10001`), `read_only: true`, bounded `tmpfs` `/tmp:size=256M`, `no-new-privileges:true`, `mem_limit: 1g`, `cpus: 1.5`, and `/health` check.

## 2. Engines & Commercial License Review
| Capability | Implementation | License | Notes |
|---|---|---|---|
| Protect / Unlock PDF | `qpdf` (`Apache-2.0`, Linux/Docker) or `pypdf` (`BSD-3-Clause`) + `cryptography` (`Apache-2.0/BSD`, Windows dev) | Permissive | Genuine AES-256 PDF encryption; passwords are never logged or stored |
| Compress PDF | `pypdf` lossless stream optimization + `Pillow` (`MIT-CMU`) image recompression (default); optional `ghostscript` (`AGPL-3.0`) behind `ENABLE_GS_COMPRESSION=true` | Permissive default | Default pipeline avoids AGPL-3.0 obligations; enable Ghostscript only after legal review |
| Background Remover | `onnxruntime` (`MIT`) + `u2netp.onnx` (`Apache-2.0`, `4.57 MB`) | Permissive | Genuine neural saliency segmentation generating 4-channel `RGBA` PNGs |
| Offline OCR Assets | `tesseract.js` + `tesseract-core` WASM + `tessdata_fast` (`eng` `1.97 MB`, `hin` `0.92 MB`) | `Apache-2.0` / `MIT` | Served locally from `client/public/ocr/` (zero remote CDN runtime dependency) |

## 3. Running Locally on Windows (Without Docker Desktop)
1. Install Python `3.12+` and worker packages:
   ```bash
   pip install -r workers/document-processor/requirements.txt
   ```
2. Set `DOCUMENT_WORKER_URL=http://127.0.0.1:8001` and a shared `WORKER_SHARED_SECRET` in `server/.env` (or run `npm run setup:env`).
3. Start the worker:
   ```bash
   cd workers/document-processor
   uvicorn app.main:app --host 127.0.0.1 --port 8001
   ```
4. Verify worker tests:
   ```bash
   python -m pytest workers/document-processor/tests/test_worker.py -v
   ```

## 4. Running via Docker Desktop (Windows / Linux)
1. Install **Docker Desktop** (Windows with WSL 2 backend enabled) or Docker Engine + Compose v2 (Linux).
2. Copy/configure environment variables via `npm run setup:env`.
3. Build and start the isolated worker and Express API:
   ```bash
   docker compose up --build
   ```
   Include `--profile local-db` if you also want a local MongoDB container instead of MongoDB Atlas.
