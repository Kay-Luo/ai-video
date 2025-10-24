export enum AIProvider {
  SELF_HOSTED = 'SELF_HOSTED',
  OPENAI = 'OPENAI',
  ELEVENLABS = 'ELEVENLABS',
  REPLICATE = 'REPLICATE',
  HUGGINGFACE = 'HUGGINGFACE',
}

export enum ModelType {
  TTS = 'TTS',
  LLM = 'LLM',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  STT = 'STT',
  AVATAR = 'AVATAR',
  OBJECT_DETECTION = 'OBJECT_DETECTION',
  BACKGROUND_REMOVAL = 'BACKGROUND_REMOVAL',
}

export interface TTSRequest {
  text: string
  voice?: string
  language?: string
  speed?: number
}

export interface TTSResponse {
  audioUrl: string
  duration: number
  format: string
}

export interface LLMRequest {
  prompt: string
  systemPrompt?: string
  maxTokens?: number
  temperature?: number
}

export interface LLMResponse {
  text: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface ImageGenerationRequest {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  steps?: number
  guidanceScale?: number
  seed?: number
}

export interface ImageGenerationResponse {
  imageUrl: string
  width: number
  height: number
  seed?: number
}

export interface VideoGenerationRequest {
  imageUrl?: string
  prompt?: string
  duration?: number
  fps?: number
  motionBucketId?: number
}

export interface VideoGenerationResponse {
  videoUrl: string
  duration: number
  fps: number
}

export interface STTRequest {
  audioUrl: string
  language?: string
}

export interface STTResponse {
  text: string
  language: string
  duration: number
}

export interface AvatarGenerationRequest {
  imageUrl: string
  audioUrl: string
  expression?: string
}

export interface AvatarGenerationResponse {
  videoUrl: string
  duration: number
}

export interface BackgroundRemovalRequest {
  imageUrl: string
}

export interface BackgroundRemovalResponse {
  imageUrl: string
}

export interface ObjectDetectionRequest {
  imageUrl: string
  confidence?: number
}

export interface ObjectDetectionResponse {
  objects: Array<{
    class: string
    confidence: number
    bbox: [number, number, number, number]
  }>
}

export interface ITTSProvider {
  generate(request: TTSRequest): Promise<TTSResponse>
}

export interface ILLMProvider {
  generate(request: LLMRequest): Promise<LLMResponse>
}

export interface IImageProvider {
  generate(request: ImageGenerationRequest): Promise<ImageGenerationResponse>
}

export interface IVideoProvider {
  generate(request: VideoGenerationRequest): Promise<VideoGenerationResponse>
}

export interface ISTTProvider {
  transcribe(request: STTRequest): Promise<STTResponse>
}

export interface IAvatarProvider {
  generate(request: AvatarGenerationRequest): Promise<AvatarGenerationResponse>
}

export interface IBackgroundRemovalProvider {
  remove(request: BackgroundRemovalRequest): Promise<BackgroundRemovalResponse>
}

export interface IObjectDetectionProvider {
  detect(request: ObjectDetectionRequest): Promise<ObjectDetectionResponse>
}
