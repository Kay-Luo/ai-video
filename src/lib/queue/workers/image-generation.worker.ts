import { Worker, Job } from 'bullmq'
import { redis } from '@/lib/redis/client'
import { prisma } from '@/lib/prisma/client'
import { AIProviderFactory } from '@/lib/ai-providers'
import { AIProvider } from '@/types/ai-providers'

interface ImageGenerationJob {
  sceneId: string
  prompt: string
  negativePrompt?: string
  provider: AIProvider
}

const worker = new Worker(
  'image-generation',
  async (job: Job<ImageGenerationJob>) => {
    const { sceneId, prompt, negativePrompt, provider } = job.data

    try {
      await job.updateProgress(10)

      // Get image provider
      const imageProvider = AIProviderFactory.getImageProvider(provider)

      await job.updateProgress(30)

      // Generate image
      const result = await imageProvider.generate({
        prompt,
        negativePrompt,
        width: 1024,
        height: 1024,
        steps: 30,
        guidanceScale: 7.5,
      })

      await job.updateProgress(80)

      // Update scene with image URL
      await prisma.scene.update({
        where: { id: sceneId },
        data: {
          imageUrl: result.imageUrl,
        },
      })

      // Create asset record
      await prisma.asset.create({
        data: {
          videoId: (await prisma.scene.findUnique({ where: { id: sceneId } }))!.videoId,
          type: 'IMAGE',
          source: 'GENERATED',
          url: result.imageUrl,
          metadata: {
            width: result.width,
            height: result.height,
            seed: result.seed,
          },
        },
      })

      await job.updateProgress(100)

      return {
        success: true,
        imageUrl: result.imageUrl,
      }
    } catch (error) {
      console.error('Image generation error:', error)
      throw error
    }
  },
  {
    connection: redis,
    concurrency: 2, // Limit concurrency for GPU-intensive tasks
  }
)

worker.on('completed', (job) => {
  console.log(`Image generation job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
  console.error(`Image generation job ${job?.id} failed:`, err)
})

export default worker
