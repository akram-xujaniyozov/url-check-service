const REQUEST_TIMEOUT_MS = 8000;

/**
 * Performs an HTTP HEAD request against the given URL and returns the
 * resulting status code. Throws if the request fails or times out.
 */
export async function checkUrl(url: string): Promise<number> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      redirect: 'follow',
    });
    return response.status;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Returns a random delay in milliseconds between 0 and 10 seconds,
 * as required by the task spec (artificial delay before saving a result).
 */
export function randomDelayMs(): number {
  return Math.floor(Math.random() * 10_000);
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
