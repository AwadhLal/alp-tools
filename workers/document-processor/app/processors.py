import gc
import io
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Optional

import numpy as np
import onnxruntime as ort
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.errors import FileNotDecryptedError, PdfReadError

BASE_DIR = Path(__file__).resolve().parent.parent
U2NETP_PATH = BASE_DIR / "models" / "u2netp.onnx"
MAX_IMAGE_DIM = int(os.environ.get("WORKER_MAX_IMAGE_DIM", "3072"))

_ort_session: Optional[ort.InferenceSession] = None

COMPRESSION_PRESETS = {
    "low": {"gs": "/printer", "max_dim": 2200, "jpeg_quality": 85},
    "medium": {"gs": "/ebook", "max_dim": 1500, "jpeg_quality": 65},
    "high": {"gs": "/screen", "max_dim": 1000, "jpeg_quality": 45},
}


class WorkerProcessingError(Exception):
    def __init__(self, message: str, status_code: int = 400, code: str = "PROCESSING_ERROR"):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


def has_qpdf() -> bool:
    return shutil.which("qpdf") is not None


def has_ghostscript() -> bool:
    return (
        os.environ.get("ENABLE_GS_COMPRESSION", "false").lower() == "true"
        and (shutil.which("gs") is not None or shutil.which("gswin64c") is not None)
    )


def has_bg_model() -> bool:
    return U2NETP_PATH.is_file() and U2NETP_PATH.stat().st_size > 100_000


def get_bg_session() -> ort.InferenceSession:
    global _ort_session
    if _ort_session is None:
        if not has_bg_model():
            raise WorkerProcessingError(
                "Background removal model weights are not installed.",
                status_code=503,
                code="MODEL_NOT_INSTALLED",
            )
        opts = ort.SessionOptions()
        # Disable CPU arena/pattern growth and limit threads so RSS stays well under 512 MB
        opts.enable_cpu_mem_arena = False
        opts.enable_mem_pattern = False
        opts.intra_op_num_threads = 1
        opts.inter_op_num_threads = 1
        opts.add_session_config_entry("session.intra_op.allow_spinning", "0")
        _ort_session = ort.InferenceSession(
            str(U2NETP_PATH), sess_options=opts, providers=["CPUExecutionProvider"]
        )
    return _ort_session


def validate_pdf_bytes(data: bytes) -> None:
    if not data or len(data) < 8 or not data[:5] == b"%PDF-":
        raise WorkerProcessingError("Invalid PDF file signature.", 400, "INVALID_PDF")


def validate_image_bytes(data: bytes) -> None:
    if not data or len(data) < 12:
        raise WorkerProcessingError("Invalid or empty image file.", 400, "INVALID_IMAGE")
    is_jpeg = data[:3] == b"\xff\xd8\xff"
    is_png = data[:8] == b"\x89PNG\r\n\x1a\n"
    is_webp = data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    if not (is_jpeg or is_png or is_webp):
        raise WorkerProcessingError(
            "Unsupported image format. Upload JPEG, PNG, or WebP.", 400, "UNSUPPORTED_IMAGE"
        )


