
"""Test TerraSpectra Hybrid V2 inference."""

import h5py
from pathlib import Path

from backend.inference import TerraSpectraInference

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data/mock/crop_hyperspectral.h5"


def main():
    print("TERRASPECTRA INFERENCE TEST")
    print("-" * 40)

    with h5py.File(DATA_PATH, "r") as file:
        cube = file["hyperspectral_cube"][:]

    print("Input cube shape:", cube.shape)

    engine = TerraSpectraInference()
    print("Model loaded successfully.")

    result = engine.predict(cube, batch_size=64)

    print("Prediction map:", result["height"], "x", result["width"])
    print("Total pixels:", result["total_pixels"])
    print("Class counts:", result["class_counts"])
    print("Model:", result["model"])
    print("Data type:", result["data_type"])

    assert result["total_pixels"] == cube.shape[0] * cube.shape[1]
    assert len(result["predictions"]) == cube.shape[0]
    assert len(result["confidence"]) == cube.shape[0]

    print("\nINFERENCE TEST PASSED")


if __name__ == "__main__":
    main()
