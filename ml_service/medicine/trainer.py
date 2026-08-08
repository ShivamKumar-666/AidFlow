import pandas as pd
import xgboost as xgb
import joblib
import os
import json
import logging
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score, classification_report
from .feature_builder import MedicineFeatureBuilder
from .dataset_builder import build_synthetic_medicine_dataset

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
DATA_FILE = os.path.join(BASE_DIR, "../../donations/medicine_data.csv")

def train_model():
    """Build dataset, train model, save artifacts."""
    logger.info("Building synthetic dataset...")
    build_synthetic_medicine_dataset(num_samples=10000, output_path=DATA_FILE)
    
    logger.info("Loading dataset...")
    df = pd.read_csv(DATA_FILE)
    
    X = df.drop(columns=['viability_label'])
    y = df['viability_label']
    
    # 3 classes: 0, 1, 2
    
    logger.info("Building features...")
    builder = MedicineFeatureBuilder()
    builder.fit(X)
    X_transformed = builder.transform(X)
    
    X_train, X_test, y_train, y_test = train_test_split(X_transformed, y, test_size=0.2, random_state=42)
    
    logger.info("Training XGBoost Medicine Viability Model...")
    model = xgb.XGBClassifier(
        objective='multi:softprob',
        num_class=3,
        max_depth=4,
        learning_rate=0.1,
        n_estimators=100,
        random_state=42
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    logger.info("Evaluating model...")
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)
    
    acc = accuracy_score(y_test, y_pred)
    # roc_auc for multiclass requires ovr
    auc = roc_auc_score(y_test, y_prob, multi_class='ovr')
    
    logger.info(f"Accuracy: {acc:.4f}, ROC-AUC: {auc:.4f}")
    
    # Save artifacts
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    model_path = os.path.join(MODEL_DIR, "viability_xgb_v1.json")
    encoder_path = os.path.join(MODEL_DIR, "feature_builder_v1.pkl")
    metrics_path = os.path.join(MODEL_DIR, "metrics_v1.json")
    
    model.save_model(model_path)
    joblib.dump(builder, encoder_path)
    
    class_dist = y.value_counts(normalize=True).to_dict()
    
    with open(metrics_path, "w") as f:
        json.dump({
            "accuracy": acc,
            "roc_auc": auc,
            "class_distribution": class_dist
        }, f, indent=4)
        
    logger.info("Model and FeatureBuilder saved successfully.")

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    train_model()
