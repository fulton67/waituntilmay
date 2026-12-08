import { Composition, staticFile } from "remotion";
import { FastReel, type FastProps, type FastTimeline } from "./FastReel";

// FAST LANE entry:  npx remotion studio src/fast/index.ts   (make-reel opens it on the reel it just built)
// The reel: --props='{"reel":"<id>"}', else public/fast/current.json {"reel": "<id>"} (make-reel writes it).
const get = async (f: string) => (await fetch(staticFile(f))).json();
const meta = async ({ props }: { props: FastProps }) => {
  const reel = props.reel ?? (await get("fast/current.json")).reel;
  const tl: FastTimeline = props.tl ?? (await get(`fast/${reel}/timeline.json`));
  return { durationInFrames: tl.durationInFrames, fps: tl.fps, props: { ...props, reel, tl } };
};
export const FastRoot: React.FC = () => (
  <>
    <Composition id="FastReel" component={FastReel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{} as FastProps}
      calculateMetadata={meta} />
    {/* Nia-C+ rosacea, round 2 (2026-12-06): its own comp id, pinned to its timeline (research/ostad/fast/reels/nia-rosacea-t2) */}
    <Composition id="NiaRosaceaT2" component={FastReel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "nia-rosacea-t2" } as FastProps}
      calculateMetadata={meta} />
    {/* Nia-C+ rosacea, round 3 (2026-12-06): ink arrows, the Jan 7 title (research/ostad/fast/reels/nia-rosacea-t3) */}
    <Composition id="NiaRosaceaT3" component={FastReel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "nia-rosacea-t3" } as FastProps}
      calculateMetadata={meta} />
    {/* Nia-C+ rosacea, round 4 (2026-12-08): no orange, no opening sound, the cream visibly clears the example (research/ostad/fast/reels/nia-rosacea-t4) */}
    <Composition id="NiaRosaceaT4" component={FastReel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "nia-rosacea-t4" } as FastProps}
      calculateMetadata={meta} />
  </>
);
