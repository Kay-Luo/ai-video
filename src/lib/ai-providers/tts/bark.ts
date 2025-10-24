import axios from 'axios'
import { ITTSProvider, TTSRequest, TTSResponse } from '@/types/ai-providers'

export class BarkTTSProvider implements ITTSProvider {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.BARK_API_URL || 'http://localhost:8000'
  }

  async generate(request: TTSRequest): Promise<TTSResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/generate`, {
        text: request.text,
        voice: request.voice || 'v2/en_speaker_6',
        speed: request.speed || 1.0,
      }, {
        responseType: 'json',
      })

      return {
        audioUrl: response.data.audio_url,
        duration: response.data.duration,
        format: response.data.format || 'wav',
      }
    } catch (error) {
      console.error('Bark TTS error:', error)
      throw new Error(`Bark TTS generation failed: ${error}`)
    }
  }
}
