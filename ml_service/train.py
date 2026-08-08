import argparse
import sys

def main():
    parser = argparse.ArgumentParser(description="Train ML models for AidFlow.")
    parser.add_argument('--model', type=str, choices=['food', 'medicine', 'all'], default='all',
                        help='Which model to train')
    args = parser.parse_args()

    if args.model in ['food', 'all']:
        print("=== Training Food Freshness Model ===")
        from ml_service.food import trainer as food_trainer
        food_trainer.train_model()
        print("=== Food Model Training Complete ===\n")

    if args.model in ['medicine', 'all']:
        print("=== Training Medicine Viability Model ===")
        from ml_service.medicine import trainer as medicine_trainer
        medicine_trainer.train_model()
        print("=== Medicine Model Training Complete ===")

if __name__ == "__main__":
    main()
