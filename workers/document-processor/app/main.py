import asyncio
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
import hmac
import os
import tempfile
import uuid
from functools import partial
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse, Response

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from app.processors import (
    MAX_IMAGE_DIM,
    WorkerProcessingError,
    compress_pdf_bytes,
    has_bg_model,
    has_ghostscript,
    has_qpdf,
    protect_pdf_bytes,
    remove_background_bytes,
    unlock_pdf_bytes,
)

MAX_FILE_MB = int(os.environ.get("WORKER_MAX_FILE_MB", "5"))
MAX_CONCURRENT_JOBS = int(os.environ.get("WORKER_MAX_CONCURRENT_JOBS", "2"))
MAX_QUEUED_JOBS = int(os.environ.get("WORKER_MAX_QUEUED_JOBS", "2"))
JOB_TIMEOUT_SEC = int(os.environ.get("WORKER_JOB_TIMEOUT_SEC", "55"))
WORKER_SHARED_SECRET = os.environ.get("WORKER_SHARED_SECRET", "")

job_semaphore = asyncio.Semaphore(MAX_CONCURRENT_JOBS)
bg_executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="alp-bg")
pdf_executor = ThreadPoolExecutor(max_workers=MAX_CONCURRENT_JOBS, thread_name_prefix="alp-pdf")
cancelled_jobs: set[str] = set()
active_jobs: set[str] = set()
in_flight_requests = 0


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    bg_executor.shutdown(wait=True, cancel_futures=False)
    pdf_executor.shutdown(wait=True, cancel_futures=False)


app = FastAPI(
    title="ALP Tools Isolated Document & Image Worker",
    version="1.0.0",
    lifespan=lifespan,
)


def require_worker_secret(x_worker_secret: Optional[str] = Header(default=None)):
    expected = os.environ.get("WORKER_SHARED_SECRET", WORKER_SHARED_SECRET)
    if not expected or not x_worker_secret or not hmac.compare_digest(x_worker_secret, expected):
        raise HTTPException(status_code=401, detail="Unauthorized worker request")


@app.exception_handler(WorkerProcessingError)
async def worker_error_handler(_req: Request, exc: WorkerProcessingError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "error": {"code": exc.code, "message": exc.message}},
    )


async def read_limited_upload(file: UploadFile) -> bytes:
    max_bytes = MAX_FILE_MB * 1024 * 1024
    chunks = []
    total = 0
    while True:
        chunk = await file.read(1024 * 1024)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise WorkerProcessingError(
                f"File exceeds {MAX_FILE_MB} MB worker limit.", 413, "FILE_TOO_LARGE"
            )
        chunks.append(chunk)
    return b"".join(chunks)


def _acquire_queue_slot():
    global in_flight_requests
    if in_flight_requests >= MAX_CONCURRENT_JOBS + MAX_QUEUED_JOBS:
        raise WorkerProcessingError(
            "Processing worker is temporarily busy. Please retry shortly.",
            503,
            "WORKER_BUSY",
        )
    in_flight_requests += 1


def _release_queue_slot():
    global in_flight_requests
    in_flight_requests = max(0, in_flight_requests - 1)


async def run_isolated_job(job_id: str, fn, *args):
    if job_id in cancelled_jobs:
        cancelled_jobs.discard(job_id)
        raise WorkerProcessingError("Job was cancelled.", 499, "JOB_CANCELLED")

    async with job_semaphore:
        active_jobs.add(job_id)
        loop = asyncio.get_running_loop()
        try:
            with tempfile.TemporaryDirectory(prefix=f"alp-{job_id[:8]}-") as tmp:
                result = await asyncio.wait_for(
                    loop.run_in_executor(pdf_executor, partial(fn, *args, Path(tmp))),
                    timeout=JOB_TIMEOUT_SEC,
                )
                if job_id in cancelled_jobs:
                    cancelled_jobs.discard(job_id)
                    raise WorkerProcessingError("Job was cancelled.", 499, "JOB_CANCELLED")
                return result
        except asyncio.TimeoutError as exc:
            raise WorkerProcessingError("Processing timed out.", 504, "PROCESSING_TIMEOUT") from exc
        finally:
            active_jobs.discard(job_id)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "activeJobs": len(active_jobs),
        "queuedJobs": max(0, in_flight_requests - len(active_jobs)),
        "maxConcurrentJobs": MAX_CONCURRENT_JOBS,
        "maxFileMb": MAX_FILE_MB,
        "maxImageDim": MAX_IMAGE_DIM,
        "engines": {
            "qpdf": has_qpdf(),
            "ghostscript": has_ghostscript(),
            "pypdfAes256": True,
            "u2netpOnnx": has_bg_model(),
        },
    }


