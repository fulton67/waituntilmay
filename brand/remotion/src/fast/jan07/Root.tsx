import { Composition, staticFile } from "remotion";
import { Jan07Reel, type J7Props, type J7Timeline } from "./Jan07Reel";

// Jan 07 entry (own entry, so FastReel / public/fast/current.json stay with the other reel):
//   npx remotion studio src/fast/jan07/index.ts
const get = async (f: string) => (await fetch(staticFile(f))).json();
const meta = async ({ props }: { props: J7Props }) => {
  const tl: J7Timeline = props.tl ?? (await get(`fast/${props.reel}/timeline.json`));
  const face = props.face ?? (await get(tl.jan07.face));
  return { durationInFrames: tl.durationInFrames, fps: tl.fps, props: { ...props, tl, face } };
};
export const Jan07Root: React.FC = () => (
  <>
    <Composition id="Jan07PlanT1" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-plan-t1" } as J7Props} calculateMetadata={meta} />
    <Composition id="Jan07AfterT1" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-after-t1" } as J7Props} calculateMetadata={meta} />
  </>
);
