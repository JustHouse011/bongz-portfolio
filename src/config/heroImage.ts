const base='/images/hero/Bongz-hero-';
export const heroImage={
  width:4000,height:2251,master:`${base}4000.webp`,
  // Phase 9.0.2: intermediate desktop candidates; 4000 remains the master and the highest candidate.
  srcSet:[2560,3200,4000].map(width=>`${base}${width}.webp ${width}w`).join(', '),
  mobileSrcSet:[768,1280,1920].map(width=>`${base}${width}.webp ${width}w`).join(', '),
  tabletSrcSet:[768,1280,1920,2560].map(width=>`${base}${width}.webp ${width}w`).join(', '),
  // The photograph fits the viewport; only the outer travel rail is oversized.
  // Include pointer inset and the 6% exit zoom when selecting responsive sources.
  sizes:'max(calc(106vw + 81px), calc(188.36svh + 143px))',
  mask:'/images/hero/Bongz-subject-mask.png',
};
export function responsiveHeroAttributes(width:number){
  return{src:heroImage.master,srcSet:width<=600?heroImage.mobileSrcSet:width<=1024?heroImage.tabletSrcSet:heroImage.srcSet,sizes:heroImage.sizes};
}
