// Compares two folders of captured starting screens. node scripts/phase109/compare-starts.mjs <before> <after>
import sharp from 'sharp';import fs from 'node:fs';
const [a,b]=process.argv.slice(2);for(const f of fs.readdirSync(b).filter(f=>f.endsWith('.png'))){const x=await sharp(`${a}/${f}`).removeAlpha().raw().toBuffer(),y=await sharp(`${b}/${f}`).removeAlpha().raw().toBuffer();let n=0;for(let i=0;i<y.length;i+=3)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>60)n++;console.log(f,(n*300/y.length).toFixed(2)+'% of the picture differs')}
