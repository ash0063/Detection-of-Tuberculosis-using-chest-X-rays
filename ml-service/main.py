import os
import torch
import torch.nn as nn
import torchvision.models as models
import torchvision.transforms as transforms
import requests
from PIL import Image
from io import BytesIO
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="TB Detection ML Service (PyTorch)")

MODEL_PATH = "tb_model.pth"
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def get_model():
    # Load DenseNet121
    model = models.densenet121(weights=None)
    # Modify the final layer for binary classification
    num_ftrs = model.classifier.in_features
    model.classifier = nn.Sequential(
        nn.Linear(num_ftrs, 1),
        nn.Sigmoid()
    )
    return model

# Global model instance
model = get_model()
model.to(device)

def load_weights():
    if os.path.exists(MODEL_PATH):
        try:
            model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
            model.eval()
            print(f"Loaded trained weights from {MODEL_PATH}")
        except Exception as e:
            print(f"Error loading weights: {e}")
            print("Running with uninitialized weights.")
    else:
        print("No weights found. Please run training script first.")
        model.eval()

# Image Preprocessing for DenseNet121
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

@app.on_event("startup")
async def startup_event():
    load_weights()

class PredictionRequest(BaseModel):
    image_url: str

@app.get("/")
def read_root():
    return {
        "status": "ML Service (PyTorch) is healthy",
        "device": str(device),
        "model_loaded": os.path.exists(MODEL_PATH)
    }

@app.post("/predict")
async def predict(request: PredictionRequest):
    try:
        # Download image from URL
        response = requests.get(request.image_url, timeout=10)
        img = Image.open(BytesIO(response.content)).convert('RGB')
        
        # Preprocess
        input_tensor = transform(img).unsqueeze(0).to(device)
        
        # Inference
        with torch.no_grad():
            output = model(input_tensor)
            score = output.item()
            
        # Binary classification (0.5 threshold)
        result = "TB Detected" if score > 0.5 else "Normal"
        confidence = score if score > 0.5 else (1 - score)
        
        return {
            "result": result,
            "confidence": round(confidence * 100, 2),
            "raw_score": round(score, 4)
        }

    except Exception as e:
        print(f"Prediction Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
