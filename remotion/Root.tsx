import { Composition } from 'remotion'
import { VideoComposition } from './compositions/VideoComposition'
import { SceneComposition } from './compositions/SceneComposition'

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoComposition"
        component={VideoComposition}
        durationInFrames={900} // 30 seconds at 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          scenes: [],
          audio: null,
        }}
      />
      <Composition
        id="SceneComposition"
        component={SceneComposition}
        durationInFrames={150} // 5 seconds at 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          imageUrl: '',
          text: '',
          voiceoverUrl: null,
        }}
      />
    </>
  )
}
