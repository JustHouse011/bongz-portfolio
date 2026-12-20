import {describe,it,expect} from 'vitest';
import {introQuality} from './introScene';
import {introTimeline,stageAt} from './introTimeline';
import {codeSnippets} from './codeSnippets';
import {createBlueprint} from '../components/intro/wireframes/blueprints';
import {syntaxCells} from '../components/intro/code/CodeTexture';
import {site} from './site';

describe('cinematic introduction',()=>{
  it('keeps all five desktop disciplines and reduces mobile complexity',()=>{
    expect(introQuality(1440).wireframes).toHaveLength(5);
    expect(introQuality(1440).code).toHaveLength(5);
    expect(introQuality(390).code).toHaveLength(1);
    expect(introQuality(390).particles).toBeLessThan(introQuality(1440).particles);
  });
  it('draws valid nonempty line segments for every wireframe',()=>{
    for(const panel of introQuality(1440).wireframes){const blueprint=createBlueprint(panel.kind);expect(blueprint.layers).toHaveLength(5);for(const layer of blueprint.layers){expect(layer.length%4).toBe(0);expect(layer.every(Number.isFinite)).toBe(true)}expect(blueprint.layers[0].length).toBe(16);expect(blueprint.labels.length).toBeGreaterThan(0)}
  });
  it('keeps display code intact during palette tokenisation',()=>{
    for(const snippet of codeSnippets)for(const line of snippet.code.split('\n'))expect(syntaxCells(line).map(cell=>cell.char).join('')).toBe(line);
    expect(syntaxCells('const value = true;')[0].color).toBe('#e9ab00');
  });
  it('uses the optimized Bongz SVG as the single brand logo',()=>{
    expect(site.logo).toBe('/images/logo/bongz-logo.svg');
  });
  it('converges before revealing the website within six seconds',()=>{
    expect(stageAt(3)).toBe('CONNECTING DESIGN & ENGINEERING');
    expect(stageAt(4.5)).toBe('REVEALING IDENTITY');
    expect(introTimeline.revealHeroAt).toBeLessThan(introTimeline.duration);
    expect(introTimeline.duration).toBe(6);
  });
});
