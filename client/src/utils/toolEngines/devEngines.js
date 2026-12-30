export function encodeBase64Utf8(text) {
  const bytes = new TextEncoder().encode(String(text));
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(base64) {
  const cleaned = String(base64).trim();
  if (!cleaned) throw new Error('Enter Base64 text to decode.');
  try {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Invalid Base64 or non-UTF-8 sequence.');
  }
}

function decodeBase64UrlSegment(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function decodeJwt(token) {
  const parts = String(token || '').trim().split('.');
  if (parts.length !== 3) {
    throw new Error('JWT must have 3 dot-separated segments (header.payload.signature).');
  }
  try {
    const header = decodeBase64UrlSegment(parts[0]);
    const payload = decodeBase64UrlSegment(parts[1]);
    const expDate = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : null;
    const isExpired = expDate ? expDate.getTime() < Date.now() : null;
    return {
      header,
      payload,
      signature: parts[2],
      expiresAt: expDate ? expDate.toISOString() : null,
      isExpired,
    };
  } catch {
    throw new Error('Failed to decode JWT header or payload.');
  }
}

export function evaluateRegex(pattern, flags, text) {
  if (!pattern) throw new Error('Enter a regex pattern.');
  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (err) {
    throw new Error(err.message);
  }

  const matches = [];
  const MAX_MATCHES = 500;
  if (regex.global) {
    let m;
    while ((m = regex.exec(text)) !== null && matches.length < MAX_MATCHES) {
      matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
      if (m[0] === '') regex.lastIndex += 1;
    }
  } else {
    const m = regex.exec(text);
    if (m) matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
  }
  return matches;
}

export function hexToRgb(hex) {
  const cleaned = String(hex).replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) throw new Error('Enter a valid 6-digit HEX color.');
  const num = parseInt(cleaned, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function calculateContrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
