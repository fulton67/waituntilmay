import { Composition, staticFile } from "remotion";
import { Jan07Reel, type J7Props, type J7Timeline } from "./Jan07Reel";

// Jan 07 entry (own entry, so FastReel / public/fast/current.json stay with the other reel):
//   npx remotion studio src/fast/jan07/index.ts
const get = async (f: string) => (await fetch(staticFile(f))).json();
const meta = async ({ props }: { props: J7Props }) => {
  const tl: J7Timeline = props.tl ?? (await get(`fast/${props.reel}/timeline.json`));
  // one face track per talk clip: a merged reel lists them in jan07.faces (clip -> track); a single-clip reel has jan07.face for tl.clip
  const paths: Record<string, string> = tl.jan07.faces ?? { [tl.clip]: tl.jan07.face };
  const faces = props.faces ?? Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([c, p]) => [c, await get(p)] as const)));
  return { durationInFrames: tl.durationInFrames, fps: tl.fps, props: { ...props, tl, faces } };
};
export const Jan07Root: React.FC = () => (
  <>
    <Composition id="Jan07PlanT1" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-plan-t1" } as J7Props} calculateMetadata={meta} />
    <Composition id="Jan07OneT1" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-one-t1" } as J7Props} calculateMetadata={meta} />
    <Composition id="Jan07OneT2" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-one-t2" } as J7Props} calculateMetadata={meta} />
    <Composition id="Jan07AfterT1" component={Jan07Reel} width={1080} height={1920} fps={24} durationInFrames={240} defaultProps={{ reel: "jan07-after-t1" } as J7Props} calculateMetadata={meta} />
  </>
);
