# TerraSpectra – Week 3 Progress

## 1. Vision Transformer Integration

- Inspected existing 3D-CNN, ViT and hybrid architectures.
- Identified the single-token limitation in the original hybrid model.
- Developed an improved 3D-CNN and Transformer architecture.
- Preserved 110 spectral tokens for multi-head self-attention.
- Implemented four attention heads and two Transformer encoder layers.

## 2. Hybrid Model Training

- Used synthetic hyperspectral data with 220 spectral bands.
- Created 5x5 spatial-spectral patches.
- Used spatially separated training and testing regions.
- Training samples: 2,432.
- Testing samples: 1,024.
- Trained Hybrid V2 for 15 epochs.

## 3. Model Evaluation

| Metric | 3D-CNN | Hybrid V2 |
|---|---:|---:|
| Accuracy | 99.90% | 100% |
| Precision | 100% | 100% |
| Recall | 96.15% | 100% |
| F1-score | 98.04% | 100% |

Results apply to synthetic demonstration data only.
The test set contains 26 stress-labelled pixels.

## 4. Analytics Dashboard

- Added a separate Analytics Panel.
- Added model performance comparisons.
- Added detailed accuracy, precision, recall and F1-score metrics.
- Added synthetic healthy and stress-labelled pixel distribution.
- Documented limitations on real-world disease detection and acreage.

## 5. Files Generated

- preprocessing/hybrid_model_v2.py
- preprocessing/train_hybrid_v2.py
- outputs/synthetic_stress_hybrid_v2.pth
- outputs/week3_model_comparison.csv
- dashboard/src/AnalyticsPanel.jsx

## 6. Validation

- Hybrid V2 forward-pass test successful.
- Hybrid V2 training completed.
- Dashboard production build successful.

## 7. Limitations and Future Work

- Current classification uses synthetic demonstration labels.
- Real-world disease forecasting requires independently labelled field data.
- Actual farm acreage requires georeferenced imagery.
- Further validation on independent scenes is required.
