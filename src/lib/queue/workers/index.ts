// Import all workers to start them
import scriptGenerationWorker from './script-generation.worker'
import ttsWorker from './tts.worker'
import imageGenerationWorker from './image-generation.worker'

// Export workers for graceful shutdown
export const workers = [
  scriptGenerationWorker,
  ttsWorker,
  imageGenerationWorker,
]

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing workers...')
  await Promise.all(workers.map(worker => worker.close()))
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing workers...')
  await Promise.all(workers.map(worker => worker.close()))
  process.exit(0)
})

console.log('Workers started successfully')
