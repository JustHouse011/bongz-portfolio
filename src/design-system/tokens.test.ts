import {describe,it,expect} from 'vitest';
import tokens from './tokens.json';
const luminance=(hex:string)=>{const channels=hex.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return channels.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)};
const contrast=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
describe('portfolio foundations',()=>{
 it('keeps reading and interaction colours above AA text contrast on each neutral surface',()=>{
  for(const surface of ['background-primary','background-secondary','surface-card','surface-elevated'] as const)for(const foreground of ['text-primary','text-secondary','accent-primary'] as const)expect(contrast(tokens.colors[foreground],tokens.colors[surface]),`${foreground} on ${surface}`).toBeGreaterThanOrEqual(4.5);
  expect(contrast(tokens.colors['text-on-accent'],tokens.colors['accent-primary'])).toBeGreaterThanOrEqual(4.5);
 });
 it('defines complete type roles and an ordered ordinary-motion hierarchy',()=>{
  for(const role of Object.values(tokens.typography))for(const property of ['family','size','weight','line-height','tracking','word-spacing','color','motion'])expect(role).toHaveProperty(property);
  expect(tokens.motion.micro).toBeLessThan(tokens.motion.hover);expect(tokens.motion.hover).toBeLessThan(tokens.motion.content);expect(tokens.motion.content).toBeLessThan(tokens.motion.heading);
 });
});
