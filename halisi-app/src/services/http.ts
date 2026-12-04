const API_BASE_URL = "https://api.halisi.ai/v1";
// Expo intègre EXPO_PUBLIC_* au bundle : réserver cette connexion directe aux essais.
const apiKey = process.env.EXPO_PUBLIC_HALISI_API_KEY?.trim();

export async function postToHalisi<T>(path: string, body: object): Promise<T> {
  if (!apiKey) {
    throw new Error("La clé API est abscente");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Ocp-Apim-Subscription-Key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const responseText = await response.text();
  let payload: unknown = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      if (response.ok)
        throw new Error("Le service Halisi a renvoyé une réponse illisible.");
    }
  }
  const data = isRecord(payload) ? payload : {};
  if (!response.ok) {
    const error = new Error(
      typeof data.message === "string"
        ? data.message
        : "Impossible de joindre le service Halisi.",
    ) as Error & { status?: number; code?: string; requestId?: string };
    error.status = response.status;
    error.code = typeof data.error === "string" ? data.error : undefined;
    const requestId = response.headers.get("X-Request-ID") || data.request_id;
    error.requestId = typeof requestId === "string" ? requestId : undefined;
    throw error;
  }
  if (!isRecord(payload)) {
    throw new Error("Le service Halisi a renvoyé une réponse inattendue.");
  }
  return payload as T;
}

export function isHalisiApiConfigured() {
  return Boolean(apiKey);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
