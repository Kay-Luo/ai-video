import axios from 'axios'
import { ITTSProvider, TTSRequest, TTSResponse } from '@/types/ai-providers'

export class ElevenLabsTTSProvider implements ITTSProvider {
  private apiKey: string
  private baseUrl = 'https://api.elevenlabs.io/v1'

  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY || ''
    if (!this.apiKey) {
      throw new Error('ElevenLabs API key not configured')
    }
  }

  async generate(request: TTSRequest): Promise<TTSResponse> {
    try {
      const voiceId = request.voice || '21m00Tcm4TlvDq8ikWAM' // Default voice

      const response = await axios.post(
        `${this.baseUrl}/text-to-speech/${voiceId}`,
        {
          text: request.text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
        }
      )

      // In production, save to storage and return URL
      const audioUrl = `/temp/audio-${Date.now()}.mp3`

      return {
        audioUrl,
        duration: 0, // Would need to calculate from audio
        format: 'mp3',
      }
    } catch (error) {
      console.error('ElevenLabs TTS error:', error)
      throw new Error(`ElevenLabs TTS generation failed: ${error}`)
    }
  }
}
