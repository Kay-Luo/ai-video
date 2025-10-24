import React from 'react'
import {
  AbsoluteFill,
  Audio,
  Img,
  Video,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion'

interface SceneCompositionProps {
  imageUrl?: string
  videoUrl?: string
  text: string
  textOverlay?: string
  textPosition?: 'top' | 'center' | 'bottom'
  voiceoverUrl?: string | null
  transition?: string
}

export const SceneComposition: React.FC<SceneCompositionProps> = ({
  imageUrl,
  videoUrl,
  text,
  textOverlay,
  textPosition = 'center',
  voiceoverUrl,
  transition = 'fade',
}) => {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  // Fade in/out animation
  const fadeInFrames = fps * 0.5 // 0.5 seconds
  const fadeOutFrames = fps * 0.5
  const fadeOutStart = durationInFrames - fadeOutFrames

  let opacity = 1
  if (transition === 'fade') {
    if (frame < fadeInFrames) {
      opacity = interpolate(frame, [0, fadeInFrames], [0, 1])
    } else if (frame > fadeOutStart) {
      opacity = interpolate(frame, [fadeOutStart, durationInFrames], [1, 0])
    }
  }

  // Zoom animation
  const scale = transition === 'zoom'
    ? interpolate(frame, [0, durationInFrames], [1, 1.1], {
        extrapolateRight: 'clamp',
      })
    : 1

  // Slide animation
  const slideX = transition === 'slide'
    ? spring({
        frame,
        fps,
        from: -100,
        to: 0,
        durationInFrames: fps,
      })
    : 0

  const getTextPositionStyle = () => {
    switch (textPosition) {
      case 'top':
        return { top: 80, left: 0, right: 0 }
      case 'bottom':
        return { bottom: 80, left: 0, right: 0 }
      case 'center':
      default:
        return { top: '50%', left: 0, right: 0, transform: 'translateY(-50%)' }
    }
  }

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translateX(${slideX}%)`,
        }}
      >
        {videoUrl ? (
          <Video src={videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : imageUrl ? (
          <Img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <AbsoluteFill style={{ backgroundColor: '#1a1a1a' }} />
        )}
      </AbsoluteFill>

      {textOverlay && (
        <AbsoluteFill
          style={{
            ...getTextPositionStyle(),
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 80px',
          }}
        >
          <div
            style={{
              fontSize: 64,
              fontWeight: 'bold',
              color: 'white',
              textAlign: 'center',
              textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
              lineHeight: 1.4,
            }}
          >
            {textOverlay}
          </div>
        </AbsoluteFill>
      )}

      {voiceoverUrl && <Audio src={voiceoverUrl} />}
    </AbsoluteFill>
  )
}
