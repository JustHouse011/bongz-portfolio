import {describe,it,expect} from 'vitest';
import {documentScreenY,placeDocumentAnchor} from './spatialMotion';
describe('Original document-to-world positioning',()=>{
 it('moves by exactly the scroll distance in either direction',()=>{expect([1600,1800,2100,2400].map(s=>documentScreenY(2400,s))).toEqual([800,600,300,0]);expect([2400,2100,1800,1600].map(s=>documentScreenY(2400,s))).toEqual([0,300,600,800])});
 it('uses the original orthographic pixel coordinate conversion',()=>{let actual:number[]=[];const target={set(...v:number[]){actual=v}};placeDocumentAnchor(target,1000,2400,1800,1440,900);expect(actual).toEqual([280,-150,0]);expect(450-actual[1]).toBe(600)});
 it('has no sticky plateau during a full viewport traversal',()=>{for(let i=0;i<7;i++){const scroll=4000-810+i*135;expect(documentScreenY(4000,scroll)).toBe(810-i*135)}});
});
