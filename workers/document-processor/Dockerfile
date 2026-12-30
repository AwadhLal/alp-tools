FROM python:3.12-slim

ARG INSTALL_GHOSTSCRIPT=false

RUN apt-get update && apt-get install -y --no-install-recommends \
    qpdf \
    libgomp1 \
    && if [ "$INSTALL_GHOSTSCRIPT" = "true" ]; then apt-get install -y --no-install-recommends ghostscript; fi \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --uid 10001 --shell /bin/false worker

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY models ./models

RUN chown -R worker:worker /app

USER worker

ENV WORKER_HOST=0.0.0.0 \
    WORKER_PORT=8001 \
    WORKER_MAX_FILE_MB=5 \
    WORKER_MAX_CONCURRENT_JOBS=2 \
    WORKER_MAX_QUEUED_JOBS=2 \
    WORKER_JOB_TIMEOUT_SEC=55 \
    WORKER_MAX_IMAGE_DIM=3072 \
    OMP_NUM_THREADS=1 \
    MALLOC_ARENA_MAX=2

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import os, urllib.request; port = os.environ.get('PORT', os.environ.get('WORKER_PORT', '8001')); urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=3)"

CMD ["sh", "-c", "python -m uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8001}"]