@app.post("/jobs/{job_id}/cancel", dependencies=[Depends(require_worker_secret)])
async def cancel_job(job_id: str):
    cancelled_jobs.add(job_id)
    return {"success": True, "jobId": job_id, "cancelled": True}


@app.post("/pdf/compress", dependencies=[Depends(require_worker_secret)])
async def compress_pdf(
    file: UploadFile = File(...),
    level: str = Form("medium"),
    job_id: Optional[str] = Form(default=None),
):
    _acquire_queue_slot()
    try:
        data = await read_limited_upload(file)
        jid = job_id or str(uuid.uuid4())
        result = await run_isolated_job(jid, compress_pdf_bytes, data, level)
        orig = result["original_size"]
        proc = result["processed_size"]
        saved_pct = round(((orig - proc) / orig) * 100, 1) if orig > 0 else 0.0
        return Response(
            content=result["bytes"],
            media_type="application/pdf",
            headers={
                "X-Job-Id": jid,
                "X-Original-Size": str(orig),
                "X-Processed-Size": str(proc),
                "X-Saved-Percent": str(saved_pct),
                "X-Engine": result["engine"],
            },
        )
    finally:
        _release_queue_slot()


@app.post("/pdf/protect", dependencies=[Depends(require_worker_secret)])
async def protect_pdf(
    file: UploadFile = File(...),
    password: str = Form(...),
    job_id: Optional[str] = Form(default=None),
):
    _acquire_queue_slot()
    try:
        data = await read_limited_upload(file)
        jid = job_id or str(uuid.uuid4())
        result = await run_isolated_job(jid, protect_pdf_bytes, data, password)
        return Response(
            content=result["bytes"],
            media_type="application/pdf",
            headers={"X-Job-Id": jid, "X-Engine": result["engine"]},
        )
    finally:
        _release_queue_slot()


@app.post("/pdf/unlock", dependencies=[Depends(require_worker_secret)])
async def unlock_pdf(
    file: UploadFile = File(...),
    password: str = Form(...),
    job_id: Optional[str] = Form(default=None),
):
    _acquire_queue_slot()
    try:
        data = await read_limited_upload(file)
        jid = job_id or str(uuid.uuid4())
        result = await run_isolated_job(jid, unlock_pdf_bytes, data, password)
        return Response(
            content=result["bytes"],
            media_type="application/pdf",
            headers={"X-Job-Id": jid, "X-Engine": result["engine"]},
        )
    finally:
        _release_queue_slot()


@app.post("/image/remove-background", dependencies=[Depends(require_worker_secret)])
async def remove_background(
    file: UploadFile = File(...),
    bg_color: Optional[str] = Form(default=None),
    job_id: Optional[str] = Form(default=None),
):
    _acquire_queue_slot()
    try:
        data = await read_limited_upload(file)
        jid = job_id or str(uuid.uuid4())
        if jid in cancelled_jobs:
            cancelled_jobs.discard(jid)
            raise WorkerProcessingError("Job was cancelled.", 499, "JOB_CANCELLED")

        async with job_semaphore:
            active_jobs.add(jid)
            loop = asyncio.get_running_loop()
            try:
                result = await asyncio.wait_for(
                    loop.run_in_executor(bg_executor, partial(remove_background_bytes, data, bg_color)),
                    timeout=JOB_TIMEOUT_SEC,
                )
                return Response(
                    content=result["bytes"],
                    media_type="image/png",
                    headers={
                        "X-Job-Id": jid,
                        "X-Image-Width": str(result["width"]),
                        "X-Image-Height": str(result["height"]),
                        "X-Engine": result["engine"],
                    },
                )
            except asyncio.TimeoutError as exc:
                raise WorkerProcessingError("Background removal timed out.", 504, "PROCESSING_TIMEOUT") from exc
            finally:
                active_jobs.discard(jid)
    finally:
        _release_queue_slot()
