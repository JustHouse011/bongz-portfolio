export type Vector3Tuple = [number, number, number];
export type WireframeKind = 'desktop' | 'mobile' | 'landing' | 'system' | 'flow';
export interface ScenePanel {
  id: string; position: Vector3Tuple; rotation: Vector3Tuple;
  size: [number, number]; delay: number;
}
export interface WireframeLayout extends ScenePanel { kind: WireframeKind; }
export interface IntroQuality {
  mobile: boolean; particles: number; ambient: number; dpr: number;
  wireframes: WireframeLayout[]; code: ScenePanel[];
}
const wireframes: WireframeLayout[] = [
  { id:'desktop',kind:'desktop',position:[-3.8,1.25,-.6],rotation:[.04,.19,-.035],size:[3.3,2.2],delay:.6 },
  { id:'mobile',kind:'mobile',position:[-2.1,-.7,.1],rotation:[-.04,.2,.055],size:[.85,1.75],delay:.85 },
  { id:'landing',kind:'landing',position:[-4.7,-1.6,-2],rotation:[-.08,.12,-.04],size:[2.3,1.65],delay:.95 },
  { id:'system',kind:'system',position:[-.7,2.45,-2.8],rotation:[.14,-.05,-.02],size:[2.4,1.6],delay:1.1 },
  { id:'flow',kind:'flow',position:[-1.8,-2.35,-2.3],rotation:[-.08,.08,.01],size:[2.8,1.35],delay:1.15 },
];
const code: ScenePanel[] = [
  { id:'design-system',position:[3.7,1.5,-.7],rotation:[.025,-.16,.025],size:[3.55,2.25],delay:1.15 },
  { id:'digital-experience',position:[3.55,-1.05,-.2],rotation:[-.035,-.18,-.02],size:[3.4,2.3],delay:1.3 },
  { id:'react',position:[2,2.65,-3.5],rotation:[.12,-.12,.025],size:[2.65,1.9],delay:1.45 },
  { id:'rendering',position:[5,-2.6,-3.7],rotation:[-.1,-.13,-.02],size:[2.8,1.85],delay:1.6 },
  { id:'architecture',position:[.9,-2.55,-2.5],rotation:[-.1,-.05,.02],size:[2.9,1.95],delay:1.5 },
];
export function introQuality(width: number): IntroQuality {
  if (width < 900) return { mobile:width < 600,particles:width < 600 ? 430 : 600,ambient:width < 600 ? 65 : 90,dpr:width < 600 ? 1.25 : 1.4,
    wireframes:[
      { ...wireframes[0], position:[-.25,-1.65,-.7], rotation:[-.08,.13,-.02], size:[2.7,1.8] },
      { ...wireframes[1], position:[1.05,-.8,.1],size:[.65,1.35] },
    ], code:[{ ...code[0],position:[0,1.85,-.7],rotation:[.08,-.08,.015],size:[2.9,1.85] }],
  };
  if (width < 1100) return { mobile:false,particles:700,ambient:105,dpr:1.4,
    wireframes:wireframes.slice(0,3).map(panel=>({ ...panel,position:[panel.position[0]*.75,panel.position[1],panel.position[2]-1] })),
    code:code.slice(0,3).map(panel=>({ ...panel,position:[panel.position[0]*.75,panel.position[1],panel.position[2]-1] })),
  };
  return { mobile:false,particles:1100,ambient:160,dpr:1.5,wireframes,code };
}
export const introDevelopment = {
  replay: import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('intro') === 'replay',
  // Inspect a precise frame without adding a production playback control.
  inspectAt: import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('introAt')
    ? Math.max(0, Math.min(5.9, Number(new URLSearchParams(location.search).get('introAt')) || 0)) : null,
};


