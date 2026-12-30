export function formatJson(input, { mode = 'pretty', indent = 2 } = {}) {
  if (!input || !input.trim()) {
    throw new Error('Please enter JSON input to process.');
  }

  try {
    const parsed = JSON.parse(input);
    if (mode === 'minify') {
      return { valid: true, output: JSON.stringify(parsed) };
    }
    const space = indent === 'tab' ? '\t' : Number(indent) || 2;
    return { valid: true, output: JSON.stringify(parsed, null, space) };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    const posMatch = message.match(/position\s+(\d+)/i);
    let line = null;
    let column = null;

    if (posMatch) {
      const pos = Number(posMatch[1]);
      const upToError = input.slice(0, pos);
      const lines = upToError.split('\n');
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }

    return {
      valid: false,
      error: message,
      line,
      column,
    };
  }
}
