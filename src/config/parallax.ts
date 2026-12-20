export interface FullscreenParallaxOptions {
  overscan: number;
  mobileOverscan: number;
  backgroundTravel: number;
  backgroundScale: number;
  scrub: number;
  entranceDistance: number;
  exitDistance: number;
  supportTravel: number;
  typographyOpacity: number;
  pointerIntensity: number;
  headingPointerIntensity: number;
  mobileIntensity: number;
  mobileTravel: number;
  reducedMotion: 'static';
}
export const fullscreenParallax: FullscreenParallaxOptions = {
  overscan: .08, mobileOverscan: .05, backgroundTravel: 70, backgroundScale: 1.025,
  scrub: .8, entranceDistance: 24, exitDistance: 22, supportTravel: 16,
  typographyOpacity: 0, pointerIntensity: 12, headingPointerIntensity: 8,
  mobileIntensity: .5, mobileTravel: 60, reducedMotion: 'static',
};
export function safeBackgroundTravel(sectionHeight:number,layerHeight:number,desired:number) {
  return Math.max(0,Math.min(desired,(layerHeight-sectionHeight)/2-4));
}

export interface CinematicMinimalismMotion {
  mouseParallaxDesktop: number;
  mouseParallaxMobile: number;
  photographicScaleMin: number;
  photographicScaleMax: number;
  idleCycleSeconds: [number, number];
  typographyEntranceSeconds: number;
  characterStaggerMs: number;
  shaderDistortion: number;
  architecturalOverlays: false;
  decorativeParticles: false;
  bloom: false;
  blueprintReveal: false;
  explodedInterfaces: false;
}

export const cinematicMinimalism: CinematicMinimalismMotion = {
  mouseParallaxDesktop: 10,
  mouseParallaxMobile: 0,
  photographicScaleMin: 1,
  photographicScaleMax: 1.025,
  idleCycleSeconds: [8, 14],
  typographyEntranceSeconds: .9,
  characterStaggerMs: 28,
  shaderDistortion: .003,
  architecturalOverlays: false,
  decorativeParticles: false,
  bloom: false,
  blueprintReveal: false,
  explodedInterfaces: false,
};
