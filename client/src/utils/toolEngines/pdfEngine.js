import { PDFDocument } from 'pdf-lib';

export async function getPdfPageCount(arrayBuffer) {
  try {
    const doc = await PDFDocument.load(arrayBuffer);
    return doc.getPageCount();
  } catch (err) {
    if (err?.message?.toLowerCase().includes('encrypted')) {
      throw new Error('This PDF is encrypted and cannot be processed without unlocking.');
    }
    throw new Error('Invalid or corrupted PDF file.');
  }
}

export async function mergePdfBuffers(buffers) {
  if (!Array.isArray(buffers) || buffers.length < 2) {
    throw new Error('Please select at least 2 PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    let src;
    try {
      src = await PDFDocument.load(buf);
    } catch (err) {
      if (err?.message?.toLowerCase().includes('encrypted')) {
        throw new Error('One of the PDFs is encrypted and cannot be merged.');
      }
      throw new Error('One of the PDFs is invalid or corrupted.');
    }
    const pages = await merged.copyPages(src, src.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }

  return merged.save();
}

export function parsePageRanges(rangeStr, totalPages) {
  const cleaned = String(rangeStr || '').trim();
  if (!cleaned) {
    throw new Error('Please enter page numbers or ranges (e.g. 1-3, 5).');
  }

  const indices = new Set();
  const parts = cleaned.split(',').map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of range (1-${totalPages}).`);
      }
      indices.add(pageNum - 1);
    } else if (/^(\d+)-(\d+)$/.test(part)) {
      const [, startStr, endStr] = part.match(/^(\d+)-(\d+)$/);
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end > totalPages || start > end) {
        throw new Error(`Invalid range "${part}". Valid pages: 1-${totalPages}.`);
      }
      for (let p = start; p <= end; p += 1) {
        indices.add(p - 1);
      }
    } else {
      throw new Error(`Invalid range format "${part}". Use numbers or ranges like 1-3, 5.`);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export async function splitPdfBuffer(buffer, { mode = 'range', rangeStr = '' } = {}) {
  let src;
  try {
    src = await PDFDocument.load(buffer);
  } catch {
    throw new Error('Invalid, corrupted, or encrypted PDF file.');
  }

  const totalPages = src.getPageCount();
  if (totalPages === 0) {
    throw new Error('The PDF has no pages.');
  }

  if (mode === 'all') {
    const outputs = [];
    for (let i = 0; i < totalPages; i += 1) {
      const out = await PDFDocument.create();
      const [page] = await out.copyPages(src, [i]);
      out.addPage(page);
      outputs.push({
        filename: `page-${i + 1}.pdf`,
        bytes: await out.save(),
      });
    }
    return outputs;
  }

  const indices = parsePageRanges(rangeStr, totalPages);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  return [
    {
      filename: 'extracted-pages.pdf',
      bytes: await out.save(),
    },
  ];
}

const PAGE_SIZES = {
  A4: [595.28, 841.89],
  LETTER: [612, 792],
};

export async function imagesToPdfBuffer(
  images,
  { pageSize = 'A4', orientation = 'portrait', margin = 24 } = {}
) {
  if (!Array.isArray(images) || images.length === 0) {
    throw new Error('Please upload at least one image.');
  }

  const pdfDoc = await PDFDocument.create();
  const marginPt = Math.max(0, Number(margin) || 0);

  for (const img of images) {
    const embedded =
      img.type === 'image/png'
        ? await pdfDoc.embedPng(img.bytes)
        : await pdfDoc.embedJpg(img.bytes);

    let pageW;
    let pageH;

    if (pageSize === 'FIT') {
      pageW = embedded.width + marginPt * 2;
      pageH = embedded.height + marginPt * 2;
    } else {
      const [baseW, baseH] = PAGE_SIZES[pageSize] || PAGE_SIZES.A4;
      if (orientation === 'landscape') {
        pageW = baseH;
        pageH = baseW;
      } else {
        pageW = baseW;
        pageH = baseH;
      }
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const maxW = Math.max(1, pageW - marginPt * 2);
    const maxH = Math.max(1, pageH - marginPt * 2);
    const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return pdfDoc.save();
}
