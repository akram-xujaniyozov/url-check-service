import { REQUEST_TIMEOUT_MS } from "../constants";

export async function checkUrl(url: string): Promise<number> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
    });
    return response.status;
  } finally {
    clearTimeout(timeout);
  }
}
