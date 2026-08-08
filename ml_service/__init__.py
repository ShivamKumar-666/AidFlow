# Alias the food feature builder to support legacy pickles
import sys
import ml_service.food.feature_builder
sys.modules['ml_service.feature_builder'] = ml_service.food.feature_builder
