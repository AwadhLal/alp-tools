const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', '1', 'l', 'I']);

function getRandomInt(max) {
  const array = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let value;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % max;
}

export function generateSecurePassword({
  length = 16,
  uppercase = true,
  lowercase = true,
  numbers = true,
  symbols = true,
  excludeAmbiguous = false,
} = {}) {
  const len = Number(length);
  if (!Number.isInteger(len) || len < 4 || len > 128) {
    throw new Error('Password length must be between 4 and 128 characters.');
  }

  const filterSet = (chars) =>
    excludeAmbiguous ? [...chars].filter((c) => !AMBIGUOUS.has(c)).join('') : chars;

  const pools = [];
  if (uppercase) pools.push(filterSet(UPPER));
  if (lowercase) pools.push(filterSet(LOWER));
  if (numbers) pools.push(filterSet(NUMBERS));
  if (symbols) pools.push(filterSet(SYMBOLS));

  const activePools = pools.filter((p) => p.length > 0);
  if (activePools.length === 0) {
    throw new Error('Select at least one character type.');
  }

  const combined = activePools.join('');
  const chars = [];

  // Guarantee at least one character from each selected pool when length allows
  for (let i = 0; i < activePools.length && chars.length < len; i += 1) {
    const pool = activePools[i];
    chars.push(pool[getRandomInt(pool.length)]);
  }

  while (chars.length < len) {
    chars.push(combined[getRandomInt(combined.length)]);
  }

  // Fisher-Yates shuffle using Web Crypto
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = getRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}
