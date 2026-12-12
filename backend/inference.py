
"""
TerraSpectra Week 4
Hybrid CNN-Transformer inference engine.

Loads the trained synthetic crop-stress model and
generates pixel-level predictions for hyperspectral cubes.
"""

from pathlib import Path
from typing import Dict, List

import numpy as np
import torch

from preprocessing.hybrid_model_v2 import TerraSpectraHybridV2


ROOT_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT_DIR / "outputs" / "synthetic_stress_hybrid_v2.pth"

CLASS_NAMES = {
    0: "Healthy",
    1: "Illustrative stressed crop",
}

EXPECTED_BANDS = 220
PATCH_SIZE = 5
DEFAULT_BATCH_SIZE = 64


class TerraSpectraInference:
    """Manage model loading and hyperspectral predictions."""

    def __init__(self, model_path: Path = MODEL_PATH):
        self.device = torch.device("cpu")
        self.model = TerraSpectraHybridV2()

        if not model_path.exists():
            raise FileNotFoundError(
                f"Model checkpoint not found: {model_path}"
            )

        state_dict = torch.load(
            model_path,
            map_location=self.device,
            weights_only=True,
        )

        self.model.load_state_dict(state_dict)
        self.model.to(self.device)
        self.model.eval()

    @staticmethod
    def validate_cube(cube: np.ndarray) -> np.ndarray:
        """Validate the H x W x 220 hyperspectral cube."""

        cube = np.asarray(cube, dtype=np.float32)

        if cube.ndim != 3:
            raise ValueError("Cube must have three dimensions: H x W x B.")

        if cube.shape[0] < 2 or cube.shape[1] < 2:
            raise ValueError("Cube height and width must be at least 2.")

        if cube.shape[2] != EXPECTED_BANDS:
            raise ValueError(
                f"Expected {EXPECTED_BANDS} spectral bands; "
                f"received {cube.shape[2]}."
            )

        if not np.isfinite(cube).all():
            raise ValueError("Cube contains NaN or infinite values.")

        return cube

    @staticmethod
    def extract_patches(cube: np.ndarray, indices: List[int]):
        """Extract 5 x 5 spatial patches for selected pixels."""

        height, width, _ = cube.shape

        padded = np.pad(
            cube,
            ((2, 2), (2, 2), (0, 0)),
            mode="reflect",
        )

        patches = []

        for index in indices:
            row, col = divmod(index, width)
            patch = padded[row:row + PATCH_SIZE,
                            col:col + PATCH_SIZE, :]

            patches.append(
                patch.transpose(2, 0, 1)
            )

        return np.stack(patches).astype(np.float32)

    def predict(self, cube: np.ndarray,
                batch_size: int = DEFAULT_BATCH_SIZE) -> Dict:
        """Predict healthy/stressed classes for every pixel."""

        cube = self.validate_cube(cube)

        if batch_size < 1:
            raise ValueError("Batch size must be positive.")

        height, width, _ = cube.shape
        total_pixels = height * width

        prediction_map = np.zeros(
            (height, width), dtype=np.uint8
        )
        confidence_map = np.zeros(
            (height, width), dtype=np.float32
        )

        with torch.inference_mode():
            for start in range(0, total_pixels, batch_size):
                end = min(start + batch_size, total_pixels)
                indices = list(range(start, end))

                patches = self.extract_patches(cube, indices)

                inputs = torch.from_numpy(patches).unsqueeze(1)
                inputs = inputs.to(self.device)

                logits = self.model(inputs)
                probabilities = torch.softmax(logits, dim=1)

                confidence, predictions = probabilities.max(dim=1)

                prediction_map.flat[start:end] = (
                    predictions.cpu().numpy()
                )
                confidence_map.flat[start:end] = (
                    confidence.cpu().numpy()
                )

        counts = {
            CLASS_NAMES[class_id]: int(
                np.count_nonzero(prediction_map == class_id)
            )
            for class_id in CLASS_NAMES
        }

        return {
            "height": height,
            "width": width,
            "total_pixels": total_pixels,
            "predictions": prediction_map.tolist(),
            "confidence": confidence_map.tolist(),
            "class_counts": counts,
            "model": "TerraSpectraHybridV2",
            "data_type": "synthetic demonstration",
        }
