import { AIProvider as AIProviderEnum } from '@/types/ai-providers'
import type {
  ITTSProvider,
  ILLMProvider,
  IImageProvider,
  IVideoProvider,
  ISTTProvider,
  IAvatarProvider,
} from '@/types/ai-providers'

// TTS Providers
import { BarkTTSProvider } from './tts/bark'
import { ElevenLabsTTSProvider } from './tts/elevenlabs'

// LLM Providers
import { OllamaLLMProvider } from './llm/ollama'
import { OpenAILLMProvider } from './llm/openai'

// Image Providers
import { StableDiffusionProvider } from './image/stable-diffusion'

// Video Providers
import { StableVideoDiffusionProvider } from './video/stable-video-diffusion'

// Avatar Providers
import { SadTalkerProvider } from './avatar/sadtalker'

// STT Providers
import { WhisperSTTProvider } from './stt/whisper'

export class AIProviderFactory {
  static getTTSProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): ITTSProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new BarkTTSProvider()
      case AIProviderEnum.ELEVENLABS:
        return new ElevenLabsTTSProvider()
      default:
        return new BarkTTSProvider()
    }
  }

  static getLLMProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): ILLMProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new OllamaLLMProvider()
      case AIProviderEnum.OPENAI:
        return new OpenAILLMProvider()
      default:
        return new OllamaLLMProvider()
    }
  }

  static getImageProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): IImageProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new StableDiffusionProvider()
      default:
        return new StableDiffusionProvider()
    }
  }

  static getVideoProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): IVideoProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new StableVideoDiffusionProvider()
      default:
        return new StableVideoDiffusionProvider()
    }
  }

  static getSTTProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): ISTTProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new WhisperSTTProvider()
      default:
        return new WhisperSTTProvider()
    }
  }

  static getAvatarProvider(provider: AIProviderEnum = AIProviderEnum.SELF_HOSTED): IAvatarProvider {
    switch (provider) {
      case AIProviderEnum.SELF_HOSTED:
        return new SadTalkerProvider()
      default:
        return new SadTalkerProvider()
    }
  }
}