def compress_pdf_bytes(data: bytes, preset: str, work_dir: Path, timeout_sec: int = 45) -> dict:
    validate_pdf_bytes(data)
    if preset not in COMPRESSION_PRESETS:
        raise WorkerProcessingError("Compression level must be low, medium, or high.", 400, "INVALID_LEVEL")

    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted:
            raise WorkerProcessingError(
                "Encrypted PDFs cannot be compressed directly. Unlock the PDF first.",
                400,
                "PDF_ENCRYPTED",
            )
        _ = len(reader.pages)
    except WorkerProcessingError:
        raise
    except (PdfReadError, Exception) as exc:
        raise WorkerProcessingError(f"Could not read PDF: {exc}", 400, "INVALID_PDF") from exc

    cfg = COMPRESSION_PRESETS[preset]
    original_size = len(data)

    # Optional Ghostscript path when explicitly installed & enabled
    gs_bin = shutil.which("gs") or shutil.which("gswin64c")
    if gs_bin and os.environ.get("ENABLE_GS_COMPRESSION", "false").lower() == "true":
        in_path = work_dir / "input.pdf"
        out_path = work_dir / "compressed.pdf"
        in_path.write_bytes(data)
        proc = subprocess.run(
            [
                gs_bin,
                "-sDEVICE=pdfwrite",
                "-dCompatibilityLevel=1.4",
                f"-dPDFSETTINGS={cfg['gs']}",
                "-dNOPAUSE",
                "-dQUIET",
                "-dBATCH",
                f"-sOutputFile={out_path}",
                str(in_path),
            ],
            shell=False,
            capture_output=True,
            timeout=timeout_sec,
            check=False,
        )
        if proc.returncode == 0 and out_path.is_file():
            out_bytes = out_path.read_bytes()
            return {
                "bytes": out_bytes,
                "original_size": original_size,
                "processed_size": len(out_bytes),
                "engine": "ghostscript",
            }

    # Pure Apache/BSD/MIT lossless stream + image recompression pipeline
    writer = PdfWriter()
    writer.append_pages_from_reader(reader)
    for page in writer.pages:
        try:
            for img in page.images:
                try:
                    pil_img = Image.open(io.BytesIO(img.data))
                    if pil_img.mode in ("RGBA", "P", "LA"):
                        pil_img = pil_img.convert("RGB")
                    max_dim = cfg["max_dim"]
                    if max(pil_img.size) > max_dim:
                        pil_img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
                    img.replace(pil_img, quality=cfg["jpeg_quality"])
                except Exception:
                    continue
        except Exception:
            pass
        try:
            page.compress_content_streams()
        except Exception:
            pass

    try:
        writer.compress_identical_objects(remove_identicals=True, remove_orphans=True)
    except Exception:
        pass

    out_buf = io.BytesIO()
    writer.write(out_buf)
    out_bytes = out_buf.getvalue()
    out_buf.close()
    gc.collect()

    return {
        "bytes": out_bytes,
        "original_size": original_size,
        "processed_size": len(out_bytes),
        "engine": "pypdf-pillow",
    }


def protect_pdf_bytes(data: bytes, password: str, work_dir: Path, timeout_sec: int = 30) -> dict:
    validate_pdf_bytes(data)
    if not password or len(password) < 4 or len(password) > 128:
        raise WorkerProcessingError("Password must be 4 to 128 characters.", 400, "INVALID_PASSWORD")

    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted:
            raise WorkerProcessingError("PDF is already password-protected.", 400, "PDF_ALREADY_ENCRYPTED")
        _ = len(reader.pages)
    except WorkerProcessingError:
        raise
    except Exception as exc:
        raise WorkerProcessingError(f"Invalid PDF document: {exc}", 400, "INVALID_PDF") from exc

    qpdf_bin = shutil.which("qpdf")
    if qpdf_bin:
        in_path = work_dir / "input.pdf"
        out_path = work_dir / "protected.pdf"
        in_path.write_bytes(data)
        proc = subprocess.run(
            [
                qpdf_bin,
                "--encrypt",
                password,
                password,
                "256",
                "--",
                str(in_path),
                str(out_path),
            ],
            shell=False,
            capture_output=True,
            timeout=timeout_sec,
            check=False,
        )
        if proc.returncode == 0 and out_path.is_file():
            return {"bytes": out_path.read_bytes(), "engine": "qpdf-aes256"}

    writer = PdfWriter()
    writer.append_pages_from_reader(reader)
    writer.encrypt(user_password=password, owner_password=password, algorithm="AES-256")
    out_buf = io.BytesIO()
    writer.write(out_buf)
    return {"bytes": out_buf.getvalue(), "engine": "pypdf-aes256"}


