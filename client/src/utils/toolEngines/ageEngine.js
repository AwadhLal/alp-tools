function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function parseUtcDate(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr).trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ms = Date.UTC(year, month, day);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month || d.getUTCDate() !== day) {
    return null;
  }
  return d;
}

export function calculateAge(birthDateStr, targetDateStr) {
  if (!birthDateStr) {
    throw new Error('Please enter a valid date of birth.');
  }

  const birth = parseUtcDate(birthDateStr);
  const todayStr = new Date().toISOString().slice(0, 10);
  const target = parseUtcDate(targetDateStr || todayStr);

  if (!birth || !target) {
    throw new Error('Invalid date provided.');
  }
  if (birth > target) {
    throw new Error('Date of birth cannot be after the target date.');
  }

  let years = target.getUTCFullYear() - birth.getUTCFullYear();
  let months = target.getUTCMonth() - birth.getUTCMonth();
  let days = target.getUTCDate() - birth.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthIndex = (target.getUTCMonth() - 1 + 12) % 12;
    const prevMonthYear =
      prevMonthIndex === 11 ? target.getUTCFullYear() - 1 : target.getUTCFullYear();
    days += daysInMonth(prevMonthYear, prevMonthIndex);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((target.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));

  // Next birthday calculation (handles Feb 29)
  let nextYear = target.getUTCFullYear();
  const getBirthdayForYear = (yr) => {
    if (birth.getUTCMonth() === 1 && birth.getUTCDate() === 29 && !isLeapYear(yr)) {
      return new Date(Date.UTC(yr, 1, 28));
    }
    return new Date(Date.UTC(yr, birth.getUTCMonth(), birth.getUTCDate()));
  };

  let nextBirthday = getBirthdayForYear(nextYear);
  if (nextBirthday <= target) {
    nextYear += 1;
    nextBirthday = getBirthdayForYear(nextYear);
  }

  const daysUntilNextBirthday = Math.round(
    (nextBirthday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    years,
    months,
    days,
    totalDays,
    daysUntilNextBirthday,
    nextBirthdayDate: nextBirthday.toISOString().slice(0, 10),
    isBornOnLeapDay: birth.getUTCMonth() === 1 && birth.getUTCDate() === 29,
  };
}
