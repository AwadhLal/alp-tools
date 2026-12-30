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

ENV WORKER_HOST=0.0.0.0
ENV WORKER_PORT=8001

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import os, urllib.request; port = os.environ.get('PORT', os.environ.get('WORKER_PORT', '8001')); urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=3)"

CMD ["sh", "-c", "python -m uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8001}"]
