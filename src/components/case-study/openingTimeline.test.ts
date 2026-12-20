import {describe,expect,it} from 'vitest';
import {elevationPoses,elevationView,openingFrame,openingPoses} from './openingTimeline';
const sizes=[{width:1440,height:900},{width:768,height:1024},{width:390,height:844}];
describe('case study opening',()=>{
 it('starts on the title and ends on the measured drawing',()=>{
  expect(openingFrame(0)).toEqual({title:1,field:1,elevation:0,caption:0,dimensions:0});expect(openingFrame(1)).toEqual({title:0,field:0,elevation:1,caption:1,dimensions:1});
 });
 it('never shows the title and the caption together',()=>{for(let p=0;p<=1;p+=.01){const f=openingFrame(p);expect(Math.min(f.title,f.caption)).toBe(0)}});
 it.each([[1.6,false],[.46,true]])('fits every device without overlap at aspect %s',(aspect,portrait)=>{
  const poses=elevationPoses(sizes,portrait),view=elevationView(sizes,aspect,portrait);
  const boxes=poses.map((p,i)=>({l:p.x-sizes[i].width/2000,r:p.x+sizes[i].width/2000,b:p.y-sizes[i].height/2000,t:p.y+sizes[i].height/2000}));
  boxes.forEach((a,i)=>{expect(Math.max(-a.l,a.r)).toBeLessThan(view*aspect/2);expect(Math.max(-a.b,a.t)).toBeLessThan(view/2);boxes.slice(i+1).forEach(b=>expect(a.r<=b.l||b.r<=a.l||a.b>=b.t||b.b>=a.t).toBe(true))});
 });
 it('is continuous, so scrolling back replays it',()=>{let last=openingPoses(sizes,0,1.6);for(let p=.005;p<=1;p+=.005){const next=openingPoses(sizes,p,1.6);next.poses.forEach((pose,i)=>expect(Math.hypot(pose.x-last.poses[i].x,pose.y-last.poses[i].y)).toBeLessThan(.06));last=next}});
});
