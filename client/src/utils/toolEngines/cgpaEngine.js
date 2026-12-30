import Decimal from 'decimal.js';

export function calculateCgpa(semesters, { scale = 10, multiplier = 9.5, offset = 0 } = {}) {
  if (!Array.isArray(semesters) || semesters.length === 0) {
    throw new Error('Add at least one semester with subjects.');
  }

  let totalWeightedPoints = new Decimal(0);
  let totalCredits = new Decimal(0);
  const semesterResults = [];

  for (const sem of semesters) {
    if (!Array.isArray(sem.subjects) || sem.subjects.length === 0) {
      throw new Error(`Semester "${sem.name || 'Unnamed'}" must have at least one subject.`);
    }

    let semPoints = new Decimal(0);
    let semCredits = new Decimal(0);

    for (const sub of sem.subjects) {
      const credits = new Decimal(sub.credits);
      const gradePoint = new Decimal(sub.gradePoint);

      if (credits.lte(0)) {
        throw new Error('Credits must be greater than 0.');
      }
      if (gradePoint.lt(0) || gradePoint.gt(scale)) {
        throw new Error(`Grade point must be between 0 and ${scale}.`);
      }

      semPoints = semPoints.plus(credits.times(gradePoint));
      semCredits = semCredits.plus(credits);
    }

    const sgpa = semPoints.div(semCredits);
    semesterResults.push({
      name: sem.name,
      credits: semCredits.toNumber(),
      sgpa: Number(sgpa.toFixed(2)),
    });

    totalWeightedPoints = totalWeightedPoints.plus(semPoints);
    totalCredits = totalCredits.plus(semCredits);
  }

  const cgpa = totalWeightedPoints.div(totalCredits);
  const estimatedPercentage = cgpa.times(multiplier).plus(offset);

  return {
    cgpa: Number(cgpa.toFixed(2)),
    totalCredits: totalCredits.toNumber(),
    semesterResults,
    estimatedPercentage: Number(
      Decimal.min(100, Decimal.max(0, estimatedPercentage)).toFixed(2)
    ),
  };
}
