import { PDFDocument, degrees as pdfDegrees } from 'pdf-lib';
import { parsePageRanges } from './pdfEngine';

export async function rotatePdfBuffer(buffer, { angle = 90, rangeStr = '' } = {}) {
  if (![90, 180, 270].includes(Number(angle))) {
    throw new Error('Rotation angle must be 90, 180, or 270 degrees.');
  }

  let doc;
  try {
    doc = await PDFDocument.load(buffer);
  } catch {
    throw new Error('Invalid, corrupted, or encrypted PDF file.');
  }

  const totalPages = doc.getPageCount();
  const indices = rangeStr.trim()
    ? parsePageRanges(rangeStr, totalPages)
    : doc.getPageIndices();

  for (const idx of indices) {
    const page = doc.getPage(idx);
    const current = page.getRotation().angle;
    page.setRotation(pdfDegrees((current + Number(angle)) % 360));
  }

  return doc.save();
}
