import pandas as pd
from sklearn.preprocessing import LabelEncoder
import numpy as np
from typing import Dict, Any

class MedicineFeatureBuilder:
    def __init__(self):
        self.encoders = {}
        
    def fit(self, df: pd.DataFrame):
        """Fit encoders on categorical columns"""
        categorical_cols = ['drug_type', 'storage_condition']
        
        for col in categorical_cols:
            le = LabelEncoder()
            # Convert to string and handle nans just in case
            df[col] = df[col].astype(str)
            le.fit(df[col])
            # add 'Unknown' to classes to handle unseen categories
            le_classes = le.classes_.tolist()
            le_classes.append('Unknown')
            le.classes_ = np.array(le_classes)
            self.encoders[col] = le
            
    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        """Transform dataframe features"""
        df_out = df.copy()
        
        # Categorical
        for col, le in self.encoders.items():
            if col in df_out.columns:
                df_out[col] = df_out[col].astype(str)
                # Map unseen to 'Unknown'
                df_out[col] = df_out[col].apply(lambda x: x if x in le.classes_ else 'Unknown')
                df_out[col] = le.transform(df_out[col])
                
        # Boolean to int
        if 'is_damaged' in df_out.columns:
            df_out['is_damaged'] = df_out['is_damaged'].astype(int)
        if 'is_refrigerated_properly' in df_out.columns:
            df_out['is_refrigerated_properly'] = df_out['is_refrigerated_properly'].astype(int)
            
        # Float
        if 'months_to_expiry' in df_out.columns:
            df_out['months_to_expiry'] = df_out['months_to_expiry'].astype(float)
            
        # Select features exactly
        expected_features = [
            'months_to_expiry',
            'drug_type',
            'storage_condition',
            'is_damaged',
            'is_refrigerated_properly'
        ]
        
        for f in expected_features:
            if f not in df_out.columns:
                df_out[f] = 0
                
        return df_out[expected_features]
        
    def build_features(self, raw_data: Dict[str, Any]) -> pd.DataFrame:
        """Build features from single dict for inference"""
        df = pd.DataFrame([raw_data])
        return self.transform(df)
