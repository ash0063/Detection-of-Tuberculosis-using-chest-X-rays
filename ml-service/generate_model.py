import tensorflow as tf
from tensorflow.keras.applications.densenet import DenseNet121
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model
import os

def create_demo_model():
    print("Building DenseNet121 demo model...")
    
    # Use ImageNet weights for demo, but we'll save just the structure + random weights
    base_model = DenseNet121(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
    
    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(1024, activation='relu')(x)
    predictions = Dense(1, activation='sigmoid')(x)
    
    model = Model(inputs=base_model.input, outputs=predictions)
    
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    
    model_path = 'tb_model.h5'
    model.save(model_path)
    print(f"Demo model saved as {model_path}")
    print("Pre-requisite: Ensure tensorflow is installed (pip install tensorflow)")

if __name__ == "__main__":
    try:
        create_demo_model()
    except Exception as e:
        print(f"Error: {e}")
        print("Note: TensorFlow might not be compatible with your current Python version.")
