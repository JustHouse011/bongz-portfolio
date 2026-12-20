import {describe,it,expect} from 'vitest';
import {expertiseStage,morphEase,expertiseDisciplines,expertiseGold} from './expertise';
import {ExpertiseMorphEngine,semanticTracks,alignPath} from '../components/expertise/ExpertiseMorphEngine';
import {spacedVectorPoints,type SampledPath} from '../components/expertise/ExpertisePaths';
import {Path} from 'three';
import {stepPointerSpring} from '../components/expertise/expertiseMotion';
import {expertiseCodeFiles} from './expertise';
import ts from 'typescript';
import originalLogo from '../../public/images/logo/bongz-logo.svg?raw';
const path=(id:string,x=0,role:SampledPath['role']='flow'):SampledPath=>({id,role,points:new Float32Array([x,0,x+1,1,x+2,0]),white:0,guide:0,closed:false});
describe('semantic creative reconstruction',()=>{
 it('uses actual responsive section anchors in both directions',()=>{const anchors=[400,1200,2100,3100,4100,5200,6100];expect(expertiseStage(800,anchors)).toBe(.5);expect(expertiseStage(3100,anchors)).toBe(3);expect(expertiseStage(0,anchors)).toBe(0);expect(expertiseStage(9000,anchors)).toBe(6)});
 it('has bounded reversible structural interpolation',()=>{expect(morphEase(0)).toBe(0);expect(morphEase(1)).toBe(1);expect(morphEase(.5)).toBeCloseTo(.5);const forward=[0,.2,.4,.6,.8,1].map(morphEase);expect([1,.8,.6,.4,.2,0].map(morphEase).reverse()).toEqual(forward)});
 it('matches named semantic paths independently of their array order',()=>{
  const a=path('flow-0'),b=path('flow-1',.2),nextA=path('flow-0',.1),nextB=path('flow-1',.3);
  const tracks=semanticTracks([[a,b],[nextB,nextA]]);expect(tracks[1][0]?.id).toBe(a.id);expect(tracks[1][1]?.id).toBe(b.id);
 });
 it('does not pair unrelated glyphs and tools, or open and closed strokes',()=>{
  const tool=path('pen',0,'tool'),glyph=path('letter',0,'glyph'),closed={...path('pen',0,'tool'),closed:true};
  const tracks=semanticTracks([[tool],[glyph,closed]]);expect(tracks[1][0]).toBeUndefined();expect(tracks[1].filter(Boolean)).toHaveLength(2);
 });
 it('aligns direction for open paths and phase for closed paths',()=>{
  const from=path('flow'),reverse={...from,points:new Float32Array([2,0,1,1,0,0])};expect(Array.from(alignPath(from,reverse).points)).toEqual(Array.from(from.points));
  const loop={...from,closed:true,points:new Float32Array([1,0,0,1,-1,0,0,-1,1,0])};const shifted={...loop,points:new Float32Array([0,-1,-1,0,0,1,1,0,0,-1])};expect(Array.from(alignPath(loop,shifted).points)).toEqual(Array.from(loop.points));
 });
 it('reuses buffers and restores identical geometry after forward/reverse transitions',()=>{
  const engine=new ExpertiseMorphEngine([[path('flow')],[path('flow',.2)],[path('flow',.4)]],3,true);
  const attribute=engine.geometry.getAttribute('aFromStart'),original=Array.from(attribute.array);engine.select(1);expect(Array.from(attribute.array)).not.toEqual(original);engine.select(0);expect(engine.geometry.getAttribute('aFromStart')).toBe(attribute);expect(Array.from(attribute.array)).toEqual(original);expect(engine.geometry.getAttribute('position').count).toBe(12);engine.dispose();
 });
 it('includes the SVG closing edge even when the parser resets its cursor',()=>{
  const rectangle=new Path();rectangle.moveTo(0,0);rectangle.lineTo(10,0);rectangle.lineTo(10,10);rectangle.lineTo(0,10);rectangle.autoClose=true;rectangle.currentPoint.set(0,0);const points=spacedVectorPoints(rectangle,5);expect(points).toHaveLength(5);expect(points[0].equals(points[4])).toBe(true);expect(rectangle.getLength()).toBe(40);
 });
 it('retains the five disciplines and exact authentic SVG gold',()=>{expect(expertiseDisciplines).toHaveLength(5);expect(expertiseGold).toBe('#FFB912');expect(originalLogo).toContain(`fill="${expertiseGold}"`)});
 it('integrates a non-overshooting spring consistently at 30 and 60 FPS',()=>{
  const a=new Float64Array([0,0,0,0]),b=new Float64Array([0,0,0,0]);
  for(let i=0;i<60;i++)stepPointerSpring(a,1,1,1/60);for(let i=0;i<30;i++)stepPointerSpring(b,1,1,1/30);
  expect(a[0]).toBeLessThanOrEqual(1);expect(a[0]).toBeCloseTo(b[0],10);expect(a[0]).toBeGreaterThan(.999);
 });
 it('renders syntactically valid React and TypeScript source in all editor tabs',()=>{
  for(const file of expertiseCodeFiles){const result=ts.transpileModule(file.code,{fileName:file.name,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}});expect(result.diagnostics?.filter(diagnostic=>diagnostic.category===ts.DiagnosticCategory.Error)).toEqual([])}
 });

});
