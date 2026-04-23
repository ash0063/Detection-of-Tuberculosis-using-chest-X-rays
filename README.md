# TB Detection AI System

A production-quality full-stack application for Tuberculosis (TB) detection from chest X-ray images, featuring ML inference, cloud storage, and an AI chat assistant.

## 🚀 Features
- **Secure Authentication**: JWT-based login/registration with bcrypt password hashing.
- **AI Detection**: DenseNet121-based CNN for TB vs Normal classification.
- **Cloud Integration**: Image storage on Cloudinary.
- **AI Assistant**: Grok-powered chat for general TB health inquiries.
- **Dashboard**: Track history and health statistics.

## 🛠️ Project Structure
- `/frontend`: React (Vite) application with premium glassmorphic UI.
- `/backend`: Node.js & Express API with MongoDB integration.
- `/ml-service`: Python FastAPI service for ML inference.

## ⚙️ Setup Instructions

### 1. Backend Setup
1. Navigate to `/backend`.
2. Install dependencies: `npm install`.
3. Create a `.env` file based on `.env.example` and fill in your credentials:
   - `MONGODB_URI`: Your MongoDB connection string.
   - `JWT_SECRET`: A secure key for tokens.
   - `CLOUDINARY_*`: Your Cloudinary API credentials.
   - `GROK_API_KEY`: Your xAI/Grok API key.
4. Start the server: `node index.js`.

### 2. ML Service Setup
1. Navigate to `/ml-service`.
2. Install dependencies: `pip install fastapi uvicorn requests numpy pillow`.
   - *Note: If TensorFlow is compatible with your Python version, run: `pip install tensorflow`.*
3. Start the service: `python main.py`.

### 3. Frontend Setup
1. Navigate to `/frontend`.
2. Install dependencies: `npm install`.
3. Start the dev server: `npm run dev`.

## ⚠️ Safety Disclaimer
This application is for educational and demonstrative purposes only. It is an **AI-assisted tool and not a medical diagnosis**. Always consult a qualified healthcare professional for medical advice.

## 🔑 Environment Variables
| Variable | Description |
|----------|-------------|
| `PORT` | Backend port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary name |
| `ML_SERVICE_URL` | URL of the Python service (default: http://localhost:8000) |
| `GROK_API_KEY` | xAI API Key |

---
Built with ❤️ by Antigravity.
