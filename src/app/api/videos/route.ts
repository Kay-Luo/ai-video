import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import { prisma } from '@/lib/prisma/client'
import { checkPermission, Permission } from '@/lib/auth/permissions'
import { scriptGenerationQueue, imageGenerationQueue, ttsQueue } from '@/lib/queue/queues'
import { z } from 'zod'

const createVideoSchema = z.object({
  title: z.string().min(1),
  prompt: z.string().min(10),
  description: z.string().optional(),
  projectId: z.string().optional(),
  resolution: z.enum(['1080p', '720p', '480p']).default('1080p'),
  fps: z.number().min(24).max(60).default(30),
  aspectRatio: z.enum(['16:9', '9:16', '1:1']).default('16:9'),
  ttsProvider: z.enum(['SELF_HOSTED', 'OPENAI', 'ELEVENLABS']).default('SELF_HOSTED'),
  scriptProvider: z.enum(['SELF_HOSTED', 'OPENAI']).default('SELF_HOSTED'),
  imageProvider: z.enum(['SELF_HOSTED', 'REPLICATE']).default('SELF_HOSTED'),
})

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    checkPermission(session.user.role, Permission.VIEW_VIDEO)

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const status = searchParams.get('status')

    const videos = await prisma.video.findMany({
      where: {
        userId: session.user.id,
        ...(projectId && { projectId }),
        ...(status && { status: status as any }),
      },
      include: {
        project: true,
        scenes: {
          orderBy: { order: 'asc' },
        },
        _count: {
          select: {
            scenes: true,
            assets: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ videos })
  } catch (error) {
    console.error('Get videos error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch videos' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    checkPermission(session.user.role, Permission.CREATE_VIDEO)

    const body = await request.json()
    const data = createVideoSchema.parse(body)

    // Create video record
    const video = await prisma.video.create({
      data: {
        title: data.title,
        prompt: data.prompt,
        description: data.description,
        userId: session.user.id,
        projectId: data.projectId,
        resolution: data.resolution,
        fps: data.fps,
        aspectRatio: data.aspectRatio,
        ttsProvider: data.ttsProvider,
        scriptProvider: data.scriptProvider,
        imageProvider: data.imageProvider,
        status: 'PENDING',
      },
    })

    // Queue script generation job
    await scriptGenerationQueue.add('generate-script', {
      videoId: video.id,
      prompt: data.prompt,
      provider: data.scriptProvider,
    })

    // Create job queue record
    await prisma.jobQueue.create({
      data: {
        jobId: `script-${video.id}`,
        videoId: video.id,
        type: 'SCRIPT_GENERATION',
        status: 'WAITING',
        data: {
          prompt: data.prompt,
        },
      },
    })

    return NextResponse.json({
      video,
      message: 'Video creation started',
    })
  } catch (error) {
    console.error('Create video error:', error)
    return NextResponse.json(
      { error: 'Failed to create video' },
      { status: 500 }
    )
  }
}
