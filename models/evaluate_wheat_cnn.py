
import os
import numpy as np
import torch
import torch.nn as nn

from torch.utils.data import TensorDataset, DataLoader
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

from wheat_disease_cnn import WheatDiseaseCNN


# Configuration
DATA_PATH = "data/processed/Wheat_Disease/wheat_dataset.npz"
MODEL_PATH = "outputs/wheat_cnn/best_model.pth"
OUTPUT_DIR = "outputs/wheat_cnn"

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

os.makedirs(OUTPUT_DIR, exist_ok=True)


def evaluate():

    print("LOADING TEST DATASET")

    data = np.load(DATA_PATH)

    X_test = torch.from_numpy(
        data["X_test"]
    ).permute(0, 3, 1, 2).float()

    y_test = torch.from_numpy(data["y_test"]).long()

    classes = data["classes"].tolist()

    test_dataset = TensorDataset(X_test, y_test)

    test_loader = DataLoader(
        test_dataset,
        batch_size=16,
        shuffle=False
    )

    # Load trained model
    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )

    model = WheatDiseaseCNN(
        num_classes=len(classes)
    ).to(DEVICE)

    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    all_predictions = []
    all_labels = []

    print("EVALUATING MODEL ON TEST DATA")

    with torch.no_grad():

        for images, labels in test_loader:

            images = images.to(DEVICE)

            outputs = model(images)

            predictions = outputs.argmax(dim=1)

            all_predictions.extend(
                predictions.cpu().numpy()
            )

            all_labels.extend(labels.numpy())

    # Metrics
    accuracy = accuracy_score(
        all_labels,
        all_predictions
    )

    print("\nTEST ACCURACY:", round(accuracy * 100, 2), "%")

    print("\nCLASSIFICATION REPORT")

    report = classification_report(
        all_labels,
        all_predictions,
        labels=list(range(len(classes))),
        target_names=classes,
        zero_division=0
    )

    print(report)

    # Confusion matrix
    cm = confusion_matrix(
        all_labels,
        all_predictions,
        labels=list(range(len(classes)))
    )

    print("CONFUSION MATRIX")
    print(cm)

    # Save results
    np.save(
        os.path.join(OUTPUT_DIR, "confusion_matrix.npy"),
        cm
    )

    with open(
        os.path.join(OUTPUT_DIR, "classification_report.txt"),
        "w"
    ) as f:
        f.write(report)

    with open(
        os.path.join(OUTPUT_DIR, "evaluation_summary.txt"),
        "w"
    ) as f:
        f.write(f"Test Accuracy: {accuracy * 100:.2f}%\n")
        f.write(f"Best Validation Loss: {checkpoint['best_val_loss']:.4f}\n")
        f.write("\n" + report)
        f.write("\nConfusion Matrix:\n")
        f.write(str(cm))

    print("\nEVALUATION COMPLETED")
    print("Results saved in:", OUTPUT_DIR)


if __name__ == "__main__":
    evaluate()
