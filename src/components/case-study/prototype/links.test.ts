import {describe,expect,it} from 'vitest';
import {prototype} from '../../../case-studies/enl-mutual-bank/prototype';
import {study} from '../../../case-studies/enl-mutual-bank/study';
import {deviceFor,embedUrl,fitScale,tabUrl} from './links';
const config=prototype!;
describe('interactive prototype',()=>{
 it('gives every journey its own starting screen and picture on every device',()=>{
  const nodes=config.journeys.flatMap(j=>config.devices.map(d=>j.start[d.kind]));
  expect(nodes).toHaveLength(18);expect(new Set(nodes.map(n=>n.node)).size).toBe(18);expect(new Set(nodes.map(n=>n.poster)).size).toBe(18);
  for(const n of nodes){expect(n.node).toMatch(/^\d+:\d+$/);expect(n.poster).toMatch(/\.webp/)}
 });
 it('opens the presentation, never the editor, and carries no token',()=>{
  for(const j of config.journeys)for(const d of config.devices){
   const embed=new URL(embedUrl(config,d,j)),tab=new URL(tabUrl(config,d,j));
   expect(embed.origin).toBe('https://embed.figma.com');expect(tab.origin).toBe('https://www.figma.com');
   for(const url of [embed,tab]){expect(url.pathname).toBe(`/proto/${config.fileKey}/prototype`);expect(url.searchParams.get('starting-point-node-id')).toBe(j.start[d.kind].node);expect(url.searchParams.get('page-id')).toBe(d.page);expect([...url.searchParams.keys()].join()).not.toMatch(/token|secret|(^|,)t(,|$)/)}
   expect(embed.searchParams.get('embed-host')).toBeTruthy();
  }
 });
 it('starts on the device that suits the screen',()=>{expect([320,390,700,768,1024,1025,1920].map(deviceFor)).toEqual(['mobile','mobile','mobile','tablet','tablet','desktop','desktop'])});
 it('keeps proportions, and stops enlarging at the limit',()=>{const d={width:1440,height:900};expect(fitScale(d,{width:720,height:900})).toBe(.5);expect(fitScale(d,{width:4000,height:4000})).toBe(1);expect(fitScale(d,{width:4000,height:4000},1.5)).toBe(1.5);expect(fitScale(d,{width:0,height:0})).toBeGreaterThan(0)});
 it('sits before the conclusion and carries the one notice about its data',()=>{expect(study.prototype?.before).toBe('conclusion');expect(config.notice).toBe('Interactive design prototype · Demonstration data')});
});
