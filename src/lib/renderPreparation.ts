/** Yield through a task boundary, allowing input and an overlay frame to paint. */
export const yieldToBrowser=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
const images=new Map<string,Promise<HTMLImageElement>>(),texts=new Map<string,Promise<string>>();
export function preparedImage(src:string){let p=images.get(src);if(!p){p=new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.decoding='async';image.onload=()=>{void image.decode().catch(()=>{}).then(()=>resolve(image))};image.onerror=()=>reject(Error(`Image unavailable: ${src}`));image.src=src});images.set(src,p);void p.catch(()=>images.delete(src));}return p}
export function preparedText(src:string){let p=texts.get(src);if(!p){p=fetch(src).then(r=>{if(!r.ok)throw Error(`Asset unavailable: ${src}`);return r.text()});texts.set(src,p);void p.catch(()=>texts.delete(src))}return p}
