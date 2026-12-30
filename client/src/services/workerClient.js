const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Sends a FormData request to the isolated processing API and surfaces a
 * cold-start notice if the free-tier server/worker takes > 4 seconds to respond.
 */
export async function postWorkerForm(endpoint, formData, { signal, onSlowStart } = {}) {
  let slowTimer = null;
  if (onSlowStart) {
    slowTimer = window.setTimeout(() => {
      onSlowStart();
    }, 4000);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
      signal,
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const fallback =
        res.status === 503 || res.status === 502 || res.status === 504
          ? 'Processing service is waking up or temporarily unavailable. Please retry in a few seconds.'
          : `Processing failed (${res.status})`;
      throw new Error(errJson?.message || fallback);
    }

    const blob = await res.blob();
    return { blob, headers: res.headers };
  } finally {
    if (slowTimer) window.clearTimeout(slowTimer);
  }
}
