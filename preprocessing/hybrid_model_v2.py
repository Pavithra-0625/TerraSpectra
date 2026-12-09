
"""
TerraSpectra Week 3
Improved 3D-CNN + Spectral Transformer
Input: (batch, 1, 220, 5, 5)
"""

import torch
import torch.nn as nn


class TerraSpectraHybridV2(nn.Module):

    def __init__(self):
        super().__init__()

        # Extract spatial and spectral features.
        self.cnn = nn.Sequential(
            nn.Conv3d(1, 8, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool3d(kernel_size=(2, 1, 1)),

            nn.Conv3d(8, 16, kernel_size=3, padding=1),
            nn.ReLU()
        )

        # Convert CNN feature channels into spectral tokens.
        self.token_projection = nn.Linear(16, 64)

        # Spectral self-attention.
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=64,
            nhead=4,
            dim_feedforward=128,
            batch_first=True
        )

        self.transformer = nn.TransformerEncoder(
            encoder_layer,
            num_layers=2
        )

        self.classifier = nn.Linear(64, 2)

    def forward(self, x):

        # CNN feature extraction.
        x = self.cnn(x)

        # Average spatial dimensions, retaining spectral positions.
        x = x.mean(dim=(-1, -2))

        # Shape: batch, spectral tokens, feature channels.
        x = x.transpose(1, 2)

        # Embedding.
        x = self.token_projection(x)

        # Transformer self-attention.
        x = self.transformer(x)

        # Aggregate spectral features.
        x = x.mean(dim=1)

        return self.classifier(x)


if __name__ == "__main__":

    model = TerraSpectraHybridV2()
    sample = torch.randn(4, 1, 220, 5, 5)

    output = model(sample)

    print("===== TERRASPECTRA HYBRID V2 =====")
    print("Input shape:", tuple(sample.shape))
    print("Output shape:", tuple(output.shape))
    print("Spectral tokens:", 110)
    print(
        "Parameters:",
        sum(p.numel() for p in model.parameters())
    )
    print("Model test: SUCCESS")
