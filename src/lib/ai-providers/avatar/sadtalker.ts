import axios from 'axios'
import { IAvatarProvider, AvatarGenerationRequest, AvatarGenerationResponse } from '@/types/ai-providers'

export class SadTalkerProvider implements IAvatarProvider {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.SADTALKER_API_URL || 'http://localhost:8002'
  }

  async generate(request: AvatarGenerationRequest): Promise<AvatarGenerationResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/generate`, {
        image_url: request.imageUrl,
        audio_url: request.audioUrl,
        expression: request.expression || 'neutral',
        pose_style: 0,
        size: 256,
      })

      return {
        videoUrl: response.data.video_url,
        duration: response.data.duration || 0,
      }
    } catch (error) {
      console.error('SadTalker error:', error)
      throw new Error(`SadTalker avatar generation failed: ${error}`)
    }
  }
}
