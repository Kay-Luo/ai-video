import axios from 'axios'
import { createClient } from 'pexels'

export interface StockMedia {
  id: string | number
  type: 'image' | 'video'
  url: string
  thumbnailUrl?: string
  width: number
  height: number
  duration?: number
  source: 'pexels' | 'pixabay' | 'unsplash'
  photographer?: string
  photographerUrl?: string
}

export interface SearchParams {
  query: string
  page?: number
  perPage?: number
  orientation?: 'landscape' | 'portrait' | 'square'
}

export abstract class StockMediaProvider {
  abstract searchImages(params: SearchParams): Promise<StockMedia[]>
  abstract searchVideos(params: SearchParams): Promise<StockMedia[]>
}

export class PexelsProvider extends StockMediaProvider {
  private client: any

  constructor() {
    super()
    const apiKey = process.env.PEXELS_API_KEY
    if (!apiKey) {
      throw new Error('Pexels API key not configured')
    }
    this.client = createClient(apiKey)
  }

  async searchImages(params: SearchParams): Promise<StockMedia[]> {
    try {
      const response = await this.client.photos.search({
        query: params.query,
        page: params.page || 1,
        per_page: params.perPage || 15,
        orientation: params.orientation,
      })

      return response.photos.map((photo: any) => ({
        id: photo.id,
        type: 'image' as const,
        url: photo.src.large2x,
        thumbnailUrl: photo.src.medium,
        width: photo.width,
        height: photo.height,
        source: 'pexels' as const,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
      }))
    } catch (error) {
      console.error('Pexels image search error:', error)
      return []
    }
  }

  async searchVideos(params: SearchParams): Promise<StockMedia[]> {
    try {
      const response = await this.client.videos.search({
        query: params.query,
        page: params.page || 1,
        per_page: params.perPage || 15,
        orientation: params.orientation,
      })

      return response.videos.map((video: any) => {
        const videoFile = video.video_files.find((f: any) => f.quality === 'hd') || video.video_files[0]
        return {
          id: video.id,
          type: 'video' as const,
          url: videoFile.link,
          thumbnailUrl: video.image,
          width: videoFile.width,
          height: videoFile.height,
          duration: video.duration,
          source: 'pexels' as const,
          photographer: video.user.name,
          photographerUrl: video.user.url,
        }
      })
    } catch (error) {
      console.error('Pexels video search error:', error)
      return []
    }
  }
}

export class PixabayProvider extends StockMediaProvider {
  private apiKey: string
  private baseUrl = 'https://pixabay.com/api/'

  constructor() {
    super()
    this.apiKey = process.env.PIXABAY_API_KEY || ''
    if (!this.apiKey) {
      throw new Error('Pixabay API key not configured')
    }
  }

  async searchImages(params: SearchParams): Promise<StockMedia[]> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          key: this.apiKey,
          q: params.query,
          page: params.page || 1,
          per_page: params.perPage || 15,
          image_type: 'photo',
          orientation: params.orientation,
        },
      })

      return response.data.hits.map((hit: any) => ({
        id: hit.id,
        type: 'image' as const,
        url: hit.largeImageURL,
        thumbnailUrl: hit.previewURL,
        width: hit.imageWidth,
        height: hit.imageHeight,
        source: 'pixabay' as const,
        photographer: hit.user,
        photographerUrl: `https://pixabay.com/users/${hit.user}-${hit.user_id}/`,
      }))
    } catch (error) {
      console.error('Pixabay image search error:', error)
      return []
    }
  }

  async searchVideos(params: SearchParams): Promise<StockMedia[]> {
    try {
      const response = await axios.get(this.baseUrl + 'videos/', {
        params: {
          key: this.apiKey,
          q: params.query,
          page: params.page || 1,
          per_page: params.perPage || 15,
        },
      })

      return response.data.hits.map((hit: any) => {
        const videoSize = hit.videos.large || hit.videos.medium || hit.videos.small
        return {
          id: hit.id,
          type: 'video' as const,
          url: videoSize.url,
          thumbnailUrl: hit.userImageURL,
          width: videoSize.width,
          height: videoSize.height,
          duration: hit.duration,
          source: 'pixabay' as const,
          photographer: hit.user,
          photographerUrl: `https://pixabay.com/users/${hit.user}-${hit.user_id}/`,
        }
      })
    } catch (error) {
      console.error('Pixabay video search error:', error)
      return []
    }
  }
}

export class StockMediaFactory {
  static getProvider(source: 'pexels' | 'pixabay'): StockMediaProvider {
    switch (source) {
      case 'pexels':
        return new PexelsProvider()
      case 'pixabay':
        return new PixabayProvider()
      default:
        return new PexelsProvider()
    }
  }

  static async searchAll(params: SearchParams, type: 'image' | 'video'): Promise<StockMedia[]> {
    const providers = [
      new PexelsProvider(),
      new PixabayProvider(),
    ]

    const results = await Promise.allSettled(
      providers.map(provider =>
        type === 'image'
          ? provider.searchImages(params)
          : provider.searchVideos(params)
      )
    )

    return results
      .filter((result): result is PromiseFulfilledResult<StockMedia[]> => result.status === 'fulfilled')
      .flatMap(result => result.value)
  }
}
