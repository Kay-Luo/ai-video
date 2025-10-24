import { bundle } from '@remotion/bundler'
import { renderMedia, selectComposition } from '@remotion/renderer'
import path from 'path'
import fs from 'fs/promises'

export interface RenderOptions {
  compositionId: string
  inputProps: any
  outputPath: string
  fps?: number
  width?: number
  height?: number
}

export class RemotionRenderer {
  private webpackBundle: string | null = null

  async initialize() {
    if (!this.webpackBundle) {
      const bundleLocation = await bundle({
        entryPoint: path.join(process.cwd(), 'remotion', 'index.ts'),
        webpackOverride: (config) => config,
      })
      this.webpackBundle = bundleLocation
    }
    return this.webpackBundle
  }

  async render(options: RenderOptions): Promise<string> {
    try {
      const bundleLocation = await this.initialize()

      const composition = await selectComposition({
        serveUrl: bundleLocation,
        id: options.compositionId,
        inputProps: options.inputProps,
      })

      // Ensure output directory exists
      const outputDir = path.dirname(options.outputPath)
      await fs.mkdir(outputDir, { recursive: true })

      await renderMedia({
        composition,
        serveUrl: bundleLocation,
        codec: 'h264',
        outputLocation: options.outputPath,
        inputProps: options.inputProps,
        timeoutInMilliseconds: parseInt(process.env.REMOTION_TIMEOUT || '300000'),
        chromiumOptions: {
          headless: true,
        },
        onProgress: ({ progress }) => {
          console.log(`Rendering progress: ${Math.round(progress * 100)}%`)
        },
      })

      return options.outputPath
    } catch (error) {
      console.error('Remotion rendering error:', error)
      throw new Error(`Video rendering failed: ${error}`)
    }
  }

  async cleanup() {
    // Cleanup bundled files if needed
    if (this.webpackBundle) {
      try {
        await fs.rm(this.webpackBundle, { recursive: true, force: true })
      } catch (error) {
        console.error('Cleanup error:', error)
      }
    }
  }
}

// Singleton instance
export const remotionRenderer = new RemotionRenderer()
