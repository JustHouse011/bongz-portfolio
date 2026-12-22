import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react';
import gsap from 'gsap';
import {useMedia,useSeen} from '../../components/case-study/scenes/sceneHooks';
import {useChapterJump} from '../../components/case-study/useChapterJump';
import {useSmoothScroll} from '../../providers/SmoothScrollProvider';
import {brand,picture,pictureSet} from './storyFiles';
import {demoUrl,figmaKey} from './prototype';
import story from './story.json';
import './crm.css';
/**
 * The study's scenes (storyboard approved in Phase 13.4, arranged into the Phase 13.7 editorial structure). Every picture is a
 * capture of the running CRM (`app-…`), an export of the Figma reconstruction (`fig-…`, `lib-…`) or a capture of the isolated
 * portfolio demo (`demo-…`). With reduced motion each scene shows its finished state, without scrolling stages.
 */
const still='(prefers-reduced-motion: reduce)';
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p:number,a:number,b:number)=>clamp((p-a)/(b-a));
const smooth=(t:number)=>t*t*(3-2*t);

function Img({id,alt,width=1440,height=900,sizes='(max-width: 760px) 92vw, 900px',className,eager}:{id:string;alt:string;width?:number;height?:number;sizes?:string;className?:string;eager?:boolean}){
 return <img className={className} src={picture(id)} srcSet={pictureSet(id,width)} sizes={sizes} width={width} height={height} alt={alt} loading={eager?'eager':'lazy'} decoding="async"/>;
}
/** A link to the picture at full resolution, for reading the small interface text. */
const Full=({id,label}:{id:string;label:string})=><a className="crm-full" href={picture(id)} target="_blank" rel="noopener">{label}<span className="crm-sr"> (opens the full-size picture in a new tab)</span></a>;

/** Progress through a tall scene whose stage stays on screen. Runs on the shared ticker only while the scene is near. */
function useStage(ref:React.RefObject<HTMLElement|null>,reduced:boolean,draw:(p:number)=>void){
 const latest=useRef(draw);useEffect(()=>{latest.current=draw});
 useEffect(()=>{
  const element=ref.current!;if(reduced)return;
  let last=-1,running=false;
  const tick=()=>{const r=element.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-innerHeight));if(Math.abs(p-last)<.0005)return;last=p;latest.current(p)};
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting===running)return;running=entry.isIntersecting;if(running)gsap.ticker.add(tick);else gsap.ticker.remove(tick)},{rootMargin:'20% 0px'});
  tick();observer.observe(element);return()=>{observer.disconnect();gsap.ticker.remove(tick)};
 },[ref,reduced]);
}
/**
 * Moves the page to a point inside a tall scene, so a step can be chosen with a key or a tap as well as by scrolling.
 * As in useChapterJump, the place is measured again on arrival, because smooth scrolling can start from a remembered position.
 */
function useStageJump(ref:React.RefObject<HTMLElement|null>){
 const {scrollTo}=useSmoothScroll();
 return (p:number)=>{
  const place=()=>{const element=ref.current!;return Math.round(element.getBoundingClientRect().top+scrollY+(element.offsetHeight-innerHeight)*p)};
  scrollTo(place(),{onComplete:()=>{const again=place();if(Math.abs(again-scrollY)>1)scrollTo(again,{immediate:true})}});
 };
}
const Kicker=({children}:{children:ReactNode})=><p className="crm-kicker">{children}</p>;

/* 02 · Enterprise complexity: two organisations, one application, the verified modules. */
const modules=['Overview','Inbox','Live Visitors','Tickets','Customers · Contacts','Accounts · Orders','Applications · Enquiries','Complaints · Returns','Products','Knowledge base','Agents & Departments','Reports & Analytics','Settings · Integrations','Platform Administration'];
export function ComplexityScene(){
 const ref=useRef<HTMLDivElement>(null),seen=useSeen(ref),reduced=useMedia(still),phone=useMedia('(max-width: 700px)');
 const cols=phone?2:7,w=phone?560:158,gap=phone?20:10,width=phone?1160:1200;
 const place=(i:number)=>{const col=i%cols,row=Math.floor(i/cols);return{x:12+col*(w+gap),y:330+row*(phone?84:92)}};
 const height=phone?330+Math.ceil(modules.length/cols)*84+120:620;
 return <div ref={ref} className="crm-eco" data-in={seen||reduced||undefined}>
  <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="crm-eco-title">
   <title id="crm-eco-title">Two organisations connect to one CRM application, which serves {modules.length} module groups. Backend services and production sign-in are not connected in this build.</title>
   <g className="crm-eco-lines">
    <path pathLength={1} d={`M${width/2-220} 76 C${width/2-220} 130 ${width/2} 120 ${width/2} 170`}/><path pathLength={1} d={`M${width/2+220} 76 C${width/2+220} 130 ${width/2} 120 ${width/2} 170`}/>
    {modules.map((m,i)=>{const {x,y}=place(i);return <path key={m} pathLength={1} style={{'--d':`${.5+i*.04}s`} as CSSProperties} d={`M${width/2} 234 C${width/2} ${y-50} ${x+w/2} ${y-50} ${x+w/2} ${y}`}/>})}
   </g>
   <g className="crm-eco-node" style={{'--d':'.1s'} as CSSProperties} transform={`translate(${width/2-350} 20)`}><rect width="260" height="56" rx="28" fill="#652d8d"/><image href={brand('enl')} x="74" y="12" width="112" height="32"/></g>
   <g className="crm-eco-node" style={{'--d':'.2s'} as CSSProperties} transform={`translate(${width/2+90} 20)`}><rect width="260" height="56" rx="28" fill="#933f98"/><image href={brand('qalo')} x="94" y="10" width="72" height="36"/></g>
   <g className="crm-eco-node crm-eco-core" style={{'--d':'.35s'} as CSSProperties} transform={`translate(${width/2-130} 170)`}><rect width="260" height="64" rx="12"/><text x="130" y="30">One CRM application</text><text className="crm-eco-small" x="130" y="49">shared shell · workspaces · roles</text></g>
   {modules.map((m,i)=>{const {x,y}=place(i);return <g key={m} className="crm-eco-node crm-eco-mod" style={{'--d':`${.5+i*.05}s`} as CSSProperties} transform={`translate(${x} ${y})`}><rect width={w} height="52" rx="10"/><text x={w/2} y="31">{m}</text></g>})}
   <g className="crm-eco-node crm-eco-off" style={{'--d':'1.2s'} as CSSProperties} transform={`translate(${width-340} ${height-80})`}><rect width="320" height="60" rx="10"/><text x="160" y="27">Not connected in this build</text><text className="crm-eco-small" x="160" y="45">backend services · production sign-in</text></g>
  </svg>
  <dl className="crm-facts">
   <div><dt>2</dt><dd>organisational workspaces</dd></div>
   <div><dt>20 · 19</dt><dd>destinations, eNL · Qalo</dd></div>
   <div><dt>4</dt><dd>roles, 6 permission levels</dd></div>
   <div><dt>1</dt><dd>shared application shell</dd></div>
  </dl>
 </div>;
}

