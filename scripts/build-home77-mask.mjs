import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const svg=content=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs><filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="22"/></filter><filter id="core"><feGaussianBlur stdDeviation="1.5"/></filter></defs><rect width="1280" height="720" fill="black"/>${content}</svg>`);
// These are atmosphere attenuation contours, not a photographic cutout. Red
// provides broad partial attenuation; green protects only actual facial pixels.
const soft=await sharp(svg('<g filter="url(#soft)"><path fill="#999" d="M497 720L499 600 520 450 540 320 558 280 598 254 655 240 724 274 775 342 794 445 767 585 741 720Z"/><path fill="white" d="M546 165Q537 115 563 91Q605 62 651 88Q675 109 676 174L673 207 654 243 616 264 578 241 549 204Z"/></g>')).removeAlpha().greyscale().raw().toBuffer();
const core=await sharp(svg('<path filter="url(#core)" fill="white" d="M552 119Q601 102 659 118L676 169 674 201 656 236 626 259 598 256 574 236 557 213 540 194 547 175Z"/>')).removeAlpha().greyscale().raw().toBuffer();
const rgb=Buffer.alloc(1280*720*3);for(let i=0;i<soft.length;i++){rgb[i*3]=soft[i];rgb[i*3+1]=core[i];rgb[i*3+2]=0}
await sharp(rgb,{raw:{width:1280,height:720,channels:3}}).png().toFile('public/images/hero/Bongz-atmosphere-protection.png');
await writeFile('artifacts/phase77/mask-method.json',JSON.stringify({coordinates:'original photograph, 1280 × 720',red:'22px Gaussian feather, partial contour attenuation',green:'1.5px feather, inner facial contour; no circular cutoff',originalPhotoModified:false},null,2));
