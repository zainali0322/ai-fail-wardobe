const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const API_ROOT = `${API_BASE_URL}/api`;

async function request(path, options = {}) {
  const response = await fetch(`${API_ROOT}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload !== null
        ? payload.detail || payload.message
        : payload;
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  return payload;
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function listWardrobeItems() {
  return request("/wardrobe/items");
}

export function addWardrobeItem(item) {
  return request("/wardrobe/items", jsonOptions("POST", item));
}

export function deleteWardrobeItem(itemId) {
  return request(`/wardrobe/items/${encodeURIComponent(itemId)}`, {
    method: "DELETE",
  });
}

export function generateOutfits(honestMode) {
  return request("/outfits/generate", jsonOptions("POST", { honest_mode: honestMode }));
}

export function uploadGarment(file) {
  const body = new FormData();
  body.append("file", file);
  return request("/upload/garment", { method: "POST", body });
}