/* 03 · Design meets engineering: the five links of the chain, each with its evidence. */
export function ChainScene(){
 const ref=useRef<HTMLOListElement>(null),seen=useSeen(ref),reduced=useMedia(still);
 return <ol ref={ref} className="crm-chain" data-in={seen||reduced||undefined} aria-label="From structure to tested software">
  <li><Kicker>UX architecture</Kicker><p>Module structure, role-dependent navigation, entry.</p><Img id="app-platform-workspace" alt="Workspace access in Platform Administration, running app" sizes="(max-width: 760px) 92vw, 220px"/></li>
  <li><Kicker>Interface design</Kicker><p>Two identities on one geometry.</p><Img id="fig-enl-product-drawer" alt="A banking product in a fly-out drawer, Figma reconstruction" sizes="(max-width: 760px) 92vw, 220px"/></li>
  <li><Kicker>Component architecture</Kicker><p>Shared controls, documented as 122 component sets.</p><Img id="lib-buttons" width={1600} height={671} alt="The button library board, Figma reconstruction" sizes="(max-width: 760px) 92vw, 220px"/></li>
  <li><Kicker>Frontend implementation</Kicker><p>React and TypeScript, one permission model.</p><pre className="crm-code" role="region" tabIndex={0} aria-label="Code excerpt from lib/identityPreview.ts">{`// lib/identityPreview.ts
if (['/team', '/reports']
  .includes(path))
  return 'manage-support'`}</pre></li>
  <li><Kicker>Engineering validation</Kicker><p>Browser regression across roles, workspaces and layouts.</p><p className="crm-big">216<small>browser tests passed · 6 skipped</small></p></li>
 </ol>;
}

/* 04 · Four roles: real menus, the permission matrix, and what a restricted page looks like. */
const matrix:[string,boolean[]][]=[
 ['View: overview, workspace information',[true,true,true,true]],
 ['Reply: inbox, tickets, visitors, records',[true,true,true,false]],
 ['Manage support: agents & departments, reports',[true,true,false,false]],
 ['Manage workspace: settings, integrations, widget, AI Assist, automations',[true,false,false,false]],
 ['Manage members',[true,false,false,false]],
 ['Manage platform: Platform Administration',[true,false,false,false]],
];
const roles=[
 {name:'Administrator',count:'20',where:'eNL · 19 Qalo',text:'Runs the platform. Every workspace, people, roles and workspace access. Can switch workspace.',id:'app-enl-overview',alt:'The Administrator menu in the eNL workspace, running app'},
 {name:'Supervisor',count:'15',where:'eNL',text:'Leads a support team: conversations, tickets, agents and departments, reports. No workspace settings.',id:'app-role-supervisor',alt:'The Supervisor menu in the eNL workspace, running app'},
 {name:'Support Agent',count:'12',where:'Qalo',text:'Serves customers: inbox, take over, reply, resolve, tickets, transfer own conversations.',id:'app-role-agent',alt:'The Support Agent menu in the Qalo workspace, running app'},
 {name:'Viewer',count:'2',where:'Qalo · demo',text:'Read-only overview for audit. Cannot reply, transfer or change records. Shown in the portfolio demo’s Demo Viewer; the original data had none.',id:'demo-qalo-viewer',alt:'The Viewer menu in the Qalo workspace, isolated portfolio demo'},
];
export function RolesScene(){
 const ref=useRef<HTMLDivElement>(null),seen=useSeen(ref),reduced=useMedia(still);
 return <div ref={ref} className="crm-roles" data-in={seen||reduced||undefined}>
  <ul className="crm-role-cards">{roles.map(r=><li key={r.name}>
   <Kicker>{r.name}</Kicker><p className="crm-count">{r.count}<small>{r.where}</small></p><p>{r.text}</p>
   <div className="crm-side" role="img" aria-label={r.alt} style={{backgroundImage:`url(${picture(r.id,true)})`}}/>
  </li>)}</ul>
  <div className="crm-matrix" role="region" aria-label="Permission matrix" tabIndex={0}><table>
   <caption className="crm-sr">Which permission levels each role has</caption>
   <thead><tr><th scope="col">Permission level</th>{roles.map(r=><th key={r.name} scope="col">{r.name}</th>)}</tr></thead>
   <tbody>{matrix.map(([level,has],i)=><tr key={level} style={{'--d':`${.05+i*.1}s`} as CSSProperties}><th scope="row">{level}</th>{has.map((y,k)=><td key={k} data-y={y||undefined}>{y?<><span aria-hidden="true">●</span><span className="crm-sr">Yes</span></>:<><span aria-hidden="true">–</span><span className="crm-sr">No</span></>}</td>)}</tr>)}</tbody>
  </table></div>
  <div className="crm-blocked">
   <figure><Img id="app-role-agent-blocked" alt="The Access unavailable page shown to a Support Agent opening Reports, running app"/><figcaption>A Support Agent opening Reports sees “Access unavailable” and a way back to their own overview.</figcaption></figure>
   <div><h4>These rules shape the interface.</h4><p>They decide what each role sees and can do, from one definition, and the browser suite tests them for every role.</p></div>
  </div>
 </div>;
}

