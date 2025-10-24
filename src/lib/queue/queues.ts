import { Queue } from 'bullmq'
import { redis } from '@/lib/redis/client'

// Create queues for different job types
export const scriptGenerationQueue = new Queue('script-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const ttsQueue = new Queue('tts', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const imageGenerationQueue = new Queue('image-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const videoGenerationQueue = new Queue('video-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      count: 50,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const avatarGenerationQueue = new Queue('avatar-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      count: 50,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const videoCompositionQueue = new Queue('video-composition', {
  connection: redis,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      count: 50,
      age: 3600,
    },
    removeOnFail: {
      age: 24 * 3600,
    },
  },
})

export const socialMediaScheduleQueue = new Queue('social-media-schedule', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 10000,
    },
    removeOnComplete: {
      count: 100,
      age: 7 * 24 * 3600,
    },
    removeOnFail: {
      age: 7 * 24 * 3600,
    },
  },
})
