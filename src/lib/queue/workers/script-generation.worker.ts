import { Worker, Job } from 'bullmq'
import { redis } from '@/lib/redis/client'
import { prisma } from '@/lib/prisma/client'
import { AIProviderFactory } from '@/lib/ai-providers'
import { AIProvider } from '@/types/ai-providers'

interface ScriptGenerationJob {
  videoId: string
  prompt: string
  provider: AIProvider
}

const worker = new Worker(
  'script-generation',
  async (job: Job<ScriptGenerationJob>) => {
    const { videoId, prompt, provider } = job.data

    try {
      await job.updateProgress(10)

      // Get LLM provider
      const llmProvider = AIProviderFactory.getLLMProvider(provider)

      await job.updateProgress(20)

      // Generate script
      const systemPrompt = `You are a professional video script writer. Create an engaging video script based on the user's prompt.

The script should:
- Be engaging and captivating
- Include clear scene descriptions
- Be formatted with timestamps
- Include voiceover text for each scene
- Be suitable for a 30-60 second video

Format your response as JSON with this structure:
{
  "title": "Video Title",
  "scenes": [
    {
      "duration": 5,
      "voiceover": "Text to be spoken",
      "description": "Visual description of the scene",
      "keywords": ["keyword1", "keyword2"]
    }
  ]
}`

      const response = await llmProvider.generate({
        prompt,
        systemPrompt,
        maxTokens: 2000,
        temperature: 0.8,
      })

      await job.updateProgress(80)

      // Parse the response
      let scriptData
      try {
        scriptData = JSON.parse(response.text)
      } catch (e) {
        // If parsing fails, create a simple script
        scriptData = {
          title: 'Generated Video',
          scenes: [
            {
              duration: 10,
              voiceover: response.text.slice(0, 500),
              description: prompt,
              keywords: prompt.split(' ').slice(0, 5),
            },
          ],
        }
      }

      // Update video in database
      await prisma.video.update({
        where: { id: videoId },
        data: {
          script: JSON.stringify(scriptData),
          title: scriptData.title,
        },
      })

      await job.updateProgress(100)

      return {
        success: true,
        script: scriptData,
      }
    } catch (error) {
      console.error('Script generation error:', error)
      await prisma.video.update({
        where: { id: videoId },
        data: {
          status: 'FAILED',
          errorMessage: `Script generation failed: ${error}`,
        },
      })
      throw error
    }
  },
  {
    connection: redis,
    concurrency: 5,
  }
)

worker.on('completed', (job) => {
  console.log(`Script generation job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
  console.error(`Script generation job ${job?.id} failed:`, err)
})

export default worker
