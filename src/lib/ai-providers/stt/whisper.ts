import axios from 'axios'
import { ISTTProvider, STTRequest, STTResponse } from '@/types/ai-providers'

export class WhisperSTTProvider implements ISTTProvider {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.WHISPER_API_URL || 'http://localhost:8001'
  }

  async transcribe(request: STTRequest): Promise<STTResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/transcribe`, {
        audio_url: request.audioUrl,
        language: request.language || 'en',
      })

      return {
        text: response.data.text,
        language: response.data.language || 'en',
        duration: response.data.duration || 0,
      }
    } catch (error) {
      console.error('Whisper STT error:', error)
      throw new Error(`Whisper transcription failed: ${error}`)
    }
  }
}
