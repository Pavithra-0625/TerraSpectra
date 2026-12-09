
import os
import h5py
import numpy as np
import torch
import torch.nn as nn

from torch.utils.data import TensorDataset, DataLoader
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, confusion_matrix, classification_report
)

from hybrid_model_v2 import TerraSpectraHybridV2

np.random.seed(42)
torch.manual_seed(42)

# Load synthetic hyperspectral data
with h5py.File('data/mock/crop_hyperspectral.h5', 'r') as f:
    cube = f['hyperspectral_cube'][:]
    mask = f['stress_mask'][:]

print('Cube shape:', cube.shape)
print('Mask shape:', mask.shape)

y = mask.reshape(-1).astype(np.int64)

# Spatially separated split (same as baseline)
train_rows = np.arange(2, 40)
test_rows = np.arange(46, 62)

train_idx = np.concatenate([
    np.arange(r * cube.shape[1], (r + 1) * cube.shape[1])
    for r in train_rows
])

test_idx = np.concatenate([
    np.arange(r * cube.shape[1], (r + 1) * cube.shape[1])
    for r in test_rows
])

# Prepare patches
padded = np.pad(
    cube,
    ((2, 2), (2, 2), (0, 0)),
    mode='reflect'
)

def get_patch(index):
    row, col = divmod(index, cube.shape[1])
    patch = padded[row:row+5, col:col+5, :]
    return patch.transpose(2, 0, 1)

X_train = np.stack([get_patch(i) for i in train_idx])
X_test = np.stack([get_patch(i) for i in test_idx])

X_train = torch.tensor(
    X_train[:, None], dtype=torch.float32
)
X_test = torch.tensor(
    X_test[:, None], dtype=torch.float32
)

y_train = torch.tensor(y[train_idx], dtype=torch.long)
y_test = torch.tensor(y[test_idx], dtype=torch.long)

print('Training samples:', len(y_train))
print('Testing samples:', len(y_test))
print('Training classes:', np.bincount(y_train.numpy(), minlength=2))
print('Testing classes:', np.bincount(y_test.numpy(), minlength=2))

train_loader = DataLoader(
    TensorDataset(X_train, y_train),
    batch_size=16,
    shuffle=True
)

# Model
model = TerraSpectraHybridV2()

counts = np.bincount(y_train.numpy(), minlength=2)
weights = len(y_train) / (2.0 * counts)

criterion = nn.CrossEntropyLoss(
    weight=torch.tensor(weights, dtype=torch.float32)
)

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=0.001
)

# Training
epochs = 15

for epoch in range(epochs):
    model.train()
    total_loss = 0

    for xb, yb in train_loader:
        optimizer.zero_grad()
        outputs = model(xb)
        loss = criterion(outputs, yb)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()

    print(
        f'Epoch {epoch+1}/{epochs}, '
        f'Loss: {total_loss / len(train_loader):.4f}'
    )

# Evaluation
model.eval()

with torch.no_grad():
    outputs = model(X_test)
    predictions = outputs.argmax(dim=1).numpy()

actual = y_test.numpy()

accuracy = accuracy_score(actual, predictions)
precision = precision_score(actual, predictions, zero_division=0)
recall = recall_score(actual, predictions, zero_division=0)
f1 = f1_score(actual, predictions, zero_division=0)
cm = confusion_matrix(actual, predictions, labels=[0, 1])

print('\nHYBRID V2 CLASSIFICATION RESULTS')
print('Accuracy:', round(accuracy, 4))
print('Precision:', round(precision, 4))
print('Recall:', round(recall, 4))
print('F1-score:', round(f1, 4))
print('Confusion matrix:')
print(cm)
print(classification_report(actual, predictions, zero_division=0))

# Save separately from the original model
os.makedirs('outputs', exist_ok=True)

torch.save(
    model.state_dict(),
    'outputs/synthetic_stress_hybrid_v2.pth'
)

print('Model saved: outputs/synthetic_stress_hybrid_v2.pth')
print('NOTE: Results apply only to synthetic demonstration data.')
