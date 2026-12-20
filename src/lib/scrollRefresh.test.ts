import {it,expect,vi,beforeEach} from 'vitest';
const refresh=vi.hoisted(()=>vi.fn());
vi.mock('gsap/ScrollTrigger',()=>({ScrollTrigger:{refresh}}));
let callbacks:Map<number,FrameRequestCallback>,id:number;
beforeEach(()=>{vi.resetModules();refresh.mockClear();callbacks=new Map();id=0;vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>{callbacks.set(++id,fn);return id});vi.stubGlobal('cancelAnimationFrame',(key:number)=>callbacks.delete(key))});
it('coalesces a font/image notification burst into one global layout refresh',async()=>{const {requestScrollRefresh}=await import('./scrollRefresh');for(let i=0;i<8;i++)requestScrollRefresh({});expect(callbacks.size).toBe(1);callbacks.values().next().value!(0);expect(refresh).toHaveBeenCalledTimes(1)});
it('retains another mounted section notification when one owner unmounts',async()=>{const {requestScrollRefresh,cancelScrollRefresh}=await import('./scrollRefresh');const a={},b={};requestScrollRefresh(a);requestScrollRefresh(b);cancelScrollRefresh(a);callbacks.values().next().value!(0);expect(refresh).toHaveBeenCalledTimes(1)});
it('cancels orphaned refresh work when every requesting owner unmounts',async()=>{const {requestScrollRefresh,cancelScrollRefresh}=await import('./scrollRefresh');const owner={};requestScrollRefresh(owner);cancelScrollRefresh(owner);expect(callbacks.size).toBe(0);expect(refresh).not.toHaveBeenCalled()});
