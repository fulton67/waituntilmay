import { Composition } from "remotion";
import { TrialHook, trialDuration, type TrialProps } from "./TrialHook";

const demo: TrialProps = { src: "trial/serum.mp4", fps: 30, srcDur: 30, hook: { in: 10, out: 13, caps: "Dr. Ariel Ostad Skincare", title: "Dry skin?" }, main: { in: 0 } };
export const TrialRoot: React.FC = () => (
  <Composition id="TrialHook" component={TrialHook} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={demo}
    calculateMetadata={({ props }) => ({ fps: props.fps, durationInFrames: trialDuration(props) })} />
);
