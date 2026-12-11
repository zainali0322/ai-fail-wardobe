import { useEffect, useState } from "react";

import { uploadGarment } from "../api.js";

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 8 * 1024 * 1024;

export default function Upload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectFile(event) {
    const nextFile = event.target.files?.[0] || null;
    setError("");
    setUploaded(false);
    onUploaded(null);

    if (nextFile && !ACCEPTED_TYPES.has(nextFile.type)) {
      setFile(null);
      setError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (nextFile && nextFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("The image must be 8 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFile(nextFile);
  }

  async function handleUpload() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const result = await uploadGarment(file);
      onUploaded(result);
      setUploaded(true);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="upload-control">
      <label className="field-label" htmlFor="garment-image">
        Garment photo <span className="optional-label">optional</span>
      </label>
      <input
        id="garment-image"
        className="file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={selectFile}
      />
      {previewUrl && (
        <div className="upload-preview">
          <img src={previewUrl} alt="Selected garment preview" />
          <div className="upload-preview-info">
            <span className="upload-filename">{file.name}</span>
            <button
              className="button button-small button-secondary"
              type="button"
              onClick={handleUpload}
              disabled={busy || uploaded}
            >
              {busy ? "Uploading…" : uploaded ? "Uploaded" : "Upload photo"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
