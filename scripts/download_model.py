from pathlib import Path
from urllib.request import urlretrieve


MODEL_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx"
PROJECT_ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = PROJECT_ROOT / "backend" / "models" / "u2netp.onnx"


def main() -> None:
    if MODEL_PATH.exists():
        print(f"Model already exists: {MODEL_PATH}")
        return

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = MODEL_PATH.with_suffix(".onnx.part")
    try:
        urlretrieve(MODEL_URL, temporary_path)
        if temporary_path.stat().st_size == 0:
            raise RuntimeError("Downloaded model is empty")
        temporary_path.replace(MODEL_PATH)
    finally:
        temporary_path.unlink(missing_ok=True)

    print(f"Downloaded model to: {MODEL_PATH}")


if __name__ == "__main__":
    main()
