import axios from 'axios'
import { IVideoProvider, VideoGenerationRequest, VideoGenerationResponse } from '@/types/ai-providers'

export class StableVideoDiffusionProvider implements IVideoProvider {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.STABLE_VIDEO_DIFFUSION_URL || 'http://localhost:7861'
  }

  async generate(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        image_url: request.imageUrl,
        prompt: request.prompt || '',
        duration: request.duration || 3,
        fps: request.fps || 24,
        motion_bucket_id: request.motionBucketId || 127,
      })

      return {
        videoUrl: response.data.video_url,
        duration: request.duration || 3,
        fps: request.fps || 24,
      }
    } catch (error) {
      console.error('Stable Video Diffusion error:', error)
      throw new Error(`Stable Video Diffusion generation failed: ${error}`)
    }
  }
}
