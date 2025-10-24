import axios from 'axios'
import { IImageProvider, ImageGenerationRequest, ImageGenerationResponse } from '@/types/ai-providers'

export class StableDiffusionProvider implements IImageProvider {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.STABLE_DIFFUSION_URL || 'http://localhost:7860'
  }

  async generate(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/sdapi/v1/txt2img`, {
        prompt: request.prompt,
        negative_prompt: request.negativePrompt || 'low quality, blurry, distorted',
        width: request.width || 1024,
        height: request.height || 1024,
        steps: request.steps || 30,
        cfg_scale: request.guidanceScale || 7.5,
        seed: request.seed || -1,
        sampler_name: 'DPM++ 2M Karras',
      })

      // In production, save base64 image and return URL
      const imageUrl = `/temp/image-${Date.now()}.png`

      return {
        imageUrl,
        width: request.width || 1024,
        height: request.height || 1024,
        seed: response.data.info?.seed,
      }
    } catch (error) {
      console.error('Stable Diffusion error:', error)
      throw new Error(`Stable Diffusion generation failed: ${error}`)
    }
  }
}
