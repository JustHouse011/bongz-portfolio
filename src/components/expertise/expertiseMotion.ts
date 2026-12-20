/** Exact critically damped spring integration, stable at different frame rates. */
export function stepPointerSpring(state:Float64Array,targetX:number,targetY:number,seconds:number){
 const omega=15,dt=Math.max(0,Math.min(.1,seconds)),decay=Math.exp(-omega*dt);
 for(let axis=0;axis<2;axis++){
  const target=axis===0?targetX:targetY,offset=state[axis]-target,velocity=state[axis+2],step=(velocity+omega*offset)*dt;
  state[axis]=target+(offset+step)*decay;state[axis+2]=(velocity-omega*step)*decay;
 }
}
