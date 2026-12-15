
import h5py
from io import BytesIO
from pathlib import Path

from fastapi.testclient import TestClient

from backend.main import app

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_FILE = ROOT / "data/mock/crop_hyperspectral.h5"


def test_root_endpoint():
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        assert response.json()["status"] == "running"


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"
        assert response.json()["model_loaded"] is True


def test_prediction_with_sample_hdf5():
    with TestClient(app) as client:
        with SAMPLE_FILE.open("rb") as sample:
            response = client.post(
                "/predict",
                files={
                    "file": (
                        "crop_hyperspectral.h5",
                        sample,
                        "application/x-hdf5",
                    )
                },
            )

        assert response.status_code == 200
        result = response.json()["results"]
        assert result["total_pixels"] == 4096
        assert sum(result["class_counts"].values()) == 4096


def test_prediction_rejects_wrong_file_type():
    with TestClient(app) as client:
        response = client.post(
            "/predict",
            files={"file": ("invalid.txt", b"invalid", "text/plain")},
        )

        assert response.status_code == 400


def test_prediction_rejects_missing_dataset():
    buffer = BytesIO()

    with h5py.File(buffer, "w") as hdf:
        hdf.create_dataset("other_data", data=[1, 2, 3])

    with TestClient(app) as client:
        response = client.post(
            "/predict",
            files={
                "file": (
                    "missing_cube.h5",
                    buffer.getvalue(),
                    "application/x-hdf5",
                )
            },
        )

        assert response.status_code == 422
