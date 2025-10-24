import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import { StockMediaFactory } from '@/lib/media/stock-providers'
import { z } from 'zod'

const searchSchema = z.object({
  query: z.string().min(1),
  type: z.enum(['image', 'video']),
  page: z.number().optional().default(1),
  perPage: z.number().optional().default(15),
  orientation: z.enum(['landscape', 'portrait', 'square']).optional(),
})

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const params = {
      query: searchParams.get('query') || '',
      type: (searchParams.get('type') || 'image') as 'image' | 'video',
      page: parseInt(searchParams.get('page') || '1'),
      perPage: parseInt(searchParams.get('perPage') || '15'),
      orientation: searchParams.get('orientation') as 'landscape' | 'portrait' | 'square' | undefined,
    }

    const validatedParams = searchSchema.parse(params)

    const results = await StockMediaFactory.searchAll(
      {
        query: validatedParams.query,
        page: validatedParams.page,
        perPage: validatedParams.perPage,
        orientation: validatedParams.orientation,
      },
      validatedParams.type
    )

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Media search error:', error)
    return NextResponse.json(
      { error: 'Failed to search media' },
      { status: 500 }
    )
  }
}
