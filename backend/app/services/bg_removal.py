import io
import os

import numpy as np
import onnxruntime as ort
from PIL import Image

from backend.app.core.config import settings

_session = None
_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


def _get_session() -> ort.InferenceSession:
    global _session
    if _session is None:
        if not os.path.exists(settings.MODEL_PATH):
            raise RuntimeError(f"Model missing: {settings.MODEL_PATH}")
        _session = ort.InferenceSession(
            settings.MODEL_PATH, providers=["CPUExecutionProvider"]
        )
    return _session


def remove_background(image_bytes: bytes) -> bytes:
    session = _get_session()
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    orig_size = img.size

    resized = img.resize((320, 320), Image.BILINEAR)
    arr = np.array(resized).astype(np.float32) / 255.0
    arr = (arr - _MEAN) / _STD
    arr = arr.transpose(2, 0, 1)[None, ...]

    pred = session.run(None, {session.get_inputs()[0].name: arr})[0][0][0]
    pred = (pred - pred.min()) / (pred.max() - pred.min() + 1e-8)
    mask = (pred * 255).astype(np.uint8)
    mask_img = Image.fromarray(mask, mode="L").resize(orig_size, Image.BILINEAR)

    result = img.convert("RGBA")
    result.putalpha(mask_img)
    out = io.BytesIO()
    result.save(out, format="PNG")
    return out.getvalue()
