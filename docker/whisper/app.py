from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import whisper
import os

app = FastAPI()

# Load Whisper model on startup
model = None

@app.on_event("startup")
async def startup_event():
    global model
    print("Loading Whisper model...")
    model = whisper.load_model("base")
    print("Whisper model loaded successfully")

class STTRequest(BaseModel):
    audio_url: str
    language: str = "en"

@app.post("/transcribe")
async def transcribe_audio(request: STTRequest):
    try:
        if not model:
            raise HTTPException(status_code=503, detail="Model not loaded")

        # Transcribe audio
        result = model.transcribe(request.audio_url, language=request.language)

        return {
            "text": result["text"],
            "language": result.get("language", request.language),
            "duration": 0  # Would need audio file info
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": model is not None}
