import pandas as pd
import numpy as np
import os
import random

def build_synthetic_medicine_dataset(num_samples: int = 10000, output_path: str = "donations/medicine_data.csv"):
    """
    Generate a synthetic dataset for Medicine Viability Modeling.
    Classes:
      0: Safe
      1: Marginal (use with caution or distribute fast)
      2: Unsafe (reject)
    """
    np.random.seed(42)
    random.seed(42)
    
    data = []
    
    drug_types = ['Antibiotic', 'Painkiller', 'Vaccine', 'Insulin', 'Vitamin', 'Syrup', 'Ointment']
    storage_conditions = ['room_temperature', 'refrigerated', 'frozen']
    
    for _ in range(num_samples):
        # Generate random features
        months_to_expiry = round(np.random.normal(loc=12, scale=10), 1)
        drug_type = random.choice(drug_types)
        storage_condition = random.choice(storage_conditions)
        is_damaged = random.choices([True, False], weights=[0.1, 0.9])[0]
        
        # Cold chain integrity is critical for vaccines/insulin
        needs_refrigeration = drug_type in ['Vaccine', 'Insulin']
        if needs_refrigeration:
            storage_condition = 'refrigerated'
            
        # Is refrigerated properly is sometimes false
        is_refrigerated_properly = random.choices([True, False], weights=[0.8, 0.2])[0]
        if storage_condition != 'refrigerated':
            is_refrigerated_properly = True # N/A basically
            
        # Determine label based on rules
        label = 0 # Safe
        
        # Rule 1: Expiry
        if months_to_expiry < 0:
            label = 2 # Unsafe (Expired)
        elif months_to_expiry < 3:
            label = 1 # Marginal (Expiring soon)
            
        # Rule 2: Damage
        if is_damaged:
            if label == 0:
                label = 1
            elif label == 1:
                label = 2
                
        # Rule 3: Cold Chain
        if needs_refrigeration and not is_refrigerated_properly:
            label = 2 # Unsafe (Cold chain broken)
            
        data.append({
            "months_to_expiry": months_to_expiry,
            "drug_type": drug_type,
            "storage_condition": storage_condition,
            "is_damaged": is_damaged,
            "is_refrigerated_properly": is_refrigerated_properly,
            "viability_label": label
        })
        
    df = pd.DataFrame(data)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Generated {num_samples} records at {output_path}")
    print(df['viability_label'].value_counts(normalize=True))

if __name__ == "__main__":
    build_synthetic_medicine_dataset()
