import { Platform } from "react-native";

const configuredUrl = process.env.EXPO_PUBLIC_API_URL;
const defaultHost = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
const baseUrl = (configuredUrl || `http://${defaultHost}:8000`)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");
const API_URL = `${baseUrl}/api`;

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof result === "object" && result !== null
        ? result.detail || result.message
        : result;
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return result;
}

export function listItems() {
  return request("/wardrobe/items");
}

export function addItem(item) {
  return request("/wardrobe/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
}

export function generateOutfits(honestMode) {
  return request("/outfits/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ honest_mode: honestMode }),
  });
}

export function markWorn(itemIds) {
  return request("/wardrobe/mark-worn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ item_ids: itemIds }),
  });
}

export function uploadGarmentPhoto(uri, fileName = "garment.jpg", mimeType = "image/jpeg") {
  const formData = new FormData();
  formData.append("file", {
    uri,
    name: fileName,
    type: mimeType,
  });

  return request("/upload/garment", {
    method: "POST",
    body: formData,
  });
}
