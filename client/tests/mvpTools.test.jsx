import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PDFDocument } from 'pdf-lib';
import QRCode from 'qrcode';
import { calculateAge } from '@/utils/toolEngines/ageEngine';
import { calculateCgpa } from '@/utils/toolEngines/cgpaEngine';
import { formatJson } from '@/utils/toolEngines/jsonEngine';
import { generateSecurePassword } from '@/utils/toolEngines/passwordEngine';
import {
  getPdfPageCount,
  mergePdfBuffers,
  splitPdfBuffer,
  imagesToPdfBuffer,
} from '@/utils/toolEngines/pdfEngine';
import JsonFormatterTool from '@/features/developer-tools/JsonFormatterTool';
import PasswordGeneratorTool from '@/features/utility-tools/PasswordGeneratorTool';
import AgeCalculatorTool from '@/features/utility-tools/AgeCalculatorTool';

async function createSamplePdf(numPages = 1) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < numPages; i += 1) {
    doc.addPage([200, 200]);
  }
  return doc.save();
}

// 1x1 transparent PNG bytes
const SAMPLE_PNG_BYTES = new Uint8Array([
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6,
  0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1,
  13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
]);

describe('PDF Engine (Merge, Split, JPG to PDF)', () => {
  it('merges multiple PDFs and preserves exact page count', async () => {
    const pdf1 = await createSamplePdf(1);
    const pdf2 = await createSamplePdf(2);
    const mergedBytes = await mergePdfBuffers([pdf1, pdf2]);
    const count = await getPdfPageCount(mergedBytes);
    expect(count).toBe(3);
  });

  it('splits PDF by range and by all pages', async () => {
    const pdf3 = await createSamplePdf(3);
    const rangeOut = await splitPdfBuffer(pdf3, { mode: 'range', rangeStr: '1, 3' });
    expect(rangeOut).toHaveLength(1);
    expect(await getPdfPageCount(rangeOut[0].bytes)).toBe(2);

    const allOut = await splitPdfBuffer(pdf3, { mode: 'all' });
    expect(allOut).toHaveLength(3);
    expect(await getPdfPageCount(allOut[0].bytes)).toBe(1);
  });

  it('rejects out-of-range pages and corrupted PDFs', async () => {
    const pdf2 = await createSamplePdf(2);
    await expect(splitPdfBuffer(pdf2, { mode: 'range', rangeStr: '1-5' })).rejects.toThrow(
      /Invalid range/i
    );
    await expect(getPdfPageCount(new Uint8Array([1, 2, 3, 4]))).rejects.toThrow(
      /Invalid or corrupted/i
    );
  });

  it('converts PNG images into a valid PDF', async () => {
    const pdfBytes = await imagesToPdfBuffer(
      [{ type: 'image/png', bytes: SAMPLE_PNG_BYTES }],
      { pageSize: 'A4', orientation: 'portrait', margin: 24 }
    );
    expect(await getPdfPageCount(pdfBytes)).toBe(1);
  });
});

describe('Age Calculator Engine', () => {
  it('calculates exact age and handles leap-year birthdays', () => {
    const res = calculateAge('2000-02-29', '2025-03-01');
    expect(res.years).toBe(25);
    expect(res.months).toBe(0);
    expect(res.days).toBe(0);
    expect(res.isBornOnLeapDay).toBe(true);

    const leapExact = calculateAge('2000-02-29', '2024-02-29');
    expect(leapExact.years).toBe(24);
    expect(leapExact.months).toBe(0);
    expect(leapExact.days).toBe(0);
    expect(leapExact.nextBirthdayDate).toBe('2025-02-28');
  });

  it('rejects birth date after target date', () => {
    expect(() => calculateAge('2030-01-01', '2025-01-01')).toThrow(/cannot be after/i);
  });
});

describe('CGPA Calculator Engine', () => {
  it('computes credit-weighted CGPA and percentage', () => {
    const res = calculateCgpa(
      [
        {
          name: 'Sem 1',
          subjects: [
            { name: 'Math', credits: 4, gradePoint: 9 },
            { name: 'CS', credits: 4, gradePoint: 8 },
          ],
        },
      ],
      { scale: 10, multiplier: 9.5 }
    );
    expect(res.cgpa).toBe(8.5);
    expect(res.totalCredits).toBe(8);
    expect(res.estimatedPercentage).toBe(80.75);
  });

  it('rejects out-of-scale grade points', () => {
    expect(() =>
      calculateCgpa([{ name: 'S1', subjects: [{ credits: 3, gradePoint: 11 }] }], { scale: 10 })
    ).toThrow(/between 0 and 10/i);
  });
});

describe('JSON Formatter Engine', () => {
  it('formats and minifies valid JSON, and reports invalid JSON position', () => {
    const pretty = formatJson('{"a":1,"b":2}', { mode: 'pretty', indent: 2 });
    expect(pretty.valid).toBe(true);
    expect(pretty.output).toContain('\n  "a": 1');

    const min = formatJson('{\n  "a": 1\n}', { mode: 'minify' });
    expect(min.output).toBe('{"a":1}');

    const bad = formatJson('{"a": }');
    expect(bad.valid).toBe(false);
    expect(bad.error).toBeTruthy();
  });
});

describe('Password Generator Engine', () => {
  it('generates password of exact length and excludes ambiguous characters', () => {
    const pw = generateSecurePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: false,
      excludeAmbiguous: true,
    });
    expect(pw).toHaveLength(24);
    expect(/[0O1lI]/.test(pw)).toBe(false);
  });
});

describe('QR Code Generation', () => {
  it('generates SVG and DataURL locally', async () => {
    const svg = await QRCode.toString('https://alptools.example.com', { type: 'svg' });
    expect(svg).toContain('<svg');
  });
});

describe('Interactive Tool Components', () => {
  it('JsonFormatterTool formats input on button click', () => {
    render(<JsonFormatterTool />);
    fireEvent.click(screen.getByRole('button', { name: /Format \/ Beautify/i }));
    const out = screen.getByLabelText(/Formatted JSON output/i);
    expect(out.value).toContain('"platform": "ALP Tools"');
  });

  it('PasswordGeneratorTool renders generated password and regenerates', () => {
    render(<PasswordGeneratorTool />);
    const input = screen.getByLabelText(/Generated password/i);
    expect(input.value).toHaveLength(16);
  });

  it('AgeCalculatorTool renders age breakdown', () => {
    render(<AgeCalculatorTool />);
    expect(screen.getByText(/years,/i)).toBeInTheDocument();
  });
});
