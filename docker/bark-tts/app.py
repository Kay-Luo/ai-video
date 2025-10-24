from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from bark import SAMPLE_RATE, generate_audio, preload_models
import scipy.io.wavfile as wavfile
import numpy as np
import os
from datetime import datetime

app = FastAPI()

# Preload models on startup
@app.on_event("startup")
async def startup_event():
    print("Loading Bark models...")
    preload_models()
    print("Bark models loaded successfully")

class TTSRequest(BaseModel):
    text: str
    voice: str = "v2/en_speaker_6"
    speed: float = 1.0

@app.post("/generate")
async def generate_tts(request: TTSRequest):
    try:
        # Generate audio
        audio_array = generate_audio(request.text, history_prompt=request.voice)

        # Save to file
        output_dir = "/app/outputs"
        os.makedirs(output_dir, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        output_path = f"{output_dir}/bark_{timestamp}.wav"

        wavfile.write(output_path, SAMPLE_RATE, audio_array)

        duration = len(audio_array) / SAMPLE_RATE

        return {
            "audio_url": output_path,
            "duration": duration,
            "format": "wav"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
