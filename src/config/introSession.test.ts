import {it,expect,vi,afterEach} from 'vitest';
afterEach(()=>vi.unstubAllGlobals());
it('remembers an intro completion even when browser storage is unavailable',async()=>{
 vi.resetModules();vi.stubGlobal('sessionStorage',{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 const session=await import('./introSession');expect(session.hasSeenIntro()).toBe(false);expect(()=>session.rememberIntro()).not.toThrow();expect(session.hasSeenIntro()).toBe(true);
});
it('recognizes the existing session key without adding persistent tracking',async()=>{
 vi.resetModules();const setItem=vi.fn();vi.stubGlobal('sessionStorage',{getItem:(key:string)=>key==='bongani-intro-seen'?'1':null,setItem});
 const session=await import('./introSession');expect(session.hasSeenIntro()).toBe(true);session.rememberIntro();expect(setItem).toHaveBeenCalledWith('bongani-intro-seen','1');
});
