
import os
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader

from wheat_disease_cnn import WheatDiseaseCNN


# Configuration
DATA_PATH = "data/processed/Wheat_Disease/wheat_dataset.npz"
MODEL_DIR = "outputs/wheat_cnn"
BATCH_SIZE = 16
EPOCHS = 20
LEARNING_RATE = 0.001
PATIENCE = 5

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

os.makedirs(MODEL_DIR, exist_ok=True)


def load_data():

    data = np.load(DATA_PATH)

    X_train = torch.from_numpy(data["X_train"]).permute(0, 3, 1, 2).float()
    X_val = torch.from_numpy(data["X_val"]).permute(0, 3, 1, 2).float()

    y_train = torch.from_numpy(data["y_train"]).long()
    y_val = torch.from_numpy(data["y_val"]).long()

    train_dataset = TensorDataset(X_train, y_train)
    val_dataset = TensorDataset(X_val, y_val)

    train_loader = DataLoader(
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True
    )

    val_loader = DataLoader(
        val_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False
    )

    return train_loader, val_loader, data["classes"]


def train_model():

    train_loader, val_loader, classes = load_data()

    model = WheatDiseaseCNN(num_classes=len(classes)).to(DEVICE)

    # Calculate class weights using training labels only
    labels = np.load(DATA_PATH)["y_train"]

    counts = np.bincount(labels, minlength=len(classes))
    weights = len(labels) / (len(classes) * counts)

    class_weights = torch.tensor(
        weights, dtype=torch.float32
    ).to(DEVICE)

    criterion = nn.CrossEntropyLoss(weight=class_weights)

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=LEARNING_RATE
    )

    best_val_loss = float("inf")
    patience_counter = 0

    history = []

    print("STARTING WHEAT DISEASE CNN TRAINING")
    print("Device:", DEVICE)
    print("Classes:", classes)
    print("Training samples:", len(train_loader.dataset))
    print("Validation samples:", len(val_loader.dataset))

    for epoch in range(EPOCHS):

        model.train()

        train_loss = 0
        train_correct = 0
        train_total = 0

        for images, labels_batch in train_loader:

            images = images.to(DEVICE)
            labels_batch = labels_batch.to(DEVICE)

            optimizer.zero_grad()

            outputs = model(images)

            loss = criterion(outputs, labels_batch)

            loss.backward()
            optimizer.step()

            train_loss += loss.item() * images.size(0)

            predictions = outputs.argmax(dim=1)

            train_correct += (
                predictions == labels_batch
            ).sum().item()

            train_total += labels_batch.size(0)

        train_loss /= train_total
        train_accuracy = train_correct / train_total

        # Validation
        model.eval()

        val_loss = 0
        val_correct = 0
        val_total = 0

        with torch.no_grad():

            for images, labels_batch in val_loader:

                images = images.to(DEVICE)
                labels_batch = labels_batch.to(DEVICE)

                outputs = model(images)

                loss = criterion(outputs, labels_batch)

                val_loss += loss.item() * images.size(0)

                predictions = outputs.argmax(dim=1)

                val_correct += (
                    predictions == labels_batch
                ).sum().item()

                val_total += labels_batch.size(0)

        val_loss /= val_total
        val_accuracy = val_correct / val_total

        history.append({
            "epoch": epoch + 1,
            "train_loss": train_loss,
            "train_accuracy": train_accuracy,
            "val_loss": val_loss,
            "val_accuracy": val_accuracy
        })

        print(
            f"Epoch [{epoch+1}/{EPOCHS}] "
            f"Train Loss: {train_loss:.4f} "
            f"Train Acc: {train_accuracy:.4f} "
            f"Val Loss: {val_loss:.4f} "
            f"Val Acc: {val_accuracy:.4f}"
        )

        # Save best model
        if val_loss < best_val_loss:

            best_val_loss = val_loss
            patience_counter = 0

            torch.save(
                {
                    "model_state_dict": model.state_dict(),
                    "classes": classes.tolist(),
                    "best_val_loss": best_val_loss
                },
                os.path.join(MODEL_DIR, "best_model.pth")
            )

            print("Best model checkpoint saved.")

        else:

            patience_counter += 1

        if patience_counter >= PATIENCE:

            print("Early stopping triggered.")
            break

    np.save(
        os.path.join(MODEL_DIR, "training_history.npy"),
        np.array(history, dtype=object)
    )

    print("\nTRAINING COMPLETED")
    print("Best validation loss:", best_val_loss)
    print("Model saved in:", MODEL_DIR)


if __name__ == "__main__":
    train_model()
