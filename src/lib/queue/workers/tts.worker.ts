import { Worker, Job } from 'bullmq'
import { redis } from '@/lib/redis/client'
import { prisma } from '@/lib/prisma/client'
import { AIProviderFactory } from '@/lib/ai-providers'
import { AIProvider } from '@/types/ai-providers'

interface TTSJob {
  sceneId: string
  text: string
  provider: AIProvider
}

const worker = new Worker(
  'tts',
  async (job: Job<TTSJob>) => {
    const { sceneId, text, provider } = job.data

    try {
      await job.updateProgress(10)

      // Get TTS provider
      const ttsProvider = AIProviderFactory.getTTSProvider(provider)

      await job.updateProgress(30)

      // Generate audio
      const result = await ttsProvider.generate({
        text,
        voice: 'default',
        speed: 1.0,
      })

      await job.updateProgress(80)

      // Update scene with voiceover URL
      await prisma.scene.update({
        where: { id: sceneId },
        data: {
          voiceover: result.audioUrl,
          duration: Math.ceil(result.duration),
        },
      })

      await job.updateProgress(100)

      return {
        success: true,
        audioUrl: result.audioUrl,
        duration: result.duration,
      }
    } catch (error) {
      console.error('TTS generation error:', error)
      throw error
    }
  },
  {
    connection: redis,
    concurrency: 3,
  }
)

worker.on('completed', (job) => {
  console.log(`TTS job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
  console.error(`TTS job ${job?.id} failed:`, err)
})

export default worker