/* 05 · Multi-workspace transformation: the same geometry, two identities. Buttons, a slider and numbered marks, by key, touch or pointer. */
const traits:[string,ReactNode,ReactNode,number,number][]=[
 ['Logo and artwork','eNL Mutual Bank wordmark','Qalo Ya Afrika logo',6.6,6.9],
 ['Workspace switcher','eNL Mutual Bank','Qalo Ya Afrika',9.7,14.2],
 ['Primary colour',<><i className="crm-sw" style={{background:'#652d8d'}}/>#652D8D</>,<><i className="crm-sw" style={{background:'#933f98'}}/>#933F98 with mint #8CCDAB</>,24,50],
 ['Vocabulary','Customers','Contacts & organisations',8,39.3],
 ['Modules','Accounts & Transactions · Applications & Enquiries · Support Tickets · Complaints & Disputes · Banking Products','Orders & products · Enquiries · Tickets · Returns & Refunds',8,50],
 ['Scope filters','Support department','Department · Business area',34,13.2],
 ['Page title','eNL support dashboard','Support overview',26,25],
 ['Menu, Administrator','20 destinations','19 destinations',6,78],
];
// The study alternates dark and light chapters. The shared header's dark scrim turns into a grey band over a light chapter,
// so while a light chapter sits under the header the page is marked and crm.css applies the About page's approved light
// treatment. Mounted once with the first product scene, which is present for the whole page; the mark is removed on leaving.
export function WorkspaceScene(){
 const [cut,setCut]=useState(100),[drag,setDrag]=useState(false),[active,setActive]=useState(-1),ws=cut<50?'qalo':'enl',narrow=useMedia('(max-width: 520px)');
 const choose=(next:'enl'|'qalo')=>setCut(next==='enl'?100:0);
 return <div className="crm-ws" data-ws={ws}>
  <h3 className="crm-scene-title">One structure. Two identities.</h3>
  <div className="crm-ws-grid">
   <div>
    <div className="crm-switch" role="group" aria-label="Workspace">
     <button type="button" aria-pressed={ws==='enl'} onClick={()=>choose('enl')}><img src={brand('enl')} alt="" width="64" height="18"/>eNL Mutual Bank</button>
     <button type="button" aria-pressed={ws==='qalo'} onClick={()=>choose('qalo')}><img src={brand('qalo')} alt="" width="40" height="20"/>Qalo Ya Afrika</button>
    </div>
    <div className="crm-ws-stage" data-drag={drag||undefined} style={{'--cut':`${cut}%`} as CSSProperties}>
     <Img id="fig-enl-overview" alt="The eNL workspace overview, Figma reconstruction"/>
     {/* Eager: clipped to nothing until Qalo is chosen, a lazy picture would never be fetched and the wipe would reveal a blank. */}
     <Img eager id="fig-qalo-overview" className="crm-ws-q" alt={ws==='qalo'?'The Qalo workspace overview, Figma reconstruction':''}/>
     <i className="crm-seam" aria-hidden="true"/>
     {/* On a narrow screen the eight points crowd within a few pixels of each other, too close to press reliably (axe:
         target-size). There they are numbered labels only, and the list beside the picture carries every trait. */}
     {traits.map(([name,,,x,y],i)=>narrow?<span key={name} className="crm-hot" style={{left:`${x}%`,top:`${y}%`}} aria-hidden="true">{i+1}</span>:<button key={name} type="button" className="crm-hot" style={{left:`${x}%`,top:`${y}%`}} aria-label={`${i+1}: ${name}`} aria-expanded={active===i} aria-controls={`crm-trait-${i}`} onClick={()=>setActive(active===i?-1:i)}>{i+1}</button>)}
    </div>
    <label className="crm-wipe">Compare by hand: wipe between the two workspaces
     <input type="range" min={0} max={100} value={cut} onChange={e=>{setCut(+e.target.value)}} onPointerDown={()=>setDrag(true)} onPointerUp={()=>setDrag(false)} onKeyDown={()=>setDrag(true)} onKeyUp={()=>setDrag(false)} aria-valuetext={`${Math.round(cut)}% eNL`}/></label>
   </div>
   <div>
    <dl className="crm-traits" aria-live="polite">{traits.map(([name,enl,qalo],i)=><div key={name} id={`crm-trait-${i}`} data-on={active===i||undefined}><dt>{i+1} · {name}</dt><dd>{ws==='enl'?enl:qalo}</dd></div>)}</dl>
    <p className="crm-tags"><span>Same shell</span><span>Same components</span><span>Same routes</span><span>Same permission model</span></p>
    <p className="crm-note">Switching changes the interface context. Which workspaces a person may open is decided by their memberships.</p>
   </div>
  </div>
 </div>;
}

/* 06 · Information architecture: entry, then the destinations the Overview leads to. */
const branches:[string,string][]=[
 ['Operations','Overview · Inbox · Live Visitors'],
 ['Work','Customers/Contacts · Accounts (eNL) · Applications/Enquiries · Tickets · Complaints (eNL) · Returns (Qalo)'],
 ['Products','Banking Products (eNL) · Orders & products (Qalo) · Knowledge base'],
 ['Management','Agents & Departments · Reports & Analytics · Workspaces · Activities · Feedback'],
 ['Configuration','Integrations · Settings · Automations · AI Assist · Chat widget'],
 ['Profile menu','My Profile · Security · My Access · Preferences · Platform Administration (Administrator) · Sign Out'],
];
export function IaTreeScene(){
 return <figure className="crm-ia">
  <div className="crm-ia-entry"><p className="crm-kicker">Entry</p><ul><li><code>/enl/signin</code></li><li><code>/qalo/signin</code></li><li><code>forgot-password</code></li></ul></div>
  <div className="crm-ia-step" aria-hidden="true">→</div>
  <div className="crm-ia-code"><p className="crm-kicker">Then</p><p>One-time code</p></div>
  <div className="crm-ia-step" aria-hidden="true">→</div>
  <div className="crm-ia-hub"><p className="crm-kicker">Lands on</p><p>Overview</p></div>
  <ul className="crm-ia-branches">{branches.map(([t,x])=><li key={t}><b>{t}</b><span>{x}</span></li>)}</ul>
  <figcaption>The information architecture, from the source routes. Configuration and platform areas appear only for the roles allowed to use them.</figcaption>
 </figure>;
}

/* 06 · Architecture: the layers every request passes through. */
const layers:[string,string,ReactNode[]][]=[
 ['Entry','Per-workspace sign-in',[<code key="e">/enl/signin</code>,<code key="q">/qalo/signin</code>,'branded artwork and copy per organisation']],
 ['Workspace context','Who, and where',['active workspace','brand: logo, colour, artwork','vocabulary','module set','workspace switcher']],
 ['Identity and capabilities','What this person may do',['role','memberships per workspace',<code key="c">canInWorkspace</code>,<code key="r">routeCapability</code>]],
 ['Application shell','One frame for everything',['sidebar navigation, filtered by role','top bar: search, theme, notifications, presence','restricted-page state']],
 ['Operational modules','Same routes, contextual content',['Overview','Inbox','Live Visitors','Tickets','eNL: Accounts · Applications · Complaints · Banking Products','Qalo: Contacts · Orders & products · Enquiries · Returns','Agents & Departments','Reports','Platform Administration']],
 ['Shared components','One interaction language',['buttons','fields','tabs','dialogs','fly-outs','cards','tables','charts','status']],
 ['Demonstration data','Held in the browser',['workspace store in local storage','no backend connected in this build']],
];
export function ArchitectureScene(){
 const ref=useRef<HTMLOListElement>(null),seen=useSeen(ref),reduced=useMedia(still);
 return <ol ref={ref} className="crm-arch" data-in={seen||reduced||undefined} aria-label="Application architecture, from entry to data">
  {layers.map(([k,h,chips],i)=><li key={k} style={{'--d':`${i*.1}s`} as CSSProperties}><div><Kicker>{k}</Kicker><h3>{h}</h3></div><ul>{chips.map((c,j)=><li key={j}>{c}</li>)}</ul></li>)}
 </ol>;
}

/* 07 · Dashboard assembly: the eNL overview taken apart into its documented layers, then put back together by scrolling. */
const plateLayers:[string,number,number,number,number,number][]=[
 ['Application shell · sidebar',12,12,256,876,40],['Workspace switcher',30,106,222,50,150],['Top bar · search, theme, notifications, presence',280,12,1148,66,90],
 ['Scope bar · department filter',280,88,1148,62,70],['Page header · date range, export',300,170,650,145,110],['Featured metric card',304,358,263,174,220],
 ['Metric cards',583,358,821,174,170],['Summary tiles',304,556,1100,86,130],['Area chart',304,665,1100,223,80],
];
function assemble(plate:HTMLElement,p:number,phone:boolean){
 const e=1-smooth(seg(p,.12,.82)),k=plate.offsetWidth/1000;
 plate.style.transform=`rotateX(${e*(phone?48:56)}deg) rotateZ(${e*-32}deg) scale(${1-e*.22}) translateY(${e*-4}%)`;
 plate.style.setProperty('--e',String(e));
 plate.querySelectorAll<HTMLElement>('.crm-ly').forEach((d,i)=>{d.style.transform=`translateZ(${e*plateLayers[i][5]*k*1.6}px)`;d.style.setProperty('--lab',String(clamp(e*2.2-.5)))});
}
export function AssemblyScene(){
 const reduced=useMedia(still),phone=useMedia('(max-width: 700px)'),scene=useRef<HTMLDivElement>(null),plate=useRef<HTMLDivElement>(null);
 useStage(scene,reduced,p=>assemble(plate.current!,p,phone));
 // Reduced motion: one still, taken apart part-way, so the layers can be read without movement.
 useEffect(()=>{if(reduced)assemble(plate.current!,.42,phone)},[reduced,phone]);
 const url=picture('fig-enl-overview');
 return <div ref={scene} className="crm-sticky crm-asm" data-still={reduced||undefined}>
  <div className="crm-stage">
   <div className="crm-stage-head"><h3 className="crm-scene-title">The dashboard, assembled.</h3><p className="crm-note">Every layer is a documented component. Emphasis follows importance; nothing is decorative.</p></div>
   <div className="crm-asm-view"><div ref={plate} className="crm-plate" role="img" aria-label={`The eNL overview taken apart into nine documented layers: ${plateLayers.map(l=>l[0]).join('; ')}.`}>
    <div className="crm-plate-base" style={{backgroundImage:`url(${url})`}}/>
    {plateLayers.map(([name,x,y,w,h])=><div key={name} className="crm-ly" style={{left:`${x/14.4}%`,top:`${y/9}%`,width:`${w/14.4}%`,height:`${h/9}%`,backgroundImage:`url(${url})`,backgroundSize:`${1440/w*100}% ${900/h*100}%`,backgroundPosition:`${x/(1440-w)*100}% ${y/(900-h)*100}%`}}><i>{name}</i></div>)}
   </div></div>
  </div>
 </div>;
}

/* 08 · The inbox journey: select, take over, transfer, choose, transferred, ticket. Real states from the reconstruction and the app. */
const journey=[
 {t:'Select a conversation',x:'A customer writes in. The conversation waits in a shared queue; selecting it shows the thread with the customer’s details beside it.',id:'fig-enl-conversation',src:'Figma'},
 {t:'Take over',x:'The virtual assistant hands over to a person. The conversation is now assigned to you.',id:'fig-enl-taken-over',src:'Figma'},
 {t:'Transfer',x:'If a colleague should help, Transfer Chat lists only the agents allowed to receive it.',id:'app-enl-transfer',src:'Running app'},
 {t:'Choose a colleague',x:'The confirm button stays disabled until a person is chosen.',id:'fig-enl-agent-chosen',src:'Figma'},
 {t:'Transferred',x:'“Conversation transferred successfully.” It moves to their queue with its history.',id:'fig-enl-transferred',src:'Figma'},
 {t:'Carry it into a ticket',x:'Create Ticket keeps the conversation’s context with the new ticket.',id:'fig-enl-ticket-created',src:'Figma'},
];
export function JourneyScene(){
 const reduced=useMedia(still),scene=useRef<HTMLDivElement>(null),[step,setStep]=useState(0),jump=useStageJump(scene);
 useStage(scene,reduced,p=>setStep(Math.min(5,Math.floor(seg(p,.04,.96)*6))));
 const go=(k:number)=>{if(reduced)setStep(k);else jump(((k+.5)/6)*.92+.04)};
 return <div ref={scene} className="crm-sticky crm-jr" data-still={reduced||undefined}>
  <div className="crm-stage"><div className="crm-jr-grid">
   <div>
    <h3 className="crm-scene-title">From a customer’s message to the right person.</h3>
    <ol className="crm-jr-steps">{journey.map((s,k)=><li key={s.t}><button type="button" aria-current={k===step?'step':undefined} onClick={()=>go(k)}><i aria-hidden="true">{String(k+1).padStart(2,'0')}</i><b>{s.t}</b><span>{s.x}</span></button></li>)}</ol>
    <div className="crm-bar" aria-hidden="true"><i style={{width:`${(step+1)/6*100}%`}}/></div>
   </div>
   <div className="crm-jr-view" aria-live="polite">{journey.map((s,k)=><figure key={s.id} data-on={k===step||undefined} aria-hidden={k!==step}>
    <Img id={s.id} alt={`${s.t}: ${s.src==='Figma'?'Figma reconstruction':'running app'}`}/><figcaption>{s.src}</figcaption></figure>)}</div>
  </div></div>
 </div>;
}

/* 09 · The workflows that shaped the modules, one decision each. */
const gallery=[
 {k:'Tickets',h:'Structure for issues',x:'The queue and the selected ticket sit side by side: status, priority, assignee, category and department, with the original conversation’s context kept.',id:'app-enl-tickets',alt:'eNL support tickets, running app'},
 {k:'Live Visitors',h:'Built to fail honestly',x:'Loading, “Visitor data unavailable” with Reconnect, and “not recorded” instead of zero. In this demonstration the activity is simulated.',id:'app-enl-visitors',alt:'Live Visitors, running app'},
 {k:'Banking Products',h:'Editing in context',x:'Each product opens in a fly-out, so editing never loses the catalogue behind it.',id:'fig-enl-product-drawer',alt:'A banking product drawer, Figma reconstruction'},
 {k:'Users and access',h:'Clarity without oversimplifying',x:'Role, workspace access and account status in one place; platform-wide administration kept separate for Administrators.',id:'fig-enl-roles-access',alt:'Edit agent, roles and access, Figma reconstruction'},
 {k:'Reports',h:'Patterns, not decoration',x:'Summary figures above charts; each headline opens its detail, and the page explains figures that could look contradictory.',id:'app-enl-reports',alt:'eNL reports, running app'},
 {k:'Qalo operations',h:'Shared patterns, distinct operations',x:'The implemented orders and products screens reuse the queue, detail and fly-out patterns. These modules are part of the delivered interface, not a definition of Qalo’s broader mission.',id:'app-qalo-retail',alt:'Qalo orders and products, running app'},
];
export function GalleryScene(){
 const list=useRef<HTMLUListElement>(null),move=(d:number)=>{const l=list.current!,item=l.firstElementChild as HTMLElement;l.scrollBy({left:d*(item.offsetWidth+16),behavior:matchMedia(still).matches?'auto':'smooth'})};
 return <div className="crm-gal">
  <ul ref={list} className="crm-gal-list" tabIndex={0} aria-label="Workflow gallery. Scroll sideways, or use the buttons below." data-lenis-prevent-wheel="">{gallery.map(g=><li key={g.k}>
   <Img id={g.id} alt={g.alt} sizes="(max-width: 760px) 84vw, 560px"/>
   <div><Kicker>{g.k}</Kicker><h4>{g.h}</h4><p>{g.x}</p><Full id={g.id} label="View full size"/></div>
  </li>)}</ul>
  <div className="crm-gal-nav"><button type="button" onClick={()=>move(-1)} aria-label="Previous workflow"><span aria-hidden="true">←</span></button><button type="button" onClick={()=>move(1)} aria-label="Next workflow"><span aria-hidden="true">→</span></button></div>
 </div>;
}

/* 10 · Glass with an operational purpose: the measured values of the light and dark themes, layer by layer. */
const glassValues={light:{fill:'rgba(255,255,255,.58)',border:'rgba(83,103,99,.18)',edge:'rgba(255,255,255,.94)',shadow:'0 8px 28px rgba(48,58,64,.08)',solid:'#f6f8fa'},dark:{fill:'rgba(24,20,32,.58)',border:'rgba(209,226,222,.18)',edge:'rgba(230,243,237,.29)',shadow:'0 8px 24px rgba(5,12,13,.16)',solid:'#25282f'}};
function explode(stack:HTMLElement,p:number,phone:boolean){
 const e=Math.sin(Math.PI*smooth(seg(p,.05,.95)));
 stack.style.transform=`rotateX(${e*58}deg) rotateZ(${e*-24}deg) scale(${1-e*(phone?.25:.12)})`;
 [...stack.children].forEach((l,i)=>{(l as HTMLElement).style.transform=`translateZ(${e*i*(phone?46:70)}px)`;(l as HTMLElement).style.setProperty('--lab',String(clamp(e*2-.4)))});
}
export function GlassScene(){
 const reduced=useMedia(still),phone=useMedia('(max-width: 700px)'),scene=useRef<HTMLDivElement>(null),stack=useRef<HTMLDivElement>(null),[ws,setWs]=useState<'enl'|'qalo'>('enl'),[theme,setTheme]=useState<'light'|'dark'>('light'),v=glassValues[theme];
 useStage(scene,reduced,p=>explode(stack.current!,p,phone));
 useEffect(()=>{if(reduced)explode(stack.current!,.3,phone)},[reduced,phone]);
 return <div ref={scene} className="crm-sticky crm-glass" data-still={reduced||undefined} data-ws={ws} data-theme={theme} style={{'--g-fill':v.fill,'--g-border':v.border,'--g-edge':v.edge,'--g-shadow':v.shadow,'--g-solid':v.solid} as CSSProperties}>
  <div className="crm-stage"><div className="crm-glass-grid">
   <div>
    <h3 className="crm-scene-title">Glass with an operational purpose.</h3>
    <p className="crm-note">Translucency gives depth and keeps the brand light visible, while text always sits on a near-opaque surface. Every glass layer has a solid fallback.</p>
    <dl className="crm-glass-values">
     <div><dt>Surface</dt><dd><code>{v.fill}</code></dd></div><div><dt>Blur</dt><dd><code>blur(20px) saturate(130%)</code></dd></div>
     <div><dt>Border</dt><dd><code>{v.border}</code>, top edge <code>{v.edge}</code></dd></div><div><dt>Shadow</dt><dd><code>{v.shadow}</code></dd></div>
     <div><dt>Fallback</dt><dd><code>{v.solid}</code> without backdrop blur</dd></div><div><dt>Radius</dt><dd><code>12px</code> shell panels</dd></div>
    </dl>
    <div className="crm-toggles">
     <div role="group" aria-label="Workspace"><button type="button" aria-pressed={ws==='enl'} onClick={()=>setWs('enl')}>eNL</button><button type="button" aria-pressed={ws==='qalo'} onClick={()=>setWs('qalo')}>Qalo</button></div>
     <div role="group" aria-label="Theme"><button type="button" aria-pressed={theme==='light'} onClick={()=>setTheme('light')}>Light</button><button type="button" aria-pressed={theme==='dark'} onClick={()=>setTheme('dark')}>Dark</button></div>
    </div>
   </div>
   <div className="crm-glass-3d" role="img" aria-label={`Five layers of a ${theme} ${ws==='enl'?'eNL':'Qalo'} glass card: workspace light, translucent surface with blur, border and light edge, soft shadow, then type and content.`}>
    <div ref={stack} className="crm-glass-stack">
     <div className="crm-gl crm-gl1"><i>1 · Workspace light</i></div><div className="crm-gl crm-gl2"><i>2 · Translucent surface + blur</i></div>
     <div className="crm-gl crm-gl3"><i>3 · Border and light edge</i></div><div className="crm-gl crm-gl4"><i>4 · Soft shadow</i></div>
     <div className="crm-gl crm-gl5"><i>5 · Type and content</i><b>Open conversations</b><strong>16</strong><small>Inter · heading ink from the workspace theme</small></div>
    </div>
   </div>
  </div></div>
 </div>;
}

/* 11 · One design system for two experiences: counts, the variable pipeline, palettes and every library board. */
const boards:[string,string,number][]=[['Application shell','lib-application-shell',2801],['Fields','lib-fields',1545],['Tabs and paging','lib-tabs-and-paging',909],['Dashboard cards','lib-dashboard-cards',1803],['Charts','lib-charts',1686],['Conversations','lib-conversations',1809],['Tickets and cases','lib-tickets-and-cases',2807],['People and access','lib-people-and-access',4000],['Status and identity','lib-status-and-identity',648],['Buttons','lib-buttons',671]];
const states=['Default','Hover','Focus','Current','Current focus','Disabled','Off / On','Selected','Open','Resolved','Active / Inactive','Online · In chat'];
export function DesignSystemScene(){
 const [tab,setTab]=useState(0),tabs=useRef<(HTMLButtonElement|null)[]>([]),view=useRef<HTMLDivElement>(null);
 const pick=(i:number,focus=false)=>{setTab(i);if(view.current)view.current.scrollTop=0;if(focus)tabs.current[i]?.focus()};
 const keys=(e:KeyboardEvent)=>{const n=boards.length,to={ArrowRight:tab+1,ArrowDown:tab+1,ArrowLeft:tab-1,ArrowUp:tab-1,Home:0,End:n-1}[e.key];if(to===undefined)return;e.preventDefault();pick((to+n)%n,true)};
 const [name,id,height]=boards[tab];
 return <div className="crm-ds">
  <dl className="crm-stats">
   <div><dt>457</dt><dd>variables · 6 collections</dd></div><div><dt>56</dt><dd>text styles</dd></div><div><dt>33</dt><dd>effect styles</dd></div>
   <div><dt>24</dt><dd>colour and light styles</dd></div><div><dt>122</dt><dd>component sets</dd></div><div><dt>603</dt><dd>variants</dd></div>
  </dl>
  <ol className="crm-pipe" aria-label="From variables to screens">
   <li><b>Primitives</b><p>138 colours · 71 dimensions, the spacing and sizing scale</p></li>
   <li><b>Semantic</b><p>62 names in four matching workspace collections: 14 shared, 48 change</p><p className="crm-ws-chips"><span style={{background:'#652d8d'}}>eNL light</span><span style={{background:'#2a1440'}}>eNL dark</span><span style={{background:'#933f98'}}>Qalo light</span><span style={{background:'#3b1a3d'}}>Qalo dark</span></p></li>
   <li><b>Styles</b><p>Typography, effects, background lights, 3 layout grids</p></li>
   <li><b>Components</b><p>122 sets · 47 with state variants · 40 react to hover</p></li>
   <li><b>Screens</b><p>221 screens, 109 overlays and 62 journey steps across desktop, tablet and phone</p></li>
  </ol>
  <div className="crm-palettes">
   <div><Kicker>eNL Mutual Bank · measured</Kicker><ul>{[['#652D8D','primary'],['#7028A7','accent'],['#512270','hover'],['#202640','heading'],['#B59BD3','soft']].map(([c,l])=><li key={c} style={{'--c':c} as CSSProperties}><code>{c}</code> {l}</li>)}</ul></div>
   <div><Kicker>Qalo Ya Afrika · theme.css</Kicker><ul>{[['#933F98','purple'],['#8CCDAB','mint'],['#3EAD53','green'],['#FBBF16','yellow'],['#DE752E','orange']].map(([c,l])=><li key={c} style={{'--c':c} as CSSProperties}><code>{c}</code> {l}</li>)}</ul></div>
  </div>
  <div className="crm-lib">
   <div role="tablist" aria-label="Component families" aria-orientation="vertical" onKeyDown={keys}>{boards.map(([n],i)=><button key={n} ref={b=>{tabs.current[i]=b}} type="button" role="tab" id={`crm-lib-tab-${i}`} aria-selected={i===tab} aria-controls="crm-lib-panel" tabIndex={i===tab?0:-1} onClick={()=>pick(i)}>{n}</button>)}</div>
   <div>
    <p className="crm-lib-meta"><span>Library board · {name}</span><span>Where the brands differ, each board shows eNL and Qalo variants together.</span><Full id={id} label="Open full size"/></p>
    <div ref={view} id="crm-lib-panel" className="crm-lib-view" role="tabpanel" aria-labelledby={`crm-lib-tab-${tab}`} tabIndex={0} data-lenis-prevent=""><img key={id} src={picture(id)} width={1600} height={height} alt={`${name} library board, Figma reconstruction`} loading="lazy" decoding="async"/></div>
   </div>
  </div>
  <p className="crm-states" role="group" aria-label="Interaction states in the library">{states.map(s=><span key={s}>{s}</span>)}</p>
 </div>;
}

/* 12 · Code-to-design parity: the running app and the reconstruction on the same frame, with the measured difference. */
const pairs={enl:{label:'eNL overview',value:'1.91'},qalo:{label:'Qalo overview',value:'1.74'}};
export function ParityScene(){
 const [pair,setPair]=useState<'enl'|'qalo'>('enl'),[x,setX]=useState(50),box=useRef<HTMLDivElement>(null),drag=useRef(false);
 const from=(e:ReactPointerEvent)=>{const r=box.current!.getBoundingClientRect();setX(clamp((e.clientX-r.left)/r.width*100,0,100))};
 const keys=(e:KeyboardEvent)=>{const to={ArrowLeft:x-5,ArrowDown:x-5,ArrowRight:x+5,ArrowUp:x+5,PageDown:x-20,PageUp:x+20,Home:0,End:100}[e.key];if(to===undefined)return;e.preventDefault();setX(clamp(to,0,100))};
 return <div className="crm-par">
  <h3 className="crm-scene-title">Measured, not approximated.</h3>
  <div className="crm-toggles" role="group" aria-label="Screen to compare">{(Object.keys(pairs) as (keyof typeof pairs)[]).map(k=><button key={k} type="button" aria-pressed={pair===k} onClick={()=>setPair(k)}>{pairs[k].label}</button>)}</div>
  <div ref={box} className="crm-cmp" style={{'--x':`${x}%`} as CSSProperties} role="slider" tabIndex={0} aria-label="Running app on the left, Figma reconstruction on the right" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(x)} aria-valuetext={`${Math.round(x)}% running app`}
   onKeyDown={keys} onPointerDown={e=>{drag.current=true;box.current!.setPointerCapture(e.pointerId);from(e)}} onPointerMove={e=>{if(drag.current)from(e)}} onPointerUp={()=>{drag.current=false}} onPointerCancel={()=>{drag.current=false}}>
   <img src={picture(`pair-${pair}-overview-app`)} width={1440} height={900} alt={`${pairs[pair].label}, running app`} loading="lazy" decoding="async"/>
   <img className="crm-cmp-fg" src={picture(`pair-${pair}-overview-figma`)} width={1440} height={900} alt={`${pairs[pair].label}, Figma reconstruction`} loading="lazy" decoding="async"/>
   <i className="crm-cmp-handle" aria-hidden="true"/><span className="crm-cmp-lab" data-side="a" aria-hidden="true">Running app</span><span className="crm-cmp-lab" data-side="b" aria-hidden="true">Figma</span>
  </div>
  <dl className="crm-stats crm-par-figs">
   <div><dt>{pairs[pair].value}</dt><dd>this screen, mean difference out of 255</dd></div><div><dt>2.11</dt><dd>all desktop screens</dd></div>
   <div><dt>2.35</dt><dd>tablet</dd></div><div><dt>3.75</dt><dd>phone</dd></div><div><dt>3.60</dt><dd>component library</dd></div>
  </dl>
  <p className="crm-note">A difference of 0 would be identical pixels. The reconstruction is close to the running product, not identical to it. Measured on 1440 × 900 frames with the same demonstration data.</p>
  <ul className="crm-sheets" tabIndex={0} aria-label="Contact sheets of reconstructed screens. Scroll sideways." data-lenis-prevent-wheel="">
   {[['fig-screens-enl','All reconstructed eNL desktop screens',2153],['fig-screens-qalo','All reconstructed Qalo desktop screens',1938],['lib-application-shell','Application shell library board',2801]].map(([id,alt,h])=><li key={id as string}><img src={picture(id as string,true)} width={720} height={Math.round(+h*720/1600)} alt={alt as string} loading="lazy" decoding="async"/><Full id={id as string} label="View full size"/></li>)}
  </ul>
 </div>;
}

