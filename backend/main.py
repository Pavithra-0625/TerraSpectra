
"""
TerraSpectra Week 4
FastAPI backend for hyperspectral crop-stress analysis.
"""

from pathlib import Path
from datetime import datetime, timezone
from io import BytesIO

import h5py
import numpy as np

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.inference import TerraSpectraInference


APP_NAME = "TerraSpectra Hyperspectral Analysis API"
APP_VERSION = "1.0.0"

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://stunning-chainsaw-7vp76g7544q6fx756-5173.app.github.dev",
]

app = FastAPI(
    title=APP_NAME,
    description=(
        "API for pixel-level synthetic crop-stress "
        "classification using a 3D-CNN and Transformer."
    ),
    version=APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.app\.github\.dev",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

inference_engine = None


@app.on_event("startup")
def load_model():
    """Load the trained model when the API starts."""

    global inference_engine

    try:
        inference_engine = TerraSpectraInference()
        print("TerraSpectra Hybrid V2 loaded successfully.")
    except Exception as error:
        print(f"Model loading failed: {error}")
        inference_engine = None


@app.get("/")
def root():
    """Return API information."""

    return {
        "application": APP_NAME,
        "version": APP_VERSION,
        "status": "running",
        "documentation": "/docs",
    }


@app.get("/health")
def health():
    """Check API and model availability."""

    return {
        "status": "healthy" if inference_engine else "degraded",
        "model_loaded": inference_engine is not None,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Accept an HDF5 file containing hyperspectral_cube.

    Returns pixel-level class predictions and confidence.
    """

    if inference_engine is None:
        raise HTTPException(
            status_code=503,
            detail="Inference model is not available.",
        )

    if not file.filename or Path(file.filename).suffix.lower() not in {
        ".h5", ".hdf5"
    }:
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid .h5 or .hdf5 file.",
        )

    try:
        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty.",
            )

        with h5py.File(BytesIO(content), "r") as hdf:
            if "hyperspectral_cube" not in hdf:
                raise HTTPException(
                    status_code=422,
                    detail="Missing hyperspectral_cube dataset.",
                )

            cube = hdf["hyperspectral_cube"][:]

        result = inference_engine.predict(cube)

        return {
            "status": "success",
            "filename": file.filename,
            "results": result,
        }

    except HTTPException:
        raise

    except (OSError, ValueError) as error:
        raise HTTPException(
            status_code=422,
            detail=f"Unable to process hyperspectral data: {error}",
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Prediction failed.",
        ) from error

    finally:
        await file.close()
