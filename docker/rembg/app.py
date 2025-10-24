from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from rembg import remove
from PIL import Image
import os
from datetime import datetime

app = FastAPI()

class BackgroundRemovalRequest(BaseModel):
    image_url: str

@app.post("/remove")
async def remove_background(request: BackgroundRemovalRequest):
    try:
        # Load image
        input_image = Image.open(request.image_url)

        # Remove background
        output_image = remove(input_image)

        # Save output
        output_dir = "/app/outputs"
        os.makedirs(output_dir, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        output_path = f"{output_dir}/rembg_{timestamp}.png"

        output_image.save(output_path)

        return {
            "image_url": output_path
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
