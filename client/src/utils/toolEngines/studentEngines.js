import Decimal from 'decimal.js';

export function calculateMarksPercentage(obtained, total) {
  const obt = new Decimal(obtained);
  const tot = new Decimal(total);
  if (tot.lte(0)) throw new Error('Total marks must be greater than 0.');
  if (obt.lt(0)) throw new Error('Obtained marks cannot be negative.');
  return {
    percentage: Number(obt.div(tot).times(100).toFixed(2)),
  };
}

export function calculatePercentageChange(oldVal, newVal) {
  const oldD = new Decimal(oldVal);
  const newD = new Decimal(newVal);
  if (oldD.eq(0)) throw new Error('Original value cannot be 0 for percentage change.');
  const diff = newD.minus(oldD);
  const pct = diff.div(oldD.abs()).times(100);
  return {
    difference: Number(diff.toFixed(2)),
    percentageChange: Number(pct.toFixed(2)),
    direction: diff.gt(0) ? 'increase' : diff.lt(0) ? 'decrease' : 'no-change',
  };
}

export function calculateAttendance({ attended, conducted, requiredPct = 75 }) {
  const att = Number(attended);
  const cond = Number(conducted);
  const req = Number(requiredPct);

  if (!Number.isInteger(att) || !Number.isInteger(cond) || cond <= 0 || att < 0 || att > cond) {
    throw new Error('Attended classes must be between 0 and total conducted classes (> 0).');
  }
  if (!Number.isFinite(req) || req <= 0 || req > 100) {
    throw new Error('Required attendance must be between 1% and 100%.');
  }

  const currentPct = Number(((att / cond) * 100).toFixed(2));
  const reqRatio = req / 100;

  if (currentPct >= req) {
    const canMiss = Math.max(0, Math.floor(att / reqRatio - cond));
    return {
      currentPct,
      status: 'ON_TRACK',
      classesNeeded: 0,
      canMiss,
      impossible: false,
    };
  }

  if (req >= 100) {
    return {
      currentPct,
      status: 'IMPOSSIBLE',
      classesNeeded: null,
      canMiss: 0,
      impossible: true,
    };
  }

  const classesNeeded = Math.ceil((reqRatio * cond - att) / (1 - reqRatio));
  return {
    currentPct,
    status: 'BELOW_TARGET',
    classesNeeded: Math.max(1, classesNeeded),
    canMiss: 0,
    impossible: false,
  };
}

export function calculateSubjectMarks(subjects, boundaries = [
  { grade: 'A+', minPct: 90 },
  { grade: 'A', minPct: 80 },
  { grade: 'B', minPct: 70 },
  { grade: 'C', minPct: 60 },
  { grade: 'D', minPct: 50 },
  { grade: 'F', minPct: 0 },
]) {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    throw new Error('Add at least one subject.');
  }

  let totalObtained = new Decimal(0);
  let totalMax = new Decimal(0);
  let weightedSum = new Decimal(0);
  let totalWeight = new Decimal(0);

  for (const sub of subjects) {
    const obt = new Decimal(sub.obtained);
    const max = new Decimal(sub.max);
    const weight = new Decimal(sub.weight ?? 1);
    if (max.lte(0) || obt.lt(0) || obt.gt(max)) {
      throw new Error(`Invalid marks for "${sub.name || 'Subject'}".`);
    }
    if (weight.lte(0)) {
      throw new Error('Subject weight must be greater than 0.');
    }
    totalObtained = totalObtained.plus(obt);
    totalMax = totalMax.plus(max);
    weightedSum = weightedSum.plus(obt.div(max).times(100).times(weight));
    totalWeight = totalWeight.plus(weight);
  }

  const percentage = Number(totalObtained.div(totalMax).times(100).toFixed(2));
  const weightedPercentage = Number(weightedSum.div(totalWeight).toFixed(2));
  const sorted = [...boundaries].sort((a, b) => b.minPct - a.minPct);
  const grade = sorted.find((b) => percentage >= b.minPct)?.grade || 'F';

  return {
    totalObtained: totalObtained.toNumber(),
    totalMax: totalMax.toNumber(),
    percentage,
    weightedPercentage,
    grade,
  };
}

export function analyzeTextCounts(text) {
  const str = String(text || '');
  const charactersWithSpaces = str.length;
  const charactersWithoutSpaces = str.replace(/\s/g, '').length;

  let words = 0;
  if (str.trim()) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
      for (const seg of segmenter.segment(str)) {
        if (seg.isWordLike) words += 1;
      }
    } else {
      words = str.trim().split(/\s+/).length;
    }
  }

  const sentences = str.trim()
    ? str.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length
    : 0;
  const paragraphs = str.trim()
    ? str.split(/\n+/).filter((p) => p.trim().length > 0).length
    : 0;
  const readingTimeMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
  };
}
