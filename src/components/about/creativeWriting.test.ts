import {describe,it,expect} from 'vitest';
import ts from 'typescript';
import {creativeCode,writingPose,type WritingStroke,type WritingPose} from './creativeWriting';
import {createPortraitGeometry} from './portraitGeometry';
import ridges from './fingerprint-paths.json';
describe('physical creative writing and portrait strips',()=>{
 const strokes:WritingStroke[]=[{points:new Float32Array([10,10,20,10,20,20]),start:0,end:.4,character:0,line:0,column:0,colour:1},{points:new Float32Array([10,40,30,40]),start:.6,end:1,character:2,line:1,column:0,colour:1}];
 const travels=[{from:[10,10] as [number,number],to:[10,10] as [number,number],start:0,end:0},{from:[20,20] as [number,number],to:[10,40] as [number,number],start:.4,end:.6}];
 const sample=(progress:number)=>writingPose(progress,strokes,travels,{x:0,y:0,lift:0,character:0,line:0,column:0,ink:false} as WritingPose);
 it('follows actual ink points, lifting only between disconnected paths',()=>{expect(sample(.2)).toMatchObject({x:20,y:10,ink:true,lift:0});expect(sample(.5)).toMatchObject({x:15,y:25,ink:false,lift:1});expect(sample(.8)).toMatchObject({x:20,y:40,ink:true,line:1})});
 it('reverses exactly without history or an independent typing clock',()=>{const values=[0,.1,.3,.5,.7,.9,1];expect(values.map(sample)).toEqual(values.slice().reverse().map(sample).reverse())});
 it('uses valid genuine TypeScript',()=>{const output=ts.transpileModule(creativeCode,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022}});expect(output.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error)).toEqual([]);expect(creativeCode).toContain('Object.values(mind).join(" + ")')});
 it('duplicates strip boundaries so no triangle bridges independent photographic segments',()=>{const geometry=createPortraitGeometry(false),bands=geometry.getAttribute('aPhotoBand'),indices=geometry.getIndex()!;for(let i=0;i<indices.count;i+=3){const band=bands.getX(indices.getX(i));expect(bands.getX(indices.getX(i+1))).toBe(band);expect(bands.getX(indices.getX(i+2))).toBe(band)}expect(new Set(Array.from(bands.array)).size).toBe(18);geometry.dispose()});
 it('retains independent asymmetric cubic ridges and authored bifurcations',()=>{expect(ridges.length).toBeGreaterThan(60);expect(ridges.filter(p=>p.id.startsWith('bifurcation')).length).toBe(4);expect(ridges.every(p=>p.d.startsWith('M')&&p.d.includes('C')&&!/[Aa]/.test(p.d))).toBe(true);for(const p of ridges)expect((p.d.match(/M/g)||[]).length).toBe(1)});
});
