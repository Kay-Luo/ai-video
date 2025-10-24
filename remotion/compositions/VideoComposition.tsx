import React from 'react'
import { AbsoluteFill, Audio, Sequence, useVideoConfig } from 'remotion'
import { SceneComposition } from './SceneComposition'

interface Scene {
  id: string
  duration: number
  imageUrl?: string
  videoUrl?: string
  text?: string
  voiceoverUrl?: string
  textOverlay?: string
  textPosition?: 'top' | 'center' | 'bottom'
  transition?: string
}

interface VideoCompositionProps {
  scenes: Scene[]
  audio?: string | null
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({ scenes, audio }) => {
  const { fps } = useVideoConfig()

  let currentFrame = 0
  const sequencedScenes = scenes.map((scene) => {
    const from = currentFrame
    const durationInFrames = Math.round(scene.duration * fps)
    currentFrame += durationInFrames

    return {
      scene,
      from,
      durationInFrames,
    }
  })

  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {sequencedScenes.map(({ scene, from, durationInFrames }, index) => (
        <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
          <SceneComposition
            imageUrl={scene.imageUrl || ''}
            videoUrl={scene.videoUrl}
            text={scene.text || ''}
            textOverlay={scene.textOverlay}
            textPosition={scene.textPosition}
            voiceoverUrl={scene.voiceoverUrl || null}
            transition={scene.transition}
          />
        </Sequence>
      ))}
      {audio && <Audio src={audio} />}
    </AbsoluteFill>
  )
}
