/** The white eNL logo used on dark grounds, from the Brand component. The portal's own opening page uses it in white. */
import sharp from 'sharp';
const i=await sharp('artifacts/phase108/figma-exports/component/c000-Brand-eNL-logo.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});const d=i.data;
for(let p=0;p<d.length;p+=4){const l=(d[p]+d[p+1]+d[p+2])/765;if(d[p+3]>0){if(l>.96)d[p+3]=0;d[p]=d[p+1]=d[p+2]=255}}
console.log(i.info);await sharp(d,{raw:{width:i.info.width,height:i.info.height,channels:4}}).webp({lossless:true}).toFile('docs/phase108-enl-review/assets/enl-logo-white.webp');
