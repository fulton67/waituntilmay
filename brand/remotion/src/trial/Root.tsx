import { Composition } from "remotion";
import { TrialHook, trialDuration, type TrialProps } from "./TrialHook";
import { HookV2, type HookV2Props } from "./HookV2";

const demo: TrialProps = { src: "trial/serum.mp4", fps: 30, srcDur: 30, hook: { in: 10, out: 13, caps: "Dr. Ariel Ostad Skincare", title: "Dry skin?" }, main: { in: 0 } };
const demo2: HookV2Props = { dir: "trial2/rosacea", n: 60, plate: { w: 1080, h: 1920, x: 540, y: 420, dw: 1000 }, words: [{ w: "Rosacea?", f: 0 }], capY: 300 };
export const TrialRoot: React.FC = () => (
  <>
    <Composition id="TrialHook" component={TrialHook} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={demo}
      calculateMetadata={({ props }) => ({ fps: props.fps, durationInFrames: trialDuration(props) })} />
    {/* v2: hook only, at the reel's own fps (props.fps), joined to the posted reel by research/ostad/trial-reels/assemble.py */}
    <Composition id="HookV2" component={HookV2 as React.FC<HookV2Props & { fps?: number }>} width={1080} height={1920} fps={24} durationInFrames={60} defaultProps={demo2}
      calculateMetadata={({ props }) => ({ fps: (props as { fps?: number }).fps ?? 24, durationInFrames: props.n })} />
  </>
);