def unlock_pdf_bytes(data: bytes, password: str, work_dir: Path, timeout_sec: int = 30) -> dict:
    validate_pdf_bytes(data)
    if not password:
        raise WorkerProcessingError("Current PDF password is required.", 400, "PASSWORD_REQUIRED")

    try:
        reader = PdfReader(io.BytesIO(data))
    except Exception as exc:
        raise WorkerProcessingError(f"Invalid PDF document: {exc}", 400, "INVALID_PDF") from exc

    if not reader.is_encrypted:
        raise WorkerProcessingError("This PDF is not password-protected.", 400, "PDF_NOT_ENCRYPTED")

    qpdf_bin = shutil.which("qpdf")
    if qpdf_bin:
        in_path = work_dir / "input.pdf"
        out_path = work_dir / "unlocked.pdf"
        in_path.write_bytes(data)
        proc = subprocess.run(
            [qpdf_bin, f"--password={password}", "--decrypt", str(in_path), str(out_path)],
            shell=False,
            capture_output=True,
            timeout=timeout_sec,
            check=False,
        )
        if proc.returncode == 0 and out_path.is_file():
            return {"bytes": out_path.read_bytes(), "engine": "qpdf-decrypt"}
        if proc.returncode == 2:
            raise WorkerProcessingError("Incorrect PDF password.", 400, "INVALID_PDF_PASSWORD")

    try:
        result = reader.decrypt(password)
        if result == 0:
            raise WorkerProcessingError("Incorrect PDF password.", 400, "INVALID_PDF_PASSWORD")
        writer = PdfWriter()
        writer.append_pages_from_reader(reader)
        out_buf = io.BytesIO()
        writer.write(out_buf)
        unlocked_bytes = out_buf.getvalue()

        # Verify resulting PDF opens cleanly without password
        verify_reader = PdfReader(io.BytesIO(unlocked_bytes))
        if verify_reader.is_encrypted:
            raise WorkerProcessingError("Failed to remove PDF encryption.", 500, "UNLOCK_FAILED")
        _ = len(verify_reader.pages)
        return {"bytes": unlocked_bytes, "engine": "pypdf-decrypt"}
    except WorkerProcessingError:
        raise
    except (FileNotDecryptedError, Exception) as exc:
        raise WorkerProcessingError(f"Failed to unlock PDF: {exc}", 400, "INVALID_PDF_PASSWORD") from exc


def remove_background_bytes(data: bytes, bg_color: Optional[str] = None) -> dict:
    validate_image_bytes(data)
    if bg_color and not re.fullmatch(r"#[0-9a-fA-F]{6}", bg_color):
        raise WorkerProcessingError("Background color must be a #RRGGBB hex value.", 400, "INVALID_COLOR")

    try:
        with Image.open(io.BytesIO(data)) as decoded:
            orig_img = decoded.convert("RGBA")
    except Exception as exc:
        raise WorkerProcessingError(f"Could not decode image: {exc}", 400, "INVALID_IMAGE") from exc

    w, h = orig_img.size
    if w > 6000 or h > 6000 or w < 2 or h < 2:
        orig_img.close()
        raise WorkerProcessingError(
            "Image dimensions must be between 2x2 and 6000x6000 pixels.", 400, "IMAGE_TOO_LARGE"
        )

    # Bound working pixel resolution on free-tier containers to keep peak RSS below 512 MB
    if max(w, h) > MAX_IMAGE_DIM:
        orig_img.thumbnail((MAX_IMAGE_DIM, MAX_IMAGE_DIM), Image.Resampling.LANCZOS)
        w, h = orig_img.size

    session = get_bg_session()
    input_name = session.get_inputs()[0].name

    # Preprocess image to U2-Net 320x320 normalized RGB NCHW float32 tensor
    rgb = orig_img.convert("RGB").resize((320, 320), Image.Resampling.BILINEAR)
    arr = np.asarray(rgb, dtype=np.float32) / 255.0
    rgb.close()
    max_val = float(arr.max())
    if max_val > 0:
        arr = arr / max_val
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    arr = (arr - mean) / std
    tensor = np.transpose(arr, (2, 0, 1))[None, :, :, :].astype(np.float32)

    outputs = session.run(None, {input_name: tensor})
    pred = np.squeeze(outputs[0])
    p_min, p_max = float(pred.min()), float(pred.max())
    if p_max - p_min > 1e-6:
        norm = (pred - p_min) / (p_max - p_min)
    else:
        norm = np.zeros_like(pred)

    mask_img = Image.fromarray((norm * 255.0).astype(np.uint8), mode="L").resize(
        (w, h), Image.Resampling.LANCZOS
    )

    result_rgba = orig_img.copy()
    orig_img.close()
    result_rgba.putalpha(mask_img)

    if bg_color:
        r_c = int(bg_color[1:3], 16)
        g_c = int(bg_color[3:5], 16)
        b_c = int(bg_color[5:7], 16)
        canvas = Image.new("RGBA", (w, h), (r_c, g_c, b_c, 255))
        canvas.paste(result_rgba, (0, 0), mask_img)
        result_rgba.close()
        result_rgba = canvas

    out_buf = io.BytesIO()
    result_rgba.save(out_buf, format="PNG")
    out_bytes = out_buf.getvalue()
    out_buf.close()
    result_rgba.close()
    mask_img.close()
    del tensor, arr, outputs, pred, norm
    gc.collect()

    return {
        "bytes": out_bytes,
        "width": w,
        "height": h,
        "has_alpha": True,
        "engine": "u2netp-onnx",
    }