/* 13 · Frontend engineering: the CRM's own stack, its versions and the reason for each part. */
const logos=import.meta.glob<string>('./assets/logos/*.svg',{eager:true,query:'?url',import:'default'});
const logo=(name:string)=>logos[`./assets/logos/${name}.svg`];
const stack:[string,string,string,string,string?][]=[
 ['Interface','React','19.3.0','One shell and shared controls, composed per workspace and role.','react'],
 ['Language','TypeScript','6.0.3','Typed workspaces, memberships and capabilities. tsc -b gates every build.','typescript'],
 ['Build','Vite','8.3.1','Fast development server; optimised static build.','vite'],
 ['Routing','React Router','7.18.4','Per-workspace sign-in; one set of application routes.'],
 ['Async data','TanStack Query','5.104.0','Loading, error and reconnect states, ready for a real service.'],
 ['Charts','Recharts','3.10.1','Report and visitor charts from the same data as the cards.'],
 ['Styling','CSS3 · Tailwind CSS','3.4.17','Custom properties for brands, themes and glass. Tailwind as a light supporting layer.'],
 ['Icons','Lucide','1.48.0','One icon language across both brands.'],
 ['Quality','Playwright · Oxlint','1.63.0 · 1.86.0','222 browser tests; static analysis.'],
 ['Design','Figma','','The retrospective design system and prototype: variables, variants, prototyping, code-to-design.','figma'],
 ['Source','Git · GitHub','','Feature, refactor and fix branches in a private repository.','github'],
 ['Delivery','Vercel','','The demonstration build, with single-page rewrites.'],
];
export function EngineeringScene(){
 return <div className="crm-eng">
  <ul className="crm-tech">{stack.map(([group,name,version,why,mark])=><li key={name}>
   <p className="crm-grp">{group}</p>
   <p className="crm-tech-name">{mark&&<img src={logo(mark)} alt="" width="22" height="22" data-mark={mark}/>}<b>{name}</b>{version&&<small>{version}</small>}</p>
   <p>{why}</p>
  </li>)}</ul>
  <div className="crm-code-grid">
   <div><Kicker>lib/workspaceTypes.ts · excerpt</Kicker><pre className="crm-code" role="region" tabIndex={0} aria-label="Code excerpt from lib/workspaceTypes.ts">{`const permissions = {
  supervisor: ['view', 'reply', 'manage-support'],
  agent:      ['view', 'reply'],
  viewer:     ['view'],
}
/** UI simulation only. The backend must enforce
    tenant access and authorization. */
export function canInWorkspace(user, workspace,
    memberships, capability) { … }`}</pre></div>
   <ol className="crm-flow" aria-label="One request through the permission model">
    <li><b>Route</b> · <code>/reports</code></li><li><b>routeCapability</b> → manage-support</li>
    <li><b>canInWorkspace</b> → the role’s permissions in this workspace</li><li><b>Shell</b> → the page, or “Access unavailable”</li>
   </ol>
  </div>
  <p className="crm-warn">Supabase is installed in the CRM but switched off: no backend is connected to this build, and nothing connects it to banking systems. This portfolio page uses Three.js, GSAP and Lenis for its own motion; they are not part of the CRM.</p>
 </div>;
}

