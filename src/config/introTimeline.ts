export const introTimeline = {
  duration: 6,
  revealHeroAt: 5.05,
  safetyTimeout: 15000,
  stages: [
    { at: 0, label: 'INITIALISING EXPERIENCE' },
    { at: 0.6, label: 'CONSTRUCTING INTERFACES' },
    { at: 1.25, label: 'ASSEMBLING COMPONENTS' },
    { at: 2.8, label: 'CONNECTING DESIGN & ENGINEERING' },
    { at: 3.7, label: 'REVEALING IDENTITY' },
  ],
};
export function stageAt(time: number) {
  return introTimeline.stages.filter(stage => time >= stage.at).at(-1)?.label ?? introTimeline.stages[0].label;
}
