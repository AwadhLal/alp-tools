import io
import os
import sys
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image, ImageDraw
from pypdf import PdfReader, PdfWriter

WORKER_ROOT = Path(__file__).resolve().parent.parent
if str(WORKER_ROOT) not in sys.path:
    sys.path.insert(0, str(WORKER_ROOT))

os.environ["WORKER_SHARED_SECRET"] = "test-worker-secret-32chars-minimum"

from app.main import app  # noqa: E402

client = TestClient(app)
AUTH_HEADERS = {"X-Worker-Secret": "test-worker-secret-32chars-minimum"}


def make_pdf_with_image() -> bytes:
    # Build a valid single-page PDF containing a high-resolution uncompressed image stream
    img = Image.new("RGB", (1200, 1200), (240, 245, 250))
    draw = ImageDraw.Draw(img)
    draw.rectangle([200, 200, 1000, 1000], fill=(37, 99, 235))
    buf = io.BytesIO()
    img.save(buf, format="PDF")
    return buf.getvalue()


def make_subject_png() -> bytes:
    # Light uniform studio backdrop with centered high-contrast foreground object
    img = Image.new("RGB", (320, 320), (245, 245, 245))
    draw = ImageDraw.Draw(img)
    draw.ellipse([90, 60, 230, 240], fill=(25, 35, 65))
    draw.rectangle([115, 200, 205, 300], fill=(37, 99, 235))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_and_auth_enforcement():
    health = client.get("/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["engines"]["pypdfAes256"] is True
    assert body["engines"]["u2netpOnnx"] is True

    unauthorized = client.post(
        "/pdf/compress",
        files={"file": ("doc.pdf", b"%PDF-1.4\n", "application/pdf")},
        data={"level": "medium"},
    )
    assert unauthorized.status_code == 401


def test_compress_pdf_and_invalid_input():
    pdf_bytes = make_pdf_with_image()
    res = client.post(
        "/pdf/compress",
        headers=AUTH_HEADERS,
        files={"file": ("test.pdf", pdf_bytes, "application/pdf")},
        data={"level": "high"},
    )
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content[:5] == b"%PDF-"
    assert int(res.headers["x-original-size"]) == len(pdf_bytes)
    assert int(res.headers["x-processed-size"]) < len(pdf_bytes)

    bad = client.post(
        "/pdf/compress",
        headers=AUTH_HEADERS,
        files={"file": ("bad.txt", b"not a pdf", "text/plain")},
        data={"level": "medium"},
    )
    assert bad.status_code == 400


def test_protect_and_unlock_pdf_roundtrip():
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    plain_buf = io.BytesIO()
    writer.write(plain_buf)
    plain_bytes = plain_buf.getvalue()

    protected = client.post(
        "/pdf/protect",
        headers=AUTH_HEADERS,
        files={"file": ("plain.pdf", plain_bytes, "application/pdf")},
        data={"password": "OwnerSecret#2026"},
    )
    assert protected.status_code == 200
    enc_reader = PdfReader(io.BytesIO(protected.content))
    assert enc_reader.is_encrypted is True
    assert enc_reader.decrypt("WrongPassword") == 0
    assert enc_reader.decrypt("OwnerSecret#2026") > 0

    wrong_unlock = client.post(
        "/pdf/unlock",
        headers=AUTH_HEADERS,
        files={"file": ("protected.pdf", protected.content, "application/pdf")},
        data={"password": "WrongPassword"},
    )
    assert wrong_unlock.status_code == 400

    unlocked = client.post(
        "/pdf/unlock",
        headers=AUTH_HEADERS,
        files={"file": ("protected.pdf", protected.content, "application/pdf")},
        data={"password": "OwnerSecret#2026"},
    )
    assert unlocked.status_code == 200
    dec_reader = PdfReader(io.BytesIO(unlocked.content))
    assert dec_reader.is_encrypted is False
    assert len(dec_reader.pages) == 1


def test_u2netp_background_removal_alpha_channel():
    png_bytes = make_subject_png()
    res = client.post(
        "/image/remove-background",
        headers=AUTH_HEADERS,
        files={"file": ("subject.png", png_bytes, "image/png")},
    )
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert res.headers["x-engine"] == "u2netp-onnx"

    out_img = Image.open(io.BytesIO(res.content))
    assert out_img.mode == "RGBA"
    assert out_img.size == (320, 320)

    alpha = out_img.getchannel("A")
    corner_alpha = alpha.getpixel((5, 5))
    center_alpha = alpha.getpixel((160, 150))
    assert center_alpha > corner_alpha
    assert corner_alpha < 50
    assert center_alpha > 180