/* 11 · Validation: each suite and each run on its own line. Totals are never added together. */
function Count({to}:{to:number}){
 const ref=useRef<HTMLSpanElement>(null),seen=useSeen(ref),reduced=useMedia(still),[n,setN]=useState(to);
 useEffect(()=>{if(!seen||reduced)return;const t0=performance.now();let id=0;const tick=(t:number)=>{const k=clamp((t-t0)/1400);setN(Math.round(to*smooth(k)));if(k<1)id=requestAnimationFrame(tick)};setN(0);id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[seen,reduced,to]);
 return <span ref={ref} aria-hidden="true">{n}</span>;
}
export function ValidationScene(){
 return <div className="crm-val">
  <div className="crm-val-table" role="region" aria-label="Test results by suite and run" tabIndex={0}><table>
   <thead><tr><th scope="col">Suite</th><th scope="col">Re-run for this case study</th><th scope="col">Recorded at handover</th></tr></thead>
   <tbody>
    <tr><th scope="row">Browser regression<small>Playwright · 36 files · 222 tests</small></th><td><b><Count to={216}/><span className="crm-sr">216</span> passed</b><small>0 failed · 6 skipped · 48.3 minutes</small></td><td><b>216 passed</b><small>0 failed · 6 skipped</small></td></tr>
    <tr><th scope="row">Legacy repository tests<small>historical backend code, inactive</small></th><td><b><Count to={13}/><span className="crm-sr">13</span> passed</b><small>0 failed</small></td><td><b>13 passed</b><small>&nbsp;</small></td></tr>
   </tbody>
  </table></div>
  <dl className="crm-val-demo"><div><dt>Isolated portfolio demonstration</dt><dd><b>17 of 17 passed</b> A separate suite for the demonstration copy made for this portfolio, not part of the CRM’s own results.</dd></div></dl>
  <p className="crm-note">Skipped tests need a preview build or an opt-in recovery service; they did not run and are not counted as passes. Passing tests show the interface behaves as specified, not that the application is secure.</p>
 </div>;
}

/* 12 · Responsive: the three reconstructed sizes beside the running app. */
export function ResponsiveScene(){
 return <div className="crm-resp">
  <div className="crm-devices">
   <figure className="crm-dev"><Img id="fig-enl-overview" alt="The eNL overview on desktop, Figma reconstruction" sizes="(max-width: 760px) 92vw, 640px"/></figure>
   <figure className="crm-dev crm-tab"><img src={picture('fig-tab-enl-overview')} width={768} height={1024} alt="The eNL overview on tablet, Figma reconstruction" loading="lazy" decoding="async"/></figure>
   <figure className="crm-dev crm-phone"><img src={picture('fig-mob-enl-overview')} width={390} height={844} alt="The eNL overview on phone, Figma reconstruction" loading="lazy" decoding="async"/></figure>
  </div>
  <div className="crm-dev-row">
   <figure><div className="crm-dev crm-phone"><img src={picture('fig-mob-enl-menu')} width={390} height={844} alt="The phone menu drawer, Figma reconstruction" loading="lazy" decoding="async"/></div><figcaption>The sidebar becomes a drawer.</figcaption></figure>
   <figure><div className="crm-dev crm-tab"><img src={picture('fig-tab-qalo-conversation')} width={768} height={1024} alt="A Qalo conversation on tablet, Figma reconstruction" loading="lazy" decoding="async"/></div><figcaption>List to detail on tablet.</figcaption></figure>
   <figure><div className="crm-dev crm-tab"><img src={picture('app-qalo-overview-tablet')} width={768} height={1024} alt="The Qalo overview on tablet, running app" loading="lazy" decoding="async"/></div><figcaption>Running app, 768 px.</figcaption></figure>
   <figure><div className="crm-dev crm-phone"><img src={picture('app-qalo-overview-phone')} width={390} height={844} alt="The Qalo overview on phone, running app" loading="lazy" decoding="async"/></div><figcaption>Running app, 390 px.</figcaption></figure>
  </div>
 </div>;
}

/* 13 · Designed. Engineered. Experienced. Two experiences of equal weight. */
export function ExperiencesScene(){
 const jump=useChapterJump(),local=import.meta.env.DEV&&/^https?:\/\/(localhost|127\.0\.0\.1)/.test(demoUrl),figmaOpen=import.meta.env.DEV||!!figmaKey;
 const toPrototype=(e:React.MouseEvent)=>{e.preventDefault();jump('prototype',()=>document.getElementById('prototype-title')?.focus({preventScroll:true}))};
 return <div className="crm-xp">
  <p className="crm-xp-lead"><span>From design decisions to working software.</span> Explore the interface architecture, reusable design system and operational workflows through two complementary interactive experiences.</p>
  <div className="crm-xp-cards">
   <article className="crm-xp-card crm-xp-design">
    <div className="crm-xp-vis" aria-hidden="true">
     <img className="crm-xp-back" src={picture('lib-dashboard-cards',true)} width={720} height={450} alt="" loading="lazy" decoding="async"/>
     <img className="crm-xp-front" src={picture('fig-enl-overview',true)} width={720} height={450} alt="" loading="lazy" decoding="async"/>
    </div>
    <Kicker>Experience 01 · Interactive Figma prototype</Kicker><h3>Explore the Design System</h3>
    <p>Step through the component library and the operational journeys, reconstructed from the running product.</p>
    <ul className="crm-xp-offers"><li><b>15</b> operational journeys</li><li><b>3</b> sizes: desktop, tablet, phone</li><li><b>122</b> component sets</li></ul>
    {/* Phase 13.8: in production the action waits for the verified public copy, like the demo; development keeps the local preview. */}
    <p className="crm-xp-cta">{figmaOpen?<a className="crm-button" href="#prototype" onClick={toPrototype}>Explore Figma Prototype</a>:<span className="crm-button" aria-disabled="true">Explore Figma Prototype</span>}</p>
    <p className="crm-xp-state">{figmaKey?'Opens in the prototype viewer on this page.':figmaOpen?'Local preview: the viewer is ready; the public prototype copy is still being prepared.':'Available once the public prototype is shared.'}</p>
   </article>
   <article className="crm-xp-card crm-xp-product">
    <div className="crm-xp-vis" aria-hidden="true">
     <img className="crm-xp-back" src={picture('demo-entry',true)} width={720} height={450} alt="" loading="lazy" decoding="async"/>
     <img className="crm-xp-front" src={picture('app-qalo-overview',true)} width={720} height={450} alt="" loading="lazy" decoding="async"/>
    </div>
    <Kicker>Experience 02 · Live CRM demo</Kicker><h3>Experience the CRM</h3>
    <p>Choose a workspace and a role, then use the working frontend: take over conversations, edit records, switch workspaces.</p>
    <ul className="crm-xp-offers"><li><b>2</b> organisational workspaces</li><li><b>4</b> operational roles</li><li>Runs in your browser and resets on request</li></ul>
    <p className="crm-xp-cta">{demoUrl?<a className="crm-button" href={demoUrl} target="_blank" rel="noopener noreferrer">Launch Live CRM Demo<span className="crm-sr"> (opens in a new tab)</span></a>:<span className="crm-button" aria-disabled="true">Launch Live CRM Demo</span>}</p>
    <p className="crm-xp-state">{demoUrl?local?'Local preview: opens the isolated demo running on this computer.':'Opens the isolated demonstration in a new tab.':'Available once the demonstration is deployed.'}</p>
   </article>
  </div>
  <p className="crm-note">Interactive design prototype · Demonstration data</p>
 </div>;
}

/* 06 · Decisions: seven decisions, each with its situation, choice, trade-off and the basis it rests on. */
type Decision={area:string;tension:string;context:string;decision:string;tradeoff:string;basis:'record'|'retro';source:string};
export function DecisionsScene(){
 const list=story.decisions as Decision[];
 return <ol className="crm-dec">
  {list.map((d,i)=><li key={d.area} className="crm-dec-item">
   <div className="crm-dec-head"><span className="crm-dec-n" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><Kicker>{d.area}</Kicker><h3>{d.tension}</h3></div>
   <dl className="crm-dec-body">
    <div><dt>Situation</dt><dd>{d.context}</dd></div>
    <div className="crm-dec-choice"><dt>Decision</dt><dd>{d.decision}</dd></div>
    <div><dt>Trade-off</dt><dd>{d.tradeoff}</dd></div>
   </dl>
   <p className={`crm-dec-basis crm-dec-${d.basis}`}><span>{d.basis==='record'?'Recorded':'Retrospective'}</span>{d.source.replace(/^(In the [^:]+|Retrospective): ?/,m=>d.basis==='retro'?'':m)}</p>
  </li>)}
 </ol>;
}

/* Closing: the two colour fields meet, the shared shell draws itself, and the three lines arrive. */
const shellRects:[number,number,number,number,number][]=[[12,12,256,876,22],[280,12,1148,66,16],[280,88,1148,62,16],[304,358,263,174,22],[583,358,263,174,22],[862,358,263,174,22],[1141,358,263,174,22],[304,665,1100,223,22]];
const closingLines=['Two organisations.','One architecture.','An experience designed to scale.'];
function close(root:HTMLElement,p:number){
 const a=smooth(seg(p,0,.45));
 root.style.setProperty('--cl-a',String(a));
 root.querySelectorAll<SVGRectElement>('rect').forEach((r,i)=>r.style.setProperty('--cl-d',String(1-smooth(seg(p,.2+i*.02,.5+i*.02)))));
 root.querySelectorAll<HTMLElement>('.crm-cl-text p').forEach((el,i)=>el.style.setProperty('--cl-t',String(smooth(seg(p,.5+i*.12,.62+i*.12)))));
}
export function ClosingScene(){
 const reduced=useMedia(still),scene=useRef<HTMLDivElement>(null);
 useStage(scene,reduced,p=>close(scene.current!,p));
 useEffect(()=>{if(reduced)close(scene.current!,1)},[reduced]);
 return <div ref={scene} className="crm-sticky crm-cl" data-still={reduced||undefined}>
  <div className="crm-stage">
   <i className="crm-cl-l" aria-hidden="true"/><i className="crm-cl-r" aria-hidden="true"/>
   <svg className="crm-cl-shell" viewBox="0 0 1440 900" aria-hidden="true">{shellRects.map(([x,y,w,h,r])=><rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={r} pathLength={1}/>)}</svg>
   <div className="crm-cl-text">{closingLines.map(l=><p key={l}>{l}</p>)}</div>
  </div>
 </div>;
}
