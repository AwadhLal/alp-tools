import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { rotatePdfBuffer } from '@/utils/toolEngines/pdfRotateEngine';
import {
  calculateMarksPercentage,
  calculatePercentageChange,
  calculateAttendance,
  calculateSubjectMarks,
  analyzeTextCounts,
} from '@/utils/toolEngines/studentEngines';
import {
  encodeBase64Utf8,
  decodeBase64Utf8,
  decodeJwt,
  evaluateRegex,
  calculateContrastRatio,
} from '@/utils/toolEngines/devEngines';
import {
  calculateEmi,
  convertUnit,
  calculateDiscount,
  countWorkingDays,
  convertTextCase,
} from '@/utils/toolEngines/utilityEngines';

describe('Phase 5 PDF Rotate Engine', () => {
  it('rotates selected PDF pages by 90 degrees', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([200, 200]);
    const input = await doc.save();

    const rotatedBytes = await rotatePdfBuffer(input, { angle: 90, rangeStr: '1' });
    const outDoc = await PDFDocument.load(rotatedBytes);
    expect(outDoc.getPage(0).getRotation().angle).toBe(90);
    expect(outDoc.getPage(1).getRotation().angle).toBe(0);
  });
});

describe('Phase 5 Student Engines', () => {
  it('calculates percentage and percentage change', () => {
    expect(calculateMarksPercentage(425, 500).percentage).toBe(85);
    expect(calculatePercentageChange(100, 125).percentageChange).toBe(25);
  });

  it('handles attendance scenarios including impossible targets', () => {
    expect(calculateAttendance({ attended: 30, conducted: 40, requiredPct: 75 }).status).toBe('ON_TRACK');
    expect(calculateAttendance({ attended: 20, conducted: 40, requiredPct: 75 }).classesNeeded).toBe(40);
    expect(calculateAttendance({ attended: 20, conducted: 40, requiredPct: 100 }).impossible).toBe(true);
  });

  it('computes marks and Unicode-aware word counts', () => {
    const marks = calculateSubjectMarks([
      { name: 'Math', obtained: 90, max: 100 },
      { name: 'Science', obtained: 80, max: 100 },
    ]);
    expect(marks.percentage).toBe(85);
    expect(marks.grade).toBe('A');

    const counts = analyzeTextCounts('Hello ALP Tools.\nSecond paragraph!');
    expect(counts.words).toBe(5);
    expect(counts.sentences).toBe(2);
    expect(counts.paragraphs).toBe(2);
  });
});

describe('Phase 5 Developer Engines', () => {
  it('encodes and decodes UTF-8 Base64', () => {
    const b64 = encodeBase64Utf8('नमस्ते ALP Tools');
    expect(decodeBase64Utf8(b64)).toBe('नमस्ते ALP Tools');
  });

  it('decodes JWT locally without verification', () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: '123', exp: 4102444800 }));
    const decoded = decodeJwt(`${header}.${payload}.sig`);
    expect(decoded.header.alg).toBe('HS256');
    expect(decoded.payload.sub).toBe('123');
    expect(decoded.isExpired).toBe(false);
  });

  it('evaluates regex and calculates WCAG contrast ratio', () => {
    const matches = evaluateRegex('\\d+', 'g', 'a1 b22 c333');
    expect(matches).toHaveLength(3);
    expect(calculateContrastRatio('#000000', '#FFFFFF')).toBe(21);
  });
});

describe('Phase 5 Utility Engines', () => {
  it('calculates EMI including zero-interest loans', () => {
    const zero = calculateEmi({ principal: 12000, annualRate: 0, months: 12 });
    expect(zero.monthlyEmi).toBe(1000);
    expect(zero.totalInterest).toBe(0);

    const std = calculateEmi({ principal: 100000, annualRate: 12, months: 12 });
    expect(std.monthlyEmi).toBeGreaterThan(8800);
  });

  it('converts units, discounts, working days, and text cases', () => {
    expect(convertUnit({ category: 'temperature', value: 100, from: 'C', to: 'F' })).toBe(212);
    expect(convertUnit({ category: 'storage', value: 1, from: 'GB', to: 'MB' })).toBe(1024);

    const disc = calculateDiscount({ price: 1000, discountPct: 20, taxPct: 10 });
    expect(disc.savings).toBe(200);
    expect(disc.finalPrice).toBe(880);

    const work = countWorkingDays('2026-01-01', '2026-01-07', { holidays: ['2026-01-01'] });
    expect(work.totalDays).toBe(7);
    expect(work.workingDays).toBe(4);

    expect(convertTextCase('hello world', 'camel')).toBe('helloWorld');
    expect(convertTextCase('helloWorld', 'snake')).toBe('hello_world');
    expect(convertTextCase('hello world', 'kebab')).toBe('hello-world');
  });
});
