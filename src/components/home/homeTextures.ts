import * as THREE from 'three';

/**
 * Phase 9.0.2 texture policy for the homepage photographs.
 *
 * Upload cost was dominated by Chrome converting full-size HTMLImageElements (flipY) inside
 * texSubImage2D (300-600 ms per photograph on Intel UHD). The same pixels uploaded from a decoded,
 * pre-flipped ImageBitmap are byte-identical (verified by GPU read-back) and take ~20-45 ms.
 * Textures are additionally sized to what the canvas can actually show, never upscaled.
 */
export interface TextureTarget {width:number;height:number;resized:boolean}

/** Cover-fit size needed for a canvas of canvasWidth x canvasHeight device pixels. */
export function textureTarget(naturalWidth:number,naturalHeight:number,canvasWidth:number,canvasHeight:number,options:{zoom?:number;tolerance?:number;maxSize?:number}={}):TextureTarget{
  const zoom=options.zoom??1.01,tolerance=options.tolerance??1.03,maxSize=options.maxSize??16384;
  if(!(naturalWidth>0&&naturalHeight>0))return{width:naturalWidth,height:naturalHeight,resized:false};
  const aspect=naturalWidth/naturalHeight;
  // Cover: the photograph must span both canvas dimensions after the maximum approved zoom.
  let width=Math.ceil(Math.max(canvasWidth,canvasHeight*aspect)*zoom);
  width=Math.min(width,maxSize,Math.floor(maxSize*aspect));
  // Within tolerance of the source, keep the original pixels untouched.
  if(width*tolerance>=naturalWidth)return{width:naturalWidth,height:naturalHeight,resized:false};
  return{width,height:Math.round(width/aspect),resized:true};
}

export interface ImageCandidate {url:string;width:number}

/** Parse a srcset attribute's width descriptors into absolute URLs (density descriptors are ignored). */
export function parseSrcset(srcset:string,base=typeof location==='undefined'?'http://localhost/':location.href):ImageCandidate[]{
  return srcset.split(',').map(entry=>entry.trim()).map(entry=>{const match=/^(\S+)\s+(\d+)w$/.exec(entry);return match?{url:new URL(match[1],base).href,width:Number(match[2])}:null})
    .filter((candidate):candidate is ImageCandidate=>!!candidate).sort((a,b)=>a.width-b.width);
}

/**
 * Smallest pre-generated variant that covers the required texture width (within tolerance), else the largest.
 * Pre-generated Lanczos variants decode off the main thread without resizing; an in-browser high-quality
 * resize was measured blocking the main thread for 412-474 ms per photograph on Intel UHD.
 */
export function chooseVariant(candidates:ImageCandidate[],requiredWidth:number,tolerance=1.03):ImageCandidate|null{
  if(!candidates.length)return null;
  return candidates.find(candidate=>candidate.width*tolerance>=requiredWidth)??candidates[candidates.length-1];
}

/**
 * Decode a fetched photograph into a GPU-upload-ready ImageBitmap without resampling. Blob sources decode off
 * the main thread; the pre-flipped, unpremultiplied bitmap uploads byte-identically to the previous
 * HTMLImageElement flipY path, at a fraction of the cost.
 */
export async function photographBitmap(source:Blob):Promise<ImageBitmap|null>{
  if(typeof createImageBitmap!=='function')return null;
  try{return await createImageBitmap(source,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'default'})}catch{return null}
}

/** Build the photograph texture exactly as the previous loader path configured it. */
export function photographTexture(source:ImageBitmap|HTMLImageElement,anisotropy:number):THREE.Texture{
  const texture=new THREE.Texture(source);
  // ImageBitmaps are pre-flipped at decode time; HTMLImageElements keep the original flipY upload.
  texture.flipY=!(typeof ImageBitmap!=='undefined'&&source instanceof ImageBitmap);
  texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.anisotropy=anisotropy;texture.premultiplyAlpha=false;texture.needsUpdate=true;
  return texture;
}
